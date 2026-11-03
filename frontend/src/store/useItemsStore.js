import { create } from 'zustand';
import { itemsApi } from '../api/itemsApi.js';

export const ITEM_STATUSES = [
  'wishlist',
  'backlog',
  'playing',
  'paused',
  'completed',
  'dropped',
];

export const useItemsStore = create((set, get) => ({
  items: [],
  isLoading: false,
  error: null,
  activeTimerSession: null, // { itemId, startedAt: number }

  reset: () => set({ items: [], activeTimerSession: null, error: null }),

  startTimerSession: (itemId) => {
    set({
      activeTimerSession: {
        itemId,
        startedAt: Date.now(),
      },
    });
  },

  stopTimerSession: () => {
    const session = get().activeTimerSession;
    set({ activeTimerSession: null });
    return session;
  },

  fetchItems: async () => {
    set({ isLoading: true, error: null });
    try {
      const items = await itemsApi.getAll();
      set({ items, isLoading: false });
      return items;
    } catch (err) {
      const message = err.response?.data?.message || 'Не вдалося завантажити колекцію';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  addItem: async (itemData) => {
    set({ isLoading: true, error: null });
    try {
      const newItem = await itemsApi.create(itemData);
      set((state) => ({
        items: [newItem, ...state.items],
        isLoading: false,
      }));
      return newItem;
    } catch (err) {
      const message = err.response?.data?.message || 'Не вдалося додати тайтл';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  updateItem: async (id, updateData) => {
    set({ error: null });
    try {
      const updated = await itemsApi.update(id, updateData);
      set((state) => ({
        items: state.items.map((item) => (item._id === id ? updated : item)),
      }));
      return updated;
    } catch (err) {
      const message = err.response?.data?.message || 'Не вдалося оновити тайтл';
      set({ error: message });
      throw err;
    }
  },

  deleteItem: async (id) => {
    set({ error: null });
    try {
      await itemsApi.remove(id);
      set((state) => ({
        items: state.items.filter((item) => item._id !== id),
      }));
      if (get().activeTimerSession?.itemId === id) {
        set({ activeTimerSession: null });
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Не вдалося видалити тайтл';
      set({ error: message });
      throw err;
    }
  },

  toggleLike: async (id) => {
    try {
      const updated = await itemsApi.toggleLike(id);
      set((state) => ({
        items: state.items.map((item) => (item._id === id ? updated : item)),
      }));
      return updated;
    } catch (err) {
      const message = err.response?.data?.message || 'Не вдалося змінити лайк';
      set({ error: message });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));

export default useItemsStore;
