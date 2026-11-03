// frontend/src/App.jsx
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import axios from 'axios';
import useAuthStore from './store/useAuthStore.js';

import Home from './pages/Home.jsx';
import LandingPage from './pages/LandingPage.jsx';

// Глобальне налаштування axios для всіх компонентів!
axios.defaults.baseURL = 'http://localhost:5001';

export default function App() {
  const { token, username, logout, hydrate } = useAuthStore();

  useEffect(() => {
    hydrate?.();
  }, [hydrate]);

  // Додаємо JWT-токен до кожного запиту автоматично
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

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
          <>
            <Route path="/*" element={<Home username={username} onLogout={logout} />} />
          </>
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