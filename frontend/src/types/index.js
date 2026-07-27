/**
 * @typedef {Object} Flashcard
 * @property {string} question
 * @property {string} answer
 * @property {'easy'|'medium'|'hard'} [difficulty]
 */

/**
 * @typedef {Object} QuizQuestion
 * @property {string} question
 * @property {string[]} options
 * @property {number} correctIndex
 * @property {string} [explanation]
 */

/**
 * @typedef {Object} StudyMaterial
 * @property {string} title
 * @property {Flashcard[]} flashcards
 * @property {QuizQuestion[]} quiz
 */

export {};
