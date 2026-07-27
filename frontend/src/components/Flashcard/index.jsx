import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, Shuffle } from 'lucide-react';
import ProgressBar from '@/components/ProgressBar';
import { useStudyContext } from '@/context/StudyContext';

const Flashcard = ({ flashcards = [] }) => {
  const { progress, updateProgress } = useStudyContext();
  const [cards, setCards] = useState(flashcards);
  const [isFlipped, setIsFlipped] = useState(false);

  const currentIndex = Math.min(progress?.cardIndex || 0, (cards.length || 1) - 1);

  useEffect(() => {
    setCards(flashcards);
    setIsFlipped(false);
  }, [flashcards]);

  const handleNext = useCallback(() => {
    setIsFlipped(false);
    const nextIdx = (currentIndex + 1) % cards.length;
    updateProgress({ cardIndex: nextIdx });
  }, [currentIndex, cards.length, updateProgress]);

  const handlePrev = useCallback(() => {
    setIsFlipped(false);
    const prevIdx = (currentIndex - 1 + cards.length) % cards.length;
    updateProgress({ cardIndex: prevIdx });
  }, [currentIndex, cards.length, updateProgress]);

  const toggleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  // Keyboard Shortcuts Listener (Arrow Left/Right, Space, Arrow Up/Down)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore keyboard shortcuts if user is typing inside an input/textarea
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        toggleFlip();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, toggleFlip]);

  if (!cards || cards.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
        No flashcards available.
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  const handleShuffle = () => {
    setIsFlipped(false);
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    updateProgress({ cardIndex: 0 });
  };

  const getDifficultyBadge = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy':
        return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
      case 'hard':
        return 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border-rose-200 dark:border-rose-800';
      default:
        return 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border-amber-200 dark:border-amber-800';
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Header Controls & Progress */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span>Card {currentIndex + 1} of {cards.length}</span>
          <button
            onClick={handleShuffle}
            className="flex items-center space-x-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 rounded px-1"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Shuffle</span>
          </button>
        </div>
        <ProgressBar current={currentIndex + 1} total={cards.length} label="Deck Progress" />
      </div>

      {/* 3D Flip Flashcard Container with ARIA accessibility */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`Flashcard ${currentIndex + 1} of ${cards.length}. ${isFlipped ? 'Answer' : 'Question'}: ${isFlipped ? currentCard.answer : currentCard.question}. Press space to flip.`}
        onClick={toggleFlip}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleFlip();
          }
        }}
        className="perspective-1000 w-full min-h-[320px] cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-2xl"
      >
        <div
          className={`relative w-full min-h-[320px] duration-500 transform-style-3d transition-transform ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Card Front (Question) */}
          <div className="absolute inset-0 w-full h-full p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md hover:shadow-xl dark:shadow-slate-950/60 backface-hidden flex flex-col justify-between transition-all">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Question
              </span>
              {currentCard.difficulty && (
                <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium uppercase tracking-wider ${getDifficultyBadge(currentCard.difficulty)}`}>
                  {currentCard.difficulty}
                </span>
              )}
            </div>

            <div className="my-auto py-6 text-center">
              <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                {currentCard.question}
              </h3>
            </div>

            <div className="flex justify-between items-center text-xs text-slate-400 dark:text-slate-500">
              <span>Click or Space to flip</span>
              <RotateCw className="w-4 h-4 text-indigo-500 animate-pulse" />
            </div>
          </div>

          {/* Card Back (Answer) */}
          <div className="absolute inset-0 w-full h-full p-8 rounded-2xl bg-slate-900 dark:bg-slate-900 text-white border border-indigo-500/30 dark:border-slate-800 shadow-md hover:shadow-xl rotate-y-180 backface-hidden flex flex-col justify-between transition-all">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                Answer
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800">
                Revealed
              </span>
            </div>

            <div className="my-auto py-6 text-center">
              <p className="text-lg sm:text-xl font-medium text-slate-100 leading-relaxed">
                {currentCard.answer}
              </p>
            </div>

            <div className="flex justify-between items-center text-xs text-indigo-300">
              <span>Click or Space to flip back</span>
              <RotateCw className="w-4 h-4 text-indigo-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons & Keyboard Shortcut Legend */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrev}
            aria-label="Previous Flashcard"
            className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition-all flex items-center space-x-1.5 shadow-sm active:scale-95 focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <button
            onClick={toggleFlip}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 transition-colors"
          >
            {isFlipped ? 'Show Question' : 'Flip Card'}
          </button>

          <button
            onClick={handleNext}
            aria-label="Next Flashcard"
            className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition-all flex items-center space-x-1.5 shadow-sm active:scale-95 focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Visual Keyboard Shortcut Legend */}
        <div className="hidden sm:flex justify-center items-center space-x-4 text-[11px] text-slate-400 dark:text-slate-500 pt-1">
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">←</kbd> Prev</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">Space</kbd> Flip</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">→</kbd> Next</span>
        </div>
      </div>
    </div>
  );
};

export default Flashcard;
