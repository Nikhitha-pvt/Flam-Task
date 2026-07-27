import React from 'react';
import { Sparkles } from 'lucide-react';

const Loader = ({ message = 'Generating study materials...' }) => {
  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Loading Status Header */}
      <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center space-x-4">
        <div className="relative flex-shrink-0">
          <div className="w-12 h-12 border-3 border-indigo-200 dark:border-indigo-950 border-t-indigo-600 rounded-full animate-spin" />
          <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 absolute inset-0 m-auto animate-pulse" />
        </div>
        <div className="space-y-1">
          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">{message}</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Analyzing notes & synthesizing flashcards and quizzes...
          </p>
        </div>
      </div>

      {/* Skeleton Card Placeholder */}
      <div className="w-full min-h-[280px] p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded-full" />
          <div className="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-full" />
        </div>
        <div className="space-y-3 my-auto py-8">
          <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-lg w-3/4 mx-auto" />
          <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/2 mx-auto" />
        </div>
        <div className="flex justify-between items-center">
          <div className="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded-full" />
          <div className="h-4 w-4 bg-slate-200 dark:bg-slate-800 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export default Loader;
