import axios from 'axios';

// Empty base URL in dev: Vite proxies /api to Express (see vite.config.js).
// withCredentials sends the auth cookie with each request.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  withCredentials: true,
  timeout: 10000,
});
