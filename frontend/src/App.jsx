// frontend/src/App.jsx
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import axios from 'axios';
import useAuthStore from './store/useAuthStore.js';

import Home from './pages/Home.jsx';
import LandingPage from './pages/LandingPage.jsx';

// Глобальне налаштування axios для всіх компонентів
axios.defaults.baseURL = 'http://localhost:5001';

export default function App() {
  const { token, username, logout, hydrate } = useAuthStore();

  useEffect(() => {
    hydrate?.();
  }, [hydrate]);

  // Автоматично додаємо актуальний JWT-токен до кожного запиту
  useEffect(() => {
    const activeToken = (token || localStorage.getItem('token') || '').replace(/^["']|["']$/g, '').trim();
    if (activeToken) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${activeToken}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Якщо старий токен у браузері пошкоджений або від іншого ключа — очищуємо сесію для чистого входу
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        const status = error.response?.status;
        const reqUrl = error.config?.url || '';
        if (status === 401 && !reqUrl.includes('/auth/')) {
          localStorage.removeItem('token');
          localStorage.removeItem('username');
          if (typeof logout === 'function') logout();
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [logout]);

  const isAuthenticated = Boolean(token || localStorage.getItem('token'));

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#111119',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '16px',
            fontSize: '13px',
            fontWeight: 600,
          },
        }}
      />
      <Routes>
        {isAuthenticated ? (
          <Route path="/*" element={<Home username={username} onLogout={logout} />} />
        ) : (
          <>
            <Route path="/" element={<LandingPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
}