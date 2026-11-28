// frontend/src/store/useFilterStore.js
import { create } from 'zustand';

const initialAdvancedFilters = {
  genre: 'all',
  year: 'all',
  mediaType: 'all',
  search: '',
  sortBy: 'default',
};

export const useFilterStore = create((set) => ({
  gameStatus: 'all',
  movieStatus: 'all',
  ...initialAdvancedFilters,

  setGameStatus: (gameStatus) => set({ gameStatus }),
  setMovieStatus: (movieStatus) => set({ movieStatus }),
  setGenre: (genre) => set({ genre }),
  setYear: (year) => set({ year }),
  setMediaType: (mediaType) => set({ mediaType }),
  setSearch: (search) => set({ search }),
  setSortBy: (sortBy) => set({ sortBy }),
  resetFilters: () => set({ ...initialAdvancedFilters }),
}));

export default useFilterStore;