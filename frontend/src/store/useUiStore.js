// frontend/src/store/useUiStore.js
import { create } from 'zustand';

export const useUiStore = create((set, get) => ({
  communityTab: 'games',
  showSteamPromo: false,
  activeModal: null, // 'filter' | 'top100' | 'ai' | 'playlist' | 'itemDetails' | 'steam' | 'roulette' | 'deleteConfirm'
  modalPayload: null,

  setCommunityTab: (communityTab) => set({ communityTab }),
  setShowSteamPromo: (showSteamPromo) => set({ showSteamPromo }),

  openModal: (modalName, payload = null) =>
    set({ activeModal: modalName, modalPayload: payload }),

  closeModal: () =>
    set({ activeModal: null, modalPayload: null }),

  isModalOpen: (modalName) => get().activeModal === modalName,
}));

export default useUiStore;