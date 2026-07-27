import React, { useState, useEffect, useCallback } from 'react';
import { Award, RotateCcw, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import ProgressBar from '@/components/ProgressBar';
import { useStudyContext } from '@/context/StudyContext';

const Quiz = ({ quizQuestions = [] }) => {
  const { progress, updateProgress } = useStudyContext();
  const [questions, setQuestions] = useState(quizQuestions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [retestingWrong, setRetestingWrong] = useState(false);

  const userAnswers = progress?.quizAnswers || {};
  const isSubmitted = progress?.isSubmitted || false;

  useEffect(() => {
    setQuestions(quizQuestions);
    setCurrentIndex(0);
    setRetestingWrong(false);
  }, [quizQuestions]);

  const totalQuestions = questions.length;

  const handleSelectOption = useCallback((optionIndex) => {
    if (isSubmitted) return;
    updateProgress({
      quizAnswers: {
        ...userAnswers,
        [currentIndex]: optionIndex,
      },
    });
  }, [isSubmitted, currentIndex, userAnswers, updateProgress]);

  const handleNext = useCallback(() => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  }, [currentIndex, totalQuestions]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const handleSubmit = useCallback(() => {
    updateProgress({ isSubmitted: true });
  }, [updateProgress]);

  // Keyboard Shortcuts (1-4 for option selection, Enter to advance)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

      if (['1', '2', '3', '4'].includes(e.key)) {
        const optionIdx = parseInt(e.key, 10) - 1;
        handleSelectOption(optionIdx);
      } else if (e.key === 'Enter') {
        if (!isSubmitted) {
          if (currentIndex < totalQuestions - 1) {
            handleNext();
          } else if (Object.keys(userAnswers).length > 0) {
            handleSubmit();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSelectOption, handleNext, handleSubmit, isSubmitted, currentIndex, totalQuestions, userAnswers]);

  if (!questions || questions.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
        No quiz questions available.
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  // Score Calculations
  const calculateScore = () => {
    let score = 0;
    const wrongQuestions = [];

    questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctIndex) {
        score++;
      } else {
        wrongQuestions.push(q);
      }
    });

    const percentage = Math.round((score / totalQuestions) * 100);
    return { score, total: totalQuestions, percentage, wrongQuestions };
  };

  const { score, total, percentage, wrongQuestions } = calculateScore();

  const handleRetestWrong = () => {
    if (wrongQuestions.length > 0) {
      setQuestions(wrongQuestions);
      setCurrentIndex(0);
      setRetestingWrong(true);
      updateProgress({ quizAnswers: {}, isSubmitted: false });
    }
  };

  const handleRestartFull = () => {
    setQuestions(quizQuestions);
    setCurrentIndex(0);
    setRetestingWrong(false);
    updateProgress({ quizAnswers: {}, isSubmitted: false });
  };

  // Score Summary View
  if (isSubmitted) {
    return (
      <div className="w-full max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm space-y-8 animate-fadeIn">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto shadow-inner">
            <Award className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            {retestingWrong ? 'Retest Complete!' : 'Quiz Results'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {percentage >= 75 ? 'Great job! You mastered this material.' : 'Keep practicing to reinforce key concepts.'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center p-6 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{percentage}%</div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Score</div>
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{score}</div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Correct</div>
          </div>
          <div>
            <div className="text-2xl font-black text-rose-600 dark:text-rose-400">{total - score}</div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Incorrect</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {wrongQuestions.length > 0 && (
            <button
              onClick={handleRetestWrong}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-semibold text-sm transition-all shadow-md flex items-center justify-center space-x-2 focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retest {wrongQuestions.length} Incorrect {wrongQuestions.length === 1 ? 'Answer' : 'Answers'}</span>
            </button>
          )}

          <button
            onClick={handleRestartFull}
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-95 text-slate-800 dark:text-slate-200 font-semibold text-sm transition-all flex items-center justify-center space-x-2 focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart Full Quiz</span>
          </button>
        </div>
      </div>
    );
  }

  const answeredCount = Object.keys(userAnswers).length;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Header & Progress */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span>Question {currentIndex + 1} of {totalQuestions}</span>
          <span>{answeredCount} of {totalQuestions} Answered</span>
        </div>
        <ProgressBar current={currentIndex + 1} total={totalQuestions} label="Quiz Progress" />
      </div>

      {/* Question Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
          {currentQ.question}
        </h3>

        {/* Radio Option Items */}
        <div role="radiogroup" aria-label={currentQ.question} className="space-y-3">
          {currentQ.options?.map((optionText, optIdx) => {
            const isSelected = userAnswers[currentIndex] === optIdx;

            return (
              <label
                key={optIdx}
                role="radio"
                aria-checked={isSelected}
                tabIndex={0}
                onClick={() => handleSelectOption(optIdx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectOption(optIdx);
                  }
                }}
                className={`w-full flex items-center p-4 min-h-[48px] rounded-xl border text-sm font-medium transition-all cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/80 dark:bg-indigo-950/60 text-indigo-950 dark:text-indigo-200 ring-2 ring-indigo-500'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-800 dark:text-slate-200'
                }`}
              >
                <span className="w-6 h-6 rounded-full border border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-400 mr-3 flex-shrink-0">
                  {optIdx + 1}
                </span>
                <input
                  type="radio"
                  name={`question-${currentIndex}`}
                  checked={isSelected}
                  onChange={() => handleSelectOption(optIdx)}
                  className="sr-only"
                />
                <span className="leading-snug">{optionText}</span>
              </label>
            );
          })}
        </div>

        {/* Footer Navigation Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            aria-label="Previous Question"
            className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 disabled:opacity-40 text-slate-700 dark:text-slate-300 font-medium text-xs sm:text-sm transition-all flex items-center space-x-1 focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          {currentIndex < totalQuestions - 1 ? (
            <button
              onClick={handleNext}
              aria-label="Next Question"
              className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-semibold text-xs sm:text-sm transition-all shadow-md flex items-center space-x-1 focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <span>Next Question</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={answeredCount === 0}
              aria-label="Submit Quiz"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 text-white font-semibold text-xs sm:text-sm transition-all shadow-md disabled:opacity-50 flex items-center space-x-1.5 focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Submit Quiz</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Quiz;
