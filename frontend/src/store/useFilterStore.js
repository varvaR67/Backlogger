import { create } from 'zustand';

const initialFilters = {
  genre: 'all',
  year: 'all',
  mediaType: 'all',
  search: '',
  sortBy: 'popular',
};

export const useFilterStore = create((set) => ({
  ...initialFilters,

  setGenre: (genre) => set({ genre }),
  setYear: (year) => set({ year }),
  setMediaType: (mediaType) => set({ mediaType }),
  setSearch: (search) => set({ search }),
  setSortBy: (sortBy) => set({ sortBy }),
  resetFilters: () => set({ ...initialFilters }),
}));

export default useFilterStore;

