export const SAMPLE_STUDY_MATERIAL = {
  title: 'JavaScript Async Programming & Event Loop',
  flashcards: [
    {
      question: 'What is the JavaScript Event Loop?',
      answer: 'A mechanism that constantly monitors the Call Stack and Task Queue to execute asynchronous callbacks when the stack is empty.',
      difficulty: 'medium',
    },
    {
      question: 'What is the difference between Microtasks and Macrotasks?',
      answer: 'Microtasks (Promises, process.nextTick) have higher priority and run immediately after the current task, before Macrotasks (setTimeout, setInterval).',
      difficulty: 'hard',
    },
    {
      question: 'What does async/await do under the hood?',
      answer: 'It is syntactic sugar built on top of JavaScript Promises, making asynchronous code look and behave like synchronous code.',
      difficulty: 'easy',
    },
    {
      question: 'What happens when a Promise rejects without a catch block?',
      answer: 'An UnhandledPromiseRejection error is thrown, which can crash Node.js applications or trigger browser error events.',
      difficulty: 'medium',
    },
  ],
  quiz: [
    {
      question: 'Which queue takes higher priority in the JavaScript runtime?',
      options: [
        'Timer Queue (setTimeout)',
        'Microtask Queue (Promises)',
        'I/O Queue (fs / network)',
        'Check Queue (setImmediate)'
      ],
      correctIndex: 1,
      explanation: 'Microtasks are processed immediately after the current execution context and before any macrotasks.'
    },
    {
      question: 'What is returned by an async function in JavaScript?',
      options: [
        'A raw value',
        'A Promise',
        'A Callback function',
        'An Observable'
      ],
      correctIndex: 1,
      explanation: 'Async functions always return a Promise, implicitly wrapping non-Promise return values.'
    },
    {
      question: 'Which method executes multiple promises concurrently and fails if any promise rejects?',
      options: [
        'Promise.allSettled()',
        'Promise.race()',
        'Promise.all()',
        'Promise.any()'
      ],
      correctIndex: 2,
      explanation: 'Promise.all() rejects as soon as one of the input promises rejects.'
    },
    {
      question: 'What will `console.log(typeof null)` output in JavaScript?',
      options: [
        'null',
        'undefined',
        'object',
        'string'
      ],
      correctIndex: 2,
      explanation: 'This is a long-standing legacy bug in JavaScript where typeof null returns "object".'
    }
  ]
};
