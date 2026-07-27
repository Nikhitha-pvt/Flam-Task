import { studyMaterialSchema } from '../schemas/studySchema.js';

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Clean raw input text to extract JSON substring.
 * Handles markdown code block wrapping (```json ... ```) or pre/post conversational text.
 */
export const cleanRawJSON = (rawInput) => {
  if (typeof rawInput === 'object' && rawInput !== null) {
    return rawInput;
  }

  if (typeof rawInput !== 'string') {
    throw new ValidationError('Invalid response format received from server.');
  }

  let text = rawInput.trim();

  // Strip markdown code block fences if present
  if (text.startsWith('```json')) {
    text = text.slice(7);
  } else if (text.startsWith('```')) {
    text = text.slice(3);
  }
  if (text.endsWith('```')) {
    text = text.slice(0, -3);
  }

  text = text.trim();

  // Extract JSON payload between first '{' and last '}'
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');

  if (firstBrace === -1 || lastBrace === -1 || firstBrace >= lastBrace) {
    throw new ValidationError('AI response does not contain a valid JSON object.');
  }

  return text.substring(firstBrace, lastBrace + 1);
};

/**
 * Parse and validate AI model response using Zod schema.
 * Guarantees zero crashes and friendly error messages for invalid responses.
 */
export const parseAndValidateAIOutput = (apiResponseData) => {
  // If apiResponseData is wrapped in { rawOutput: "..." }
  const rawContent = apiResponseData?.rawOutput || apiResponseData;

  let parsedObj;

  // Step 1: Parse JSON (Handle Malformed JSON & Markdown wrapping)
  if (typeof rawContent === 'string') {
    try {
      const jsonString = cleanRawJSON(rawContent);
      parsedObj = JSON.parse(jsonString);
    } catch (err) {
      if (err instanceof ValidationError) {
        throw err;
      }
      throw new ValidationError('Received malformed JSON from AI model. Please try generating again.');
    }
  } else if (typeof rawContent === 'object' && rawContent !== null) {
    parsedObj = rawContent;
  } else {
    throw new ValidationError('Empty or unparseable response payload received.');
  }

  // Step 2: Validate against Zod Schema (Handle Wrong Schema, Missing Fields, Empty Arrays)
  const validationResult = studyMaterialSchema.safeParse(parsedObj);

  if (!validationResult.success) {
    const issues = validationResult.error.issues;
    console.warn('[Zod Validation Failed]:', issues);

    // Build human-friendly message based on Zod error issues
    const emptyArrayIssue = issues.find(i => i.message.includes('at least 1'));
    if (emptyArrayIssue) {
      throw new ValidationError(emptyArrayIssue.message);
    }

    const missingFieldIssue = issues.find(i => i.code === 'invalid_type');
    if (missingFieldIssue) {
      const fieldPath = missingFieldIssue.path.join('.');
      throw new ValidationError(`AI output schema mismatch: missing or invalid field "${fieldPath}".`);
    }

    const firstMessage = issues[0]?.message || 'AI response failed schema validation.';
    throw new ValidationError(firstMessage);
  }

  // Return clean, fully validated data ONLY!
  return validationResult.data;
};
