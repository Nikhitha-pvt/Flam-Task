import React from 'react';
import { BookOpen, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const EmptyState = ({
  title = 'No Active Study Deck',
  description = 'Paste your raw notes or study materials on the Home page to generate flashcards and quizzes.',
}) => {
  return (
    <div className="w-full max-w-2xl mx-auto p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-white dark:bg-slate-900/50 space-y-6 shadow-sm">
      <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
        <BookOpen className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">{description}</p>
      </div>

      <div>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md transition-all"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Create New Study Deck</span>
        </Link>
      </div>
    </div>
  );
};

export default EmptyState;
