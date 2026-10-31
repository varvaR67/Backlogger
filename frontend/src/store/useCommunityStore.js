import { create } from 'zustand';
import toast from 'react-hot-toast';
import { itemsApi } from '../api/itemsApi.js';
import { catalogApi } from '../api/catalogApi.js';
import { usersApi } from '../api/usersApi.js';
import { communityApi } from '../api/communityApi.js';

export const useCommunityStore = create((set) => ({
  feed: [],
  trending: [],
  topMovies: [],
  leaderboard: [],
  playlists: [],
  discussions: [],
  isLoading: false,

  fetchFeed: async () => {
    try {
      const data = await itemsApi.getFeed();
      set({ feed: data });
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося завантажити стрічку');
    }
  },

  fetchTrending: async () => {
    try {
      const data = await catalogApi.getTrending();
      set({ trending: data });
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося завантажити тренди');
    }
  },

  fetchTopMovies: async () => {
    try {
      const data = await catalogApi.getTopMovies();
      set({ topMovies: data });
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося завантажити Топ-100');
    }
  },

  fetchLeaderboard: async () => {
    try {
      const data = await usersApi.getLeaderboard();
      set({ leaderboard: data });
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося завантажити лідерборд');
    }
  },

  fetchPlaylists: async () => {
    try {
      const data = await communityApi.getPlaylists();
      set({ playlists: data });
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося завантажити плейлисти');
    }
  },

  createPlaylist: async (playlistData) => {
    try {
      const newPlaylist = await communityApi.createPlaylist(playlistData);
      set((state) => ({ playlists: [newPlaylist, ...state.playlists] }));
      toast.success('Плейлист створено');
      return newPlaylist;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося створити плейлист');
    }
  },

  deletePlaylist: async (id) => {
    try {
      await communityApi.deletePlaylist(id);
      set((state) => ({ playlists: state.playlists.filter((p) => p._id !== id) }));
      toast.success('Плейлист видалено');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося видалити плейлист');
    }
  },

  likePlaylist: async (id) => {
    try {
      const updated = await communityApi.likePlaylist(id);
      set((state) => ({
        playlists: state.playlists.map((p) => (p._id === id ? updated : p)),
      }));
      return updated;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося оцінити плейлист');
    }
  },

  fetchDiscussions: async () => {
    try {
      const data = await communityApi.getDiscussions();
      set({ discussions: data });
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося завантажити обговорення');
    }
  },

  createDiscussion: async (discData) => {
    try {
      const newDiscussion = await communityApi.createDiscussion(discData);
      set((state) => ({ discussions: [newDiscussion, ...state.discussions] }));
      toast.success('Обговорення створено');
      return newDiscussion;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося створити обговорення');
    }
  },

  replyDiscussion: async (id, text) => {
    try {
      const updated = await communityApi.replyDiscussion(id, text);
      set((state) => ({
        discussions: state.discussions.map((d) => (d._id === id ? updated : d)),
      }));
      toast.success('Відповідь надіслано');
      return updated;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося надіслати відповідь');
    }
  },

  likeDiscussion: async (id) => {
    try {
      const updated = await communityApi.likeDiscussion(id);
      set((state) => ({
        discussions: state.discussions.map((d) => (d._id === id ? updated : d)),
      }));
      return updated;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося оцінити обговорення');
    }
  },
}));

export default useCommunityStore;

