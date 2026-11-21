// frontend/src/store/useItemsStore.js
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
  activeTimerSession: null, // { itemId, title, startedAt }

  setItems: (items) => set({ items: Array.isArray(items) ? items : [] }),

  reset: () => set({ items: [], activeTimerSession: null, error: null, isLoading: false }),

  startTimerSession: (item) => {
    const itemId = typeof item === 'string' ? item : item?._id;
    const title = typeof item === 'string' ? '' : item?.title || '';
    set({
      activeTimerSession: {
        itemId,
        title,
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
      const data = await itemsApi.getAll();
      const list = Array.isArray(data) ? data : (data?.items || []);
      set({ items: list, isLoading: false });
      return list;
    } catch (err) {
      const message = err.response?.data?.message || 'Не вдалося завантажити колекцію';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  addItem: async (itemData) => {
    set({ error: null });
    try {
      const newItem = await itemsApi.create(itemData);
      set((state) => ({
        items: [newItem, ...state.items],
      }));
      return newItem;
    } catch (err) {
      const message = err.response?.data?.message || 'Не вдалося додати тайтл';
      set({ error: message });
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