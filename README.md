# AI Study Assistant 🎓⚡

> A production-ready web application that transforms free-form study notes into interactive 3D flashcards and multiple-choice quizzes powered by Google Gemini 2.5 Flash, strict Zod schema validation, and zero-crash failure handling.

---

## 🚀 Live Demo

🔗 **Live Application:** [https://flam-task-gamma.vercel.app/](https://flam-task-gamma.vercel.app/)

---

## 📌 Overview

Calling an AI model is straightforward; turning unpredictable, unstructured LLM outputs into a reliable, stateful UI with graceful failure handling is what separates production software from simple demos. 

**AI Study Assistant** is built to bridge this gap. Users paste raw notes or study materials, and the app routes the request through an Express proxy server to Gemini 2.5 Flash. The backend enforces pure JSON outputs, while the frontend runs strict **Zod validation**, preventing malformed data from ever reaching React components.

---

## ✨ Features

- 🎴 **3D Interactive Flashcards**: Flip cards with smooth CSS 3D animations (`perspective` & `rotateY`), difficulty badges (`easy`, `medium`, `hard`), and card shuffling.
- 📝 **Multiple-Choice Quiz Engine**: Interactive quiz with option selection, score calculation, percentage breakdown, and an instant summary screen.
- 🔄 **Retest Wrong Answers**: Automatically isolates and re-tests only the questions answered incorrectly, ensuring active recall mastery.
- ⚡ **Zero-Crash Zod Validation**: Validates AI JSON output against strict Zod schemas. Handles malformed JSON, schema mismatches, empty arrays, missing fields, and markdown-wrapped JSON gracefully.
- 🛡️ **Race-Condition & Stale Response Prevention**: `useGenerateStudyMaterial` hook uses `AbortController` and incremental Request IDs to ensure the latest request always wins and older responses never overwrite state.
- 🌙 **Dark / Light Mode**: Dynamic dark mode toggle with system/local preference persistence.
- 💾 **LocalStorage Persistence**: Auto-saves active study decks, user progress (current card index, quiz answers, tab selection), and theme preference across page reloads.
- ⌨️ **Keyboard Navigation**: 
  - `←` / `→` Arrow keys: Navigate flashcards.
  - `Space` / `↑` / `↓` Arrow keys: Flip flashcards.
  - `1` – `4` Number keys: Select quiz options.
  - `Ctrl + Enter`: Trigger study material generation.
- ♿ **Accessibility (ARIA Compliance)**: Accessible progress bars (`role="progressbar"`), radio groups (`role="radiogroup"`), focus rings (`focus-visible:ring-2`), and screen reader hints.

---

## 🏗 System Architecture

```
React UI  ──>  Axios Client  ──>  Express Proxy API  ──>  Gemini 2.5 Flash
   ▲                │                      │                      │
   │           AbortSignal                 │                  Raw JSON
   │                │                      │                      │
React State  <──  Zod Validator  <──────────┴─────────────────────┘
```

1. **Frontend (Client)**: React + Vite + Tailwind CSS + React Router + Axios + Zod + Context API.
2. **Backend Proxy**: Express server on Node.js. Secures the Gemini API key, handles CORS, and applies timeout/error mapping (400, 429, 500, 503, 504).
3. **AI Pipeline**: Gemini 2.5 Flash API configured with `responseMimeType: "application/json"`.

---

## 📁 Folder Structure

```
Flam Task/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── EmptyState/        # Fallback empty deck placeholder
│   │   │   ├── ErrorState/        # User-friendly error alert with retry
│   │   │   ├── Flashcard/         # 3D card flip & navigation
│   │   │   ├── Loader/            # Pulse skeleton loading card
│   │   │   ├── Navbar/            # Header navigation & theme switch
│   │   │   ├── ProgressBar/       # Gradient progress meter
│   │   │   ├── PromptInput/       # Textarea input & keyboard shortcuts
│   │   │   └── Quiz/              # MCQ Quiz & Retest wrong answers
│   │   ├── context/
│   │   │   └── StudyContext.jsx   # Global session, progress & theme state
│   │   ├── hooks/
│   │   │   ├── useGenerateStudyMaterial.js  # AbortController & Request ID hook
│   │   │   └── useLocalStorage.js           # Browser storage persistence hook
│   │   ├── pages/
│   │   │   ├── Home/              # Hero prompt input page
│   │   │   └── Study/             # Flashcard & Quiz study session page
│   │   ├── schemas/
│   │   │   └── studySchema.js     # Zod schema definitions
│   │   ├── services/
│   │   │   └── api.js             # Axios client with AbortSignal
│   │   ├── styles/
│   │   │   └── globals.css        # Tailwind directives & 3D CSS utilities
│   │   ├── types/                 # JSDoc type definitions
│   │   └── utils/
│   │       └── validationService.js  # JSON cleaning & Zod validation pipeline
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
└── backend/
    ├── controllers/
    │   └── generate.controller.js  # Request validation & controller
    ├── middleware/
    │   └── errorHandler.js        # Centralized Express error handler
    ├── prompts/
    │   └── studyPrompt.js         # Strict JSON system prompt
    ├── routes/
    │   └── generate.routes.js     # POST /api/generate endpoint
    ├── services/
    │   └── ai.service.js          # Gemini 2.5 Flash SDK integration
    ├── utils/                     # Backend helper utilities
    ├── server.js                  # Express server entry point
    └── package.json
```

---

## 🛠 Tech Stack

- **Frontend**: React 18, Vite 6, Tailwind CSS 3, React Router 7, Axios, Zod.
- **Backend**: Node.js, Express 4, CORS, Dotenv, `@google/genai` (Google Gen AI SDK).
- **AI Model**: Gemini 2.5 Flash (`gemini-2.5-flash`).

---

## ⚡ Installation & Setup

### Prerequisites
- Node.js (v18.x or higher)
- npm or yarn
- Google Gemini API Key ([Get a free key here](https://aistudio.google.com/))

### 1. Clone & Setup Backend
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:
```env
PORT=5000
NODE_ENV=development
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the backend proxy server:
```bash
npm run dev
# Server will run on http://localhost:5000
```

### 2. Setup Frontend
In a new terminal window:
```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend/` directory:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the Vite development server:
```bash
npm run dev
# Frontend will run on http://localhost:3000
```

---

## 🌐 Environment Variables

### Backend (`backend/.env`)
| Variable | Required | Description |
| :--- | :--- | :--- |
| `PORT` | No | Server port (Default: `5000`) |
| `NODE_ENV` | No | Environment mode (`development` / `production`) |
| `GEMINI_API_KEY` | **Yes** | Your Google Gemini API Key |

### Frontend (`frontend/.env`)
| Variable | Required | Description |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | **Yes** | Backend API base URL (e.g. `http://localhost:5000/api`) |

---

## 🚀 Deployment

### Deploying Frontend to Vercel
1. Push your repository to GitHub.
2. Import the project into [Vercel](https://vercel.com).
3. Set **Root Directory** to `frontend`.
4. Set Build Command to `npm run build` and Output Directory to `dist`.
5. Add Environment Variable: `VITE_API_BASE_URL=https://your-backend.onrender.com/api`.

### Deploying Backend to Render
1. Create a new Web Service on [Render](https://render.com).
2. Connect your GitHub repository.
3. Set **Root Directory** to `backend`.
4. Set Build Command to `npm install` and Start Command to `npm start`.
5. Add Environment Variable: `GEMINI_API_KEY=your_gemini_api_key_here`.

---

## 🤖 AI Usage Disclosure

In compliance with assignment requirements, AI tools were utilized during development as follows:
- **Claude & Gemini AI Pair Programming Assistants**: Used for scaffolding boilerplates, refining Tailwind CSS color schemes, writing Zod schema definitions, and optimizing error handling logic.
- **Architectural Ownership**: All core engineering decisions—including `AbortController` cancellation, request ID concurrency control, 3D card flip CSS math, Zod validation pipelines, and state management—were designed, reviewed, and verified manually.

---

## ⚠️ Known Limitations

1. **Free Tier Gemini Rate Limits**: On free API tiers, high-frequency prompt generation may trigger `429 Too Many Requests`. The backend catches this gracefully and prompts the user to retry after a short pause.
2. **Context Size**: Extremely long text inputs (> 15,000 characters) may take longer to process (~15-20s). The client sets a 30-second timeout.

---

## 🔮 Future Improvements

- **Streaming Responses**: Stream JSON tokens as Gemini generates them for instant UI updates.
- **Export & Share**: Export study decks as PDF, Anki CSV, or shareable URL links.
- **Spaced Repetition System (SRS)**: Implement SuperMemo SM-2 algorithm to schedule card reviews based on difficulty ratings.

---

## ⏱ Time Spent

- **Architecture & Setup**: ~45 minutes
- **Backend & Gemini Integration**: ~45 minutes
- **Frontend UI & Components**: ~1.5 hours
- **Zod Validation & Failure Handling**: ~45 minutes
- **LocalStorage Persistence & Polish**: ~45 minutes
- **Total Time Spent**: **~4.5 Hours**

---

## 🖼 Screenshots

| Home Page | Interactive Flashcard | Quiz Mode |
| :---: | :---: | :---: |
| ![Home Screenshot](frontend/src/assets/screenshot-home.png) | ![Flashcard Screenshot](frontend/src/assets/screenshot-flashcard.png) | ![Quiz Screenshot](frontend/src/assets/screenshot-quiz.png) |

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
