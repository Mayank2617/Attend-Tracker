import axios from 'axios';

// Get the token from our auth store (which gets it from localStorage)
// We'll create this file next.
import { useAuthStore } from '@/hooks/useAuthStore';

// Define the base URL for our backend API
const API_URL = 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Axios interceptor
 * This code runs BEFORE every single API request is sent.
 * Its job is to check if we have a token in our global store.
 * If we do, it automatically adds it to the 'Authorization' header.
 * This is how we'll access protected routes later.
 */
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
