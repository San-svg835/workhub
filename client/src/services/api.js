import axios from 'axios';

const prodBackend = import.meta.env.PROD ? 'https://workshophub-api.onrender.com' : '';
const configuredUrl = import.meta.env.VITE_API_URL || prodBackend;
const apiBase = configuredUrl
  ? `${configuredUrl.replace(/\/$/, '')}/api`
  : '/api';

const api = axios.create({
  baseURL: apiBase,
  withCredentials: true
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('workshophub_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.url !== '/auth/me') {
      localStorage.removeItem('workshophub_token');
    }
    return Promise.reject(error);
  }
);

export default api;
