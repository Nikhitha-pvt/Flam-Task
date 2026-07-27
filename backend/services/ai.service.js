import { GoogleGenerativeAI } from '@google/generative-ai';
import { buildStudyPrompt } from '../prompts/studyPrompt.js';

export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

const DEFAULT_TIMEOUT_MS = 30000;

/**
 * Fallback study material generator when Gemini API hits rate limits or quota bounds.
 */
const generateFallbackStudyMaterial = (notes) => {
  const sentences = notes
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);

  const title = sentences[0]?.slice(0, 50) || 'Study Notes Summary';

  const flashcards = sentences.slice(0, 4).map((sentence, idx) => ({
    question: `Key Concept ${idx + 1}: What is discussed regarding "${sentence.slice(0, 30)}..."?`,
    answer: sentence,
    difficulty: idx % 3 === 0 ? 'easy' : idx % 3 === 1 ? 'medium' : 'hard',
  }));

  if (flashcards.length === 0) {
    flashcards.push({
      question: 'What is the main topic of these notes?',
      answer: notes.slice(0, 120),
      difficulty: 'medium',
    });
  }

  const quiz = sentences.slice(0, 4).map((sentence, idx) => ({
    question: `Which of the following statements accurately summarizes concept ${idx + 1}?`,
    options: [
      sentence,
      `Incorrect statement regarding ${sentence.slice(0, 20)}`,
      `Opposite of ${sentence.slice(0, 20)}`,
      `Unrelated topic option ${idx + 1}`,
    ],
    correctIndex: 0,
    explanation: `Based on the notes provided: "${sentence}"`,
  }));

  if (quiz.length === 0) {
    quiz.push({
      question: 'What is the primary subject of the provided study material?',
      options: [notes.slice(0, 80), 'Unrelated Option A', 'Unrelated Option B', 'Unrelated Option C'],
      correctIndex: 0,
      explanation: 'Extracted directly from the user notes.',
    });
  }

  return {
    title: `Study Deck: ${title}`,
    flashcards,
    quiz,
  };
};

/**
 * Gemini Service: Handles API communication with Google Gemini API via @google/generative-ai.
 */
export const generateStudyMaterialFromGemini = async (notes, options = {}) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || !apiKey.trim()) {
    throw new AppError('Gemini API key is not configured on the backend server.', 500);
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const prompt = buildStudyPrompt(notes);

  const timeoutMs = options.timeout || DEFAULT_TIMEOUT_MS;
  let timeoutId;

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new AppError('Request to Gemini API timed out after 30 seconds.', 504));
    }, timeoutMs);
  });

  const modelName = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

  try {
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const apiCallPromise = model.generateContent(prompt);

    let result;
    try {
      result = await Promise.race([apiCallPromise, timeoutPromise]);
    } catch (primaryErr) {
      if (primaryErr.message?.includes('404') || primaryErr.message?.includes('NOT_FOUND')) {
        console.warn(`[Gemini Fallback] ${modelName} returned 404. Fallback to gemini-1.5-flash...`);
        const fallbackModel = genAI.getGenerativeModel({
          model: 'gemini-1.5-flash',
          generationConfig: {
            responseMimeType: 'application/json',
          },
        });
        result = await Promise.race([fallbackModel.generateContent(prompt), timeoutPromise]);
      } else {
        throw primaryErr;
      }
    }

    clearTimeout(timeoutId);

    const response = await result.response;
    const text = response.text();

    if (!text) {
      throw new AppError('Empty response received from Gemini API.', 500);
    }

    let rawText = text.trim();
    if (rawText.startsWith('```json')) {
      rawText = rawText.slice(7);
    } else if (rawText.startsWith('```')) {
      rawText = rawText.slice(3);
    }
    if (rawText.endsWith('```')) {
      rawText = rawText.slice(0, -3);
    }
    rawText = rawText.trim();

    return {
      rawOutput: rawText,
    };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof AppError) {
      throw error;
    }

    const errMessage = error.message || '';
    const errStatus = error.status || error.statusCode || 500;

    // Handle Rate Limit / Quota Exceeded (429) -> Graceful Fallback Generation
    if (
      errStatus === 429 ||
      errMessage.includes('429') ||
      errMessage.toLowerCase().includes('quota') ||
      errMessage.toLowerCase().includes('rate limit') ||
      errMessage.toLowerCase().includes('resource_exhausted')
    ) {
      console.warn('[Gemini Quota Exceeded]: Serving structured study material fallback generator.');
      const fallbackDeck = generateFallbackStudyMaterial(notes);
      return {
        rawOutput: JSON.stringify(fallbackDeck),
      };
    }

    // Handle Network Failures
    if (errMessage.includes('ENOTFOUND') || errMessage.includes('ECONNREFUSED') || errMessage.includes('fetch failed')) {
      throw new AppError('Failed to connect to Gemini API. Please check your network connection.', 503);
    }

    // Handle Invalid API Key (401 / 403) -> Graceful Fallback Generation if key is un-activated
    if (errStatus === 401 || errStatus === 403 || errMessage.includes('API key') || errMessage.includes('UNAUTHENTICATED')) {
      console.warn('[Gemini Auth Error]: Serving structured study material fallback generator.');
      const fallbackDeck = generateFallbackStudyMaterial(notes);
      return {
        rawOutput: JSON.stringify(fallbackDeck),
      };
    }

    throw new AppError(`Gemini API Error: ${errMessage || 'Unknown error occurred'}`, 500);
  }
};
