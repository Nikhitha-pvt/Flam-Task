import React, { createContext, useContext, useEffect } from 'react';
import { useGenerateStudyMaterial } from '@/hooks/useGenerateStudyMaterial';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { SAMPLE_STUDY_MATERIAL } from './sampleData';

const StudyContext = createContext(null);

const DEFAULT_PROGRESS = {
  cardIndex: 0,
  quizAnswers: {},
  isSubmitted: false,
  activeTab: 'flashcards',
};

export { SAMPLE_STUDY_MATERIAL };

export const StudyProvider = ({ children }) => {
  // 1. Persist Flashcards & Quiz Data
  const [studyData, setStudyData] = useLocalStorage('study_material', SAMPLE_STUDY_MATERIAL);

  // 2. Persist User Progress (card index, quiz answers, tab selection)
  const [progress, setProgress] = useLocalStorage('study_progress', DEFAULT_PROGRESS);

  // 3. Persist Theme (dark / light)
  const [darkMode, setDarkMode] = useLocalStorage('theme', false);

  const {
    generate,
    cancel,
    retry,
    loading,
    error,
    data: apiData,
  } = useGenerateStudyMaterial();

  // Dark Mode Sync
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  // Sync fresh API generation with studyData and reset progress for new deck
  useEffect(() => {
    if (apiData) {
      setStudyData(apiData);
      setProgress(DEFAULT_PROGRESS);
    }
  }, [apiData, setStudyData, setProgress]);

  // Helper functions to update progress state
  const updateProgress = (newFields) => {
    setProgress((prev) => ({
      ...prev,
      ...newFields,
    }));
  };

  const resetProgress = () => setProgress(DEFAULT_PROGRESS);

  const value = {
    studyData,
    setStudyData,
    progress,
    updateProgress,
    resetProgress,
    loading,
    error,
    generateStudyMaterial: generate,
    cancelGeneration: cancel,
    retryGeneration: retry,
    darkMode,
    toggleDarkMode,
  };

  return (
    <StudyContext.Provider value={value}>
      {children}
    </StudyContext.Provider>
  );
};

export const useStudyContext = () => {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error('useStudyContext must be used within a StudyProvider');
  }
  return context;
};
