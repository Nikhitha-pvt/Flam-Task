import { useState, useRef, useCallback, useEffect } from 'react';
import axios from 'axios';
import { generateStudyMaterialApi } from '@/services/api';
import { parseAndValidateAIOutput, ValidationError } from '@/utils/validationService';

export const useGenerateStudyMaterial = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [lastNotes, setLastNotes] = useState('');

  // Refs for tracking AbortController & Request ID
  const abortControllerRef = useRef(null);
  const requestIdRef = useRef(0);

  // Cancel any active request on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort('Component unmounted');
      }
    };
  }, []);

  // Cancel function
  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort('Request cancelled by user');
      abortControllerRef.current = null;
      setLoading(false);
    }
  }, []);

  // Generate function with AbortController, Request ID, and Production Zod Validation
  const generate = useCallback(async (notes) => {
    // Cancel previous request if running
    if (abortControllerRef.current) {
      abortControllerRef.current.abort('Superseded by a newer request');
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    requestIdRef.current += 1;
    const currentRequestId = requestIdRef.current;

    setLastNotes(notes);
    setLoading(true);
    setError(null);

    try {
      const responseData = await generateStudyMaterialApi(notes, controller.signal);

      // Prevent stale response
      if (currentRequestId !== requestIdRef.current) {
        return null;
      }

      // Step: Production Zod Validation
      // Only validated data passes through!
      const validatedData = parseAndValidateAIOutput(responseData);

      setData(validatedData);
      setLoading(false);
      return validatedData;
    } catch (err) {
      // Handle request cancellation
      if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
        return null;
      }

      // Check if stale
      if (currentRequestId !== requestIdRef.current) {
        return null;
      }

      let errorMessage;
      if (err instanceof ValidationError) {
        errorMessage = err.message;
      } else {
        errorMessage =
          err.response?.data?.error?.message ||
          err.message ||
          'Failed to generate study materials.';
      }

      setError(errorMessage);
      setLoading(false);
      throw err;
    } finally {
      if (currentRequestId === requestIdRef.current) {
        abortControllerRef.current = null;
      }
    }
  }, []);

  // Retry function
  const retry = useCallback(() => {
    if (lastNotes) {
      return generate(lastNotes);
    }
  }, [generate, lastNotes]);

  return {
    generate,
    cancel,
    retry,
    loading,
    error,
    data,
    requestId: requestIdRef.current,
  };
};
