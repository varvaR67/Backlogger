// frontend/src/store/useAuthStore.js
import { create } from 'zustand';
import axios from 'axios';
import { authApi } from '../api/authApi.js';
import useItemsStore from './useItemsStore.js';

const initialToken = (localStorage.getItem('token') || '').replace(/^["']|["']$/g, '').trim() || null;
const initialUsername = localStorage.getItem('username') || null;

if (initialToken) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${initialToken}`;
}

export const useAuthStore = create((set) => ({
  token: initialToken,
  username: initialUsername,
  isLoading: false,
  error: null,

  setAuth: (token, username) => {
    const cleanToken = String(token || '').replace(/^["']|["']$/g, '').trim();
    localStorage.setItem('token', cleanToken);
    localStorage.setItem('username', username);
    axios.defaults.headers.common['Authorization'] = `Bearer ${cleanToken}`;
    set({ token: cleanToken, username, isLoading: false, error: null });
  },

  hydrate: () => {
    const savedToken = (localStorage.getItem('token') || '').replace(/^["']|["']$/g, '').trim() || null;
    const savedUsername = localStorage.getItem('username') || null;
    if (savedToken) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
    }
    set({ token: savedToken, username: savedUsername });
  },

  login: async (username, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authApi.login(username, password);
      const cleanToken = String(data.token || '').replace(/^["']|["']$/g, '').trim();
      localStorage.setItem('token', cleanToken);
      localStorage.setItem('username', data.username);
      axios.defaults.headers.common['Authorization'] = `Bearer ${cleanToken}`;
      set({ token: cleanToken, username: data.username, isLoading: false, error: null });
      return data;
    } catch (err) {
      const message = err.response?.data?.message || 'Помилка входу';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  register: async (username, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authApi.register(username, password);
      const cleanToken = String(data.token || '').replace(/^["']|["']$/g, '').trim();
      localStorage.setItem('token', cleanToken);
      localStorage.setItem('username', data.username);
      axios.defaults.headers.common['Authorization'] = `Bearer ${cleanToken}`;
      set({ token: cleanToken, username: data.username, isLoading: false, error: null });
      return data;
    } catch (err) {
      const message = err.response?.data?.message || 'Помилка реєстрації';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    delete axios.defaults.headers.common['Authorization'];
    useItemsStore.getState()?.reset?.();
    set({ token: null, username: null, error: null });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;