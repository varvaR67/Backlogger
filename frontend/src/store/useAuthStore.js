import { create } from 'zustand';
import { authApi } from '../api/authApi.js';
import useItemsStore from './useItemsStore.js';

export const useAuthStore = create((set) => ({
  token: localStorage.getItem('token') || null,
  username: localStorage.getItem('username') || null,
  isLoading: false,
  error: null,

  login: async (username, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authApi.login(username, password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username);
      set({ token: data.token, username: data.username, isLoading: false, error: null });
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
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username);
      set({ token: data.token, username: data.username, isLoading: false, error: null });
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
    useItemsStore.getState().reset();
    set({ token: null, username: null, error: null });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
