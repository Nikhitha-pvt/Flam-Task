import React, { useState } from 'react';
import PromptInput from '@/components/PromptInput';
import ErrorState from '@/components/ErrorState';
import { useStudyContext } from '@/context/StudyContext';
import { useNavigate } from 'react-router-dom';
import { Zap, XCircle, Layers, Brain, CheckCircle } from 'lucide-react';

const PRESET_NOTES = [
  {
    title: 'JavaScript Event Loop',
    notes: 'The JavaScript event loop manages asynchronous callbacks. Microtasks like Promises have higher priority than macrotasks like setTimeout. Async/await provides synchronous-style syntax over promises.',
  },
  {
    title: 'Photosynthesis & Cellular Respiration',
    notes: 'Photosynthesis occurs in chloroplasts, using light energy to convert CO2 and H2O into glucose and oxygen. Cellular respiration occurs in mitochondria, breaking down glucose to create ATP.',
  },
  {
    title: 'World War II Summary',
    notes: 'World War II lasted from 1939 to 1945 between the Allied Powers (US, UK, USSR) and the Axis Powers (Germany, Japan, Italy). Major events included D-Day, Stalingrad, and atomic bombings of Hiroshima and Nagasaki.',
  },
];

const Home = () => {
  const [notes, setNotes] = useState('');
  const {
    generateStudyMaterial,
    cancelGeneration,
    retryGeneration,
    loading,
    error,
  } = useStudyContext();

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!notes.trim() || loading) return;

    try {
      const res = await generateStudyMaterial(notes.trim());
      if (res) {
        navigate('/study');
      }
    } catch (err) {
      // Error is caught and stored in StudyContext state
    }
  };

  const handleSelectPreset = (presetText) => {
    setNotes(presetText);
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 space-y-12">
      {/* Hero Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 text-xs font-semibold uppercase tracking-wider">
          <Zap className="w-3.5 h-3.5" />
          <span>AI-Powered Learning Assistant</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
          Turn Notes into <span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">Smart Flashcards</span> & Quizzes
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Paste your raw notes, study guides, or topics. Our AI backend generates structured flashcards and interactive quizzes.
        </p>
      </div>

      {/* Main Form Container */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl shadow-xl dark:shadow-slate-950/40 border border-slate-200 dark:border-slate-800 space-y-6">
        <PromptInput
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onSubmit={handleSubmit}
          loading={loading}
        />

        {/* In-Flight Request Cancellation Button */}
        {loading && (
          <div className="flex justify-center pt-2">
            <button
              onClick={cancelGeneration}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors"
            >
              <XCircle className="w-4 h-4 text-rose-500" />
              <span>Cancel In-Flight Request (AbortController)</span>
            </button>
          </div>
        )}

        {/* Error Alert with Retry */}
        {error && (
          <div className="pt-2">
            <ErrorState message={error} onRetry={() => retryGeneration()} />
          </div>
        )}

        {/* Quick Sample Presets */}
        <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Quick Try Samples:
          </span>
          <div className="flex flex-wrap gap-2">
            {PRESET_NOTES.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectPreset(preset.notes)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors border border-slate-200 dark:border-slate-700"
              >
                + {preset.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">3D Interactive Flashcards</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Flip cards to test memory retention with custom difficulty markers.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
            <Brain className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Smart Quizzes</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Take multiple-choice quizzes with instant feedback and score tracking.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Retest Wrong Answers</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Isolate and re-attempt only questions you got wrong to master difficult concepts.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
