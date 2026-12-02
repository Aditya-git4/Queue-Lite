import axios from 'axios';
import { getAuthToken } from './authTokenStore.js';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Reusable Axios client configured for QueueLite Express REST API endpoints.
 * Automatically attaches the Authorization: Bearer <token> header when signed in.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
