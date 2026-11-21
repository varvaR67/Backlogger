// frontend/src/store/useCommunityStore.js
import { create } from 'zustand';
import toast from 'react-hot-toast';
import { itemsApi } from '../api/itemsApi.js';
import { catalogApi } from '../api/catalogApi.js';
import { usersApi } from '../api/usersApi.js';
import { communityApi } from '../api/communityApi.js';

export const useCommunityStore = create((set, get) => ({
  feed: [],
  communityHits: [],
  cinemaHits: [],
  newReleases: [],
  topMovies: [],
  leaderboard: [],
  playlists: [],
  discussions: [],
  isLoadingTopMovies: false,
  isLoadingLeaderboard: false,

  fetchFeed: async () => {
    try {
      const data = await itemsApi.getFeed();
      const list = Array.isArray(data) ? data : [];
      set({ feed: list });
      return list;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося завантажити стрічку');
    }
  },

  toggleFeedLike: async (id) => {
    try {
      const updated = await itemsApi.toggleLike(id);
      set((state) => ({
        feed: state.feed.map((f) => (f._id === id ? updated : f)),
      }));
      return updated;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося оцінити відгук');
    }
  },

  fetchTrending: async () => {
    try {
      const data = await catalogApi.getTrending();
      if (Array.isArray(data)) {
        set({
          communityHits: data.filter((i) => !i.mediaType || i.mediaType === 'game'),
          cinemaHits: data.filter((i) => i.mediaType && i.mediaType !== 'game'),
          newReleases: [],
        });
      } else {
        set({
          communityHits: Array.isArray(data?.communityHits) ? data.communityHits : [],
          cinemaHits: Array.isArray(data?.cinemaHits) ? data.cinemaHits : [],
          newReleases: Array.isArray(data?.newReleases) ? data.newReleases : [],
        });
      }
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося завантажити тренди');
    }
  },

  fetchTopMovies: async () => {
    if (get().topMovies.length > 0) return get().topMovies;
    set({ isLoadingTopMovies: true });
    try {
      const data = await catalogApi.getTopMovies();
      const list = Array.isArray(data) ? data : [];
      set({ topMovies: list, isLoadingTopMovies: false });
      return list;
    } catch (err) {
      set({ isLoadingTopMovies: false });
      toast.error(err.response?.data?.message || 'Не вдалося завантажити Топ-100 фільмів');
    }
  },

  fetchLeaderboard: async () => {
    set({ isLoadingLeaderboard: true });
    try {
      const data = await usersApi.getLeaderboard();
      const list = Array.isArray(data) ? data : [];
      set({ leaderboard: list, isLoadingLeaderboard: false });
      return list;
    } catch (err) {
      set({ isLoadingLeaderboard: false });
      toast.error(err.response?.data?.message || 'Не вдалося завантажити лідерборд');
    }
  },

  fetchPlaylists: async () => {
    try {
      const data = await communityApi.getPlaylists();
      const list = Array.isArray(data) ? data : [];
      set({ playlists: list });
      return list;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося завантажити плейлисти');
    }
  },

  createPlaylist: async (playlistData) => {
    try {
      const newPlaylist = await communityApi.createPlaylist(playlistData);
      set((state) => ({ playlists: [newPlaylist, ...state.playlists] }));
      toast.success('Плейлист опубліковано у Спільноті!', { icon: '🔥' });
      return newPlaylist;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося створити плейлист');
      throw err;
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
      const list = Array.isArray(data) ? data : [];
      set({ discussions: list });
      return list;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося завантажити обговорення');
    }
  },

  createDiscussion: async (discData) => {
    try {
      const newDiscussion = await communityApi.createDiscussion(discData);
      set((state) => ({ discussions: [newDiscussion, ...state.discussions] }));
      toast.success('Тему опубліковано в обговореннях!', { icon: '💬' });
      return newDiscussion;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося створити обговорення');
      throw err;
    }
  },

  replyDiscussion: async (id, text) => {
    try {
      const updated = await communityApi.replyDiscussion(id, text);
      set((state) => ({
        discussions: state.discussions.map((d) => (d._id === id ? updated : d)),
      }));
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