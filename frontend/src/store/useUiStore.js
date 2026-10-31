import { create } from 'zustand';

export const useUiStore = create((set, get) => ({
  activeTab: 'library',
  activeSubTab: 'all',
  theme: localStorage.getItem('theme') || 'dark',
  activeModal: null, // string | null (e.g. 'rate', 'add', 'deleteConfirm')
  modalPayload: null,

  setActiveTab: (activeTab) => set({ activeTab }),
  setActiveSubTab: (activeSubTab) => set({ activeSubTab }),

  openModal: (modalName, payload = null) =>
    set({ activeModal: modalName, modalPayload: payload }),

  closeModal: () =>
    set({ activeModal: null, modalPayload: null }),

  setTheme: (theme) => {
    localStorage.setItem('theme', theme);
    set({ theme });
  },

  toggleTheme: () => {
    const nextTheme = get().theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', nextTheme);
    set({ theme: nextTheme });
  },
}));

export default useUiStore;

