import { z } from 'zod';

export const flashcardSchema = z.object({
  question: z
    .string({ required_error: 'Flashcard question is required.' })
    .min(1, 'Flashcard question cannot be empty.'),
  answer: z
    .string({ required_error: 'Flashcard answer is required.' })
    .min(1, 'Flashcard answer cannot be empty.'),
  difficulty: z.enum(['easy', 'medium', 'hard']).catch('medium'),
});

export const quizQuestionSchema = z.object({
  question: z
    .string({ required_error: 'Quiz question is required.' })
    .min(1, 'Quiz question cannot be empty.'),
  options: z
    .array(z.string().min(1, 'Option cannot be empty.'))
    .min(2, 'Quiz question must have at least 2 options.'),
  correctIndex: z
    .number()
    .int()
    .min(0)
    .catch(0),
  explanation: z.string().optional().default(''),
});

export const studyMaterialSchema = z.object({
  title: z
    .string()
    .min(1, 'Title cannot be empty.')
    .catch('Generated Study Material'),
  flashcards: z
    .array(flashcardSchema)
    .min(1, 'Response must contain at least 1 valid flashcard.'),
  quiz: z
    .array(quizQuestionSchema)
    .min(1, 'Response must contain at least 1 valid quiz question.'),
});
