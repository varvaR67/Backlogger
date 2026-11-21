// frontend/src/store/useAuthStore.js
import { create } from 'zustand';
import { authApi } from '../api/authApi.js';
import { usersApi } from '../api/usersApi.js';
import useItemsStore from './useItemsStore.js';

const DEFAULT_PROFILE = {
  avatar: 'gamepad',
  customTitle: 'Геймер Backlogger',
  favoriteGameId: '',
  accentColor: 'indigo',
  steamSynced: false,
  steamId: '',
};

const readStoredToken = () => {
  const raw = localStorage.getItem('token');
  const cleaned = raw ? raw.replace(/^["']|["']$/g, '').trim() : '';
  return cleaned && cleaned !== 'null' && cleaned !== 'undefined' ? cleaned : null;
};

export const useAuthStore = create((set) => ({
  token: readStoredToken(),
  username: localStorage.getItem('username') || null,
  profile: { ...DEFAULT_PROFILE },
  steamLiveStatus: { synced: false, inGame: false, gameTitle: null, matchedItemId: null },
  isLoading: false,
  isProfileLoading: false,
  error: null,

  setProfileLocal: (patch) =>
    set((state) => ({
      profile: { ...state.profile, ...(typeof patch === 'function' ? patch(state.profile) : patch) },
    })),

  hydrate: () => {
    const savedToken = readStoredToken();
    const savedUsername = localStorage.getItem('username') || null;
    set({ token: savedToken, username: savedUsername });
  },

  login: async (username, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authApi.login(username, password);
      const cleanToken = String(data.token || '').replace(/^["']|["']$/g, '').trim();
      localStorage.setItem('token', cleanToken);
      localStorage.setItem('username', data.username);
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
      set({ token: cleanToken, username: data.username, isLoading: false, error: null });
      return data;
    } catch (err) {
      const message = err.response?.data?.message || 'Помилка реєстрації';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  fetchProfile: async () => {
    set({ isProfileLoading: true });
    try {
      const data = await usersApi.getProfile();
const nextProfile = {
        ...DEFAULT_PROFILE,
        _id: data._id || '',
        avatar: data.avatar || DEFAULT_PROFILE.avatar,
        customTitle: data.customTitle || DEFAULT_PROFILE.customTitle,
        favoriteGameId: data.favoriteGameId || '',
        accentColor: data.accentColor || 'indigo',
        steamSynced: Boolean(data.steamSynced),
        steamId: data.steamId || '',
      };
      set((state) => ({
        profile: nextProfile,
        username: data.username || state.username,
        isProfileLoading: false,
      }));
      return nextProfile;
    } catch (err) {
      set({ isProfileLoading: false });
      throw err;
    }
  },

  updateProfile: async (payload) => {
    const data = await usersApi.updateProfile(payload);
    set((state) => ({
      profile: {
        ...state.profile,
        ...payload,
        ...(data && typeof data === 'object' ? data : {}),
      },
    }));
    return data;
  },

  syncSteam: async (steamInput) => {
    const data = await usersApi.syncSteam(steamInput);
    if (Array.isArray(data?.items)) {
      useItemsStore.getState().setItems(data.items);
    }
    set((state) => ({
      profile: { ...state.profile, steamSynced: true },
    }));
    return data;
  },

  unlinkSteam: async () => {
    await usersApi.unlinkSteam();
    set((state) => ({
      profile: { ...state.profile, steamSynced: false, steamId: '' },
      steamLiveStatus: { synced: false, inGame: false, gameTitle: null, matchedItemId: null },
    }));
  },

  fetchSteamStatus: async () => {
    try {
      const status = await usersApi.getSteamStatus();
      set({
        steamLiveStatus: status || { synced: false, inGame: false, gameTitle: null, matchedItemId: null },
      });
      return status;
    } catch {
      return null;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    useItemsStore.getState()?.reset?.();
    set({
      token: null,
      username: null,
      profile: { ...DEFAULT_PROFILE },
      steamLiveStatus: { synced: false, inGame: false, gameTitle: null, matchedItemId: null },
      error: null,
    });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;