// frontend/src/api/client.js
import axios from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

client.interceptors.request.use(
  (config) => {
    const rawToken = localStorage.getItem('token');
    const token = rawToken ? rawToken.replace(/^["']|["']$/g, '').trim() : '';
    if (token && token !== 'null' && token !== 'undefined') {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const reqUrl = error.config?.url || '';
    if (status === 401 && !reqUrl.includes('/api/auth/')) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      if (typeof window !== 'undefined' && window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

export default client;