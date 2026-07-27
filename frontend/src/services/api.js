import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 35000,
});

/**
 * API call to generate study material from notes.
 * Accepts an optional AbortSignal for request cancellation.
 */
export const generateStudyMaterialApi = async (notes, signal) => {
  const response = await api.post(
    '/generate',
    { notes },
    { signal }
  );
  return response.data;
};

export default api;
