import React from 'react';
import Flashcard from '@/components/Flashcard';
import Quiz from '@/components/Quiz';
import EmptyState from '@/components/EmptyState';
import Loader from '@/components/Loader';
import ErrorState from '@/components/ErrorState';
import { useStudyContext } from '@/context/StudyContext';
import { Layers, Brain } from 'lucide-react';

const Study = () => {
  const {
    studyData,
    progress,
    updateProgress,
    loading,
    error,
    retryGeneration,
  } = useStudyContext();

  const activeTab = progress?.activeTab || 'flashcards';

  const handleTabChange = (tab) => {
    updateProgress({ activeTab: tab });
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4">
        <Loader message="Generating & validating your study deck..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4">
        <ErrorState message={error} onRetry={() => retryGeneration()} />
      </div>
    );
  }

  if (!studyData || !studyData.flashcards || !studyData.quiz) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4">
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-8">
      {/* Deck Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="space-y-1">
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            Validated Study Deck
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            {studyData.title || 'Generated Study Material'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {studyData.flashcards.length} Flashcards • {studyData.quiz.length} Quiz Questions
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex space-x-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl self-stretch sm:self-auto">
          <button
            onClick={() => handleTabChange('flashcards')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center space-x-1.5 ${
              activeTab === 'flashcards'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Flashcards ({studyData.flashcards.length})</span>
          </button>

          <button
            onClick={() => handleTabChange('quiz')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center space-x-1.5 ${
              activeTab === 'quiz'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Quiz ({studyData.quiz.length})</span>
          </button>
        </div>
      </div>

      {/* Main Views */}
      <div>
        {activeTab === 'flashcards' ? (
          <Flashcard flashcards={studyData.flashcards} />
        ) : (
          <Quiz quizQuestions={studyData.quiz} />
        )}
      </div>
    </div>
  );
};

export default Study;
