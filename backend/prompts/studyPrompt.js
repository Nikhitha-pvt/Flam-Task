/**
 * Prompt Service: Constructs structured prompt instructions for Gemini 2.5 Flash.
 * Enforces strict raw JSON output without markdown formatting or surrounding explanations.
 */

export const buildStudyPrompt = (notes) => {
  return `You are an expert tutor creating study materials from student notes.

Input Notes:
"""
${notes}
"""

Task:
Generate a set of flashcards and a multiple-choice quiz based on the notes above.

CRITICAL OUTPUT INSTRUCTIONS:
1. Return ONLY a valid, raw JSON object.
2. Do NOT use markdown formatting (do NOT wrap output in \`\`\`json or \`\`\`).
3. Do NOT include any intro text, conversational filler, or post-explanations.
4. The JSON must adhere strictly to this schema:

{
  "title": "A concise title summarizing the material",
  "flashcards": [
    {
      "question": "Question text",
      "answer": "Answer text",
      "difficulty": "easy" | "medium" | "hard"
    }
  ],
  "quiz": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Why this option is correct"
    }
  ]
}

Begin response immediately with '{' and end with '}'.`;
};
