// frontend/src/pages/Home.jsx
import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { AnimatePresence } from 'framer-motion';
import { Heart, Bot } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from '../i18n';
import useAuthStore from '../store/useAuthStore';
import useItemsStore from '../store/useItemsStore';

import {
  isSafeAvatarUrl,
  ACCENT_THEMES,
  DEFAULT_PLAYLISTS,
  getRatingColorStyles,
  buildGameAchievements,
  buildMovieAchievements
} from '../constants/homeData';

import HomeNavbar, {
  renderUserAvatar,
  LiveSessionTimer,
  SteamPromoBanner
} from '../components/HomeNavbar';

import { CinemaView, LibraryView } from '../components/HomeViews';
import CommunityView from '../components/CommunityView';
import HomeModals from '../components/HomeModals';

function getCleanToken() {
  const raw = localStorage.getItem('token');
  if (!raw) return '';
  return raw.replace(/^["']|["']$/g, '').trim();
}

// Допоміжна функція, яка автоматично додає JWT-токен і підтримує як старі, так і нові маршрути бекенду
async function apiCall(method, primaryUrl, data = undefined, fallbackUrl = null, fallbackMethod = null) {
  const token = getCleanToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  try {
    return await axios({ method, url: primaryUrl, data, headers });
  } catch (err) {
    const status = err.response?.status;
    if (fallbackUrl && (status === 404 || status === 405)) {
      return await axios({
        method: fallbackMethod || method,
        url: fallbackUrl,
        data,
        headers
      });
    }
    throw err;
  }
}

export default function Home({ username: propUsername, onLogout: propOnLogout }) {
  const { t } = useTranslation();
  const authStore = useAuthStore();
  const itemsStore = useItemsStore();

  const username = propUsername || authStore?.username || localStorage.getItem('username') || 'Геймер';

  const handleLogout = () => {
    if (typeof propOnLogout === 'function') {
      propOnLogout();
    } else if (typeof authStore?.logout === 'function') {
      authStore.logout();
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      itemsStore?.reset?.();
      window.location.reload();
    }
  };

  const [activeView, setActiveView] = useState('library');
  const [communityTab, setCommunityTab] = useState('games');
  const isCinemaView = activeView === 'movies' || (activeView === 'community' && communityTab === 'movies');

  const [items, setItems] = useState([]);
  const [feedItems, setFeedItems] = useState([]);
  const [communityHits, setCommunityHits] = useState([]);
  const [cinemaHits, setCinemaHits] = useState([]);
  const [newReleases, setNewReleases] = useState([]);
  const [userPlaylists, setUserPlaylists] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [top100Movies, setTop100Movies] = useState([]);
  const [isTop100Open, setIsTop100Open] = useState(false);
  const [top100Search, setTop100Search] = useState('');
  const [isLoadingTop100, setIsLoadingTop100] = useState(false);

  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [movieFilter, setMovieFilter] = useState('all');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedYearRange, setSelectedYearRange] = useState('all');
  const [selectedMediaType, setSelectedMediaType] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [localSearch, setLocalSearch] = useState('');

  const [showSteamPromo, setShowSteamPromo] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [achTab, setAchTab] = useState('games');
  const [profile, setProfile] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cachedProfile') || 'null');
      if (saved && typeof saved === 'object') {
        return {
          _id: saved._id || '',
          avatar: saved.avatar || 'cyber',
          customTitle: saved.customTitle || 'Дослідник всесвітів',
          accentColor: saved.accentColor || 'indigo',
          favoriteGameId: saved.favoriteGameId || '',
          steamSynced: Boolean(saved.steamSynced || localStorage.getItem('steamSynced') === 'true'),
          steamId: saved.steamId || ''
        };
      }
    } catch (e) {}
    return {
      _id: '',
      avatar: 'cyber',
      customTitle: 'Дослідник всесвітів',
      accentColor: 'indigo',
      favoriteGameId: '',
      steamSynced: localStorage.getItem('steamSynced') === 'true',
      steamId: ''
    };
  });
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [selectedGame, setSelectedGame] = useState(null);
  const [ratingInput, setRatingInput] = useState(null);
  const [playtimeInput, setPlaytimeInput] = useState(0);
  const [sessionAddInput, setSessionAddInput] = useState('');
  const [commentInput, setCommentInput] = useState('');
  const [seasonInput, setSeasonInput] = useState(1);
  const [episodeInput, setEpisodeInput] = useState(0);
  const [totalEpisodesInput, setTotalEpisodesInput] = useState('');
  const [isSavingDetails, setIsSavingDetails] = useState(false);

  const [activeSession, setActiveSession] = useState(null);
  const [isSteamModalOpen, setIsSteamModalOpen] = useState(false);
  const [steamInput, setSteamInput] = useState(localStorage.getItem('steamProfile') || '');
  const [isSyncingSteam, setIsSyncingSteam] = useState(false);

  const [isRouletteOpen, setIsRouletteOpen] = useState(false);
  const [rouletteGame, setRouletteGame] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const [isTierListOpen, setIsTierListOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);

  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false);
  const [plTitle, setPlTitle] = useState('');
  const [plDesc, setPlDesc] = useState('');
  const [plTheme, setPlTheme] = useState('indigo');
  const [plCategory, setPlCategory] = useState('games');
  const [plSelectedGames, setPlSelectedGames] = useState([]);
  const [plSearchQuery, setPlSearchQuery] = useState('');
  const [isSavingPlaylist, setIsSavingPlaylist] = useState(false);

  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicBody, setNewTopicBody] = useState('');
  const [newTopicTag, setNewTopicTag] = useState('Рекомендація');
  const [replyTexts, setReplyTexts] = useState({});

  const [leaderboard, setLeaderboard] = useState([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(false);

  useEffect(() => {
    fetchItems();
    fetchProfile();
  }, []);

  useEffect(() => {
    if (activeView === 'community') {
      fetchFeed();
      fetchTrending();
      fetchPlaylists();
      fetchDiscussions();
      fetchLeaderboard();
    }
  }, [activeView]);

  useEffect(() => {
    if (!profileLoaded || profile.steamSynced) return;
    if (sessionStorage.getItem('steam_promo_shown')) return;
    const timer = setTimeout(() => {
      setShowSteamPromo(true);
      sessionStorage.setItem('steam_promo_shown', '1');
    }, 12000);
    return () => clearTimeout(timer);
  }, [profileLoaded, profile.steamSynced]);

  useEffect(() => {
    setSelectedGenre('all');
    setSelectedYearRange('all');
    setSelectedMediaType('all');
    setSortBy('default');
    setLocalSearch('');
  }, [activeView]);

  const fetchItems = async () => {
    try {
      const res = await apiCall('get', '/api/items');
      const list = Array.isArray(res.data) ? res.data : (res.data?.items || []);
      setItems(list);
      const hasSteamGames = list.some(i => Boolean(i.steamAppId));
      if (hasSteamGames) {
        localStorage.setItem('steamSynced', 'true');
        setProfile(prev => ({ ...prev, steamSynced: true }));
      }
    } catch (error) {}
  };

  const fetchFeed = async () => {
    try {
      const res = await apiCall('get', '/api/items/feed', undefined, '/api/community/feed');
      setFeedItems(Array.isArray(res.data) ? res.data : []);
    } catch (e) {}
  };

  const fetchTrending = async () => {
    try {
      const res = await apiCall('get', '/api/catalog/trending', undefined, '/api/community/trending');
      if (Array.isArray(res.data)) {
        setCommunityHits(res.data.filter(i => !i.mediaType || i.mediaType === 'game'));
        setCinemaHits(res.data.filter(i => i.mediaType && i.mediaType !== 'game'));
      } else {
        setCommunityHits(Array.isArray(res.data?.communityHits) ? res.data.communityHits : []);
        setCinemaHits(Array.isArray(res.data?.cinemaHits) ? res.data.cinemaHits : []);
        setNewReleases(Array.isArray(res.data?.newReleases) ? res.data.newReleases : []);
      }
    } catch (e) {}
  };

  const fetchPlaylists = async () => {
    try {
      const res = await apiCall('get', '/api/playlists', undefined, '/api/community/playlists');
      setUserPlaylists(Array.isArray(res.data) ? res.data : []);
    } catch (e) {}
  };

  const fetchDiscussions = async () => {
    try {
      const res = await apiCall('get', '/api/discussions', undefined, '/api/community/discussions');
      setDiscussions(Array.isArray(res.data) ? res.data : []);
    } catch (e) {}
  };

  const fetchTop100Movies = async () => {
    setIsTop100Open(true);
    if (top100Movies.length > 0) return;
    setIsLoadingTop100(true);
    try {
      const res = await apiCall('get', '/api/catalog/top-movies', undefined, '/api/community/top-100-movies');
      setTop100Movies(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      toast.error('Не вдалося завантажити Топ-100 фільмів');
    } finally {
      setIsLoadingTop100(false);
    }
  };

  const fetchLeaderboard = async () => {
    setIsLoadingLeaderboard(true);
    try {
      const res = await apiCall('get', '/api/users/leaderboard', undefined, '/api/community/leaderboard');
      setLeaderboard(Array.isArray(res.data) ? res.data : []);
    } catch (e) {} finally {
      setIsLoadingLeaderboard(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await apiCall('get', '/api/users/me', undefined, '/api/items/profile');
      if (res.data) {
        const synced = Boolean(res.data.steamSynced || res.data.steamId || localStorage.getItem('steamSynced') === 'true');
        const nextProfile = {
          _id: res.data._id || '',
          avatar: res.data.avatar || 'cyber',
          customTitle: res.data.customTitle || 'Дослідник всесвітів',
          accentColor: res.data.accentColor || 'indigo',
          favoriteGameId: res.data.favoriteGameId || '',
          steamSynced: synced,
          steamId: res.data.steamId || ''
        };
        setProfile(nextProfile);
        localStorage.setItem('cachedProfile', JSON.stringify(nextProfile));
        if (synced) localStorage.setItem('steamSynced', 'true');
        if (isSafeAvatarUrl(res.data.avatar)) setCustomAvatarUrl(res.data.avatar);
      }
    } catch (e) {} finally {
      setProfileLoaded(true);
    }
  };

  const gameItems = useMemo(() => items.filter(i => !i.mediaType || i.mediaType === 'game'), [items]);
  const movieItems = useMemo(() => items.filter(i => i.mediaType === 'movie' || i.mediaType === 'series' || i.mediaType === 'anime'), [items]);

  const availableGenres = useMemo(() => {
    const source = isCinemaView ? movieItems : gameItems;
    const set = new Set();
    source.forEach(item => (item.genres || []).forEach(g => { if (g) set.add(g); }));
    return Array.from(set).sort();
  }, [gameItems, movieItems, isCinemaView]);

  const applyAdvancedFilters = (list, statusFilter, isGames) => {
    let result = list.filter(item => {
      const isOwnedSteam = isGames && (Boolean(item.steamAppId) || Number(item.playtime) > 0);
      const effStatus = (item.status === 'wishlist' && isOwnedSteam) ? 'playing' : item.status;
      if (statusFilter === 'all') return effStatus !== 'wishlist';
      return effStatus === statusFilter;
    });

    if (localSearch.trim()) {
      const q = localSearch.trim().toLowerCase();
      result = result.filter(i => i.title.toLowerCase().includes(q));
    }
    if (!isGames && selectedMediaType !== 'all') {
      result = result.filter(i => i.mediaType === selectedMediaType);
    }
    if (selectedGenre !== 'all') {
      result = result.filter(i => (i.genres || []).includes(selectedGenre));
    }
    if (selectedYearRange !== 'all') {
      result = result.filter(i => {
        const y = Number(i.releaseYear);
        if (!y) return false;
        if (selectedYearRange === '2020s') return y >= 2020;
        if (selectedYearRange === '2010s') return y >= 2010 && y <= 2019;
        if (selectedYearRange === '2000s') return y >= 2000 && y <= 2009;
        if (selectedYearRange === 'classic') return y < 2000;
        return true;
      });
    }
    if (sortBy === 'hours') result = [...result].sort((a, b) => (Number(b.playtime) || 0) - (Number(a.playtime) || 0));
    else if (sortBy === 'rating') result = [...result].sort((a, b) => (Number(b.personalRating) || 0) - (Number(a.personalRating) || 0));
    else if (sortBy === 'metacritic') result = [...result].sort((a, b) => (Number(b.metacritic) || 0) - (Number(a.metacritic) || 0));
    else if (sortBy === 'year_new') result = [...result].sort((a, b) => (Number(b.releaseYear) || 0) - (Number(a.releaseYear) || 0));
    else if (sortBy === 'year_old') result = [...result].sort((a, b) => (Number(a.releaseYear) || 9999) - (Number(b.releaseYear) || 9999));
    else if (sortBy === 'title') result = [...result].sort((a, b) => a.title.localeCompare(b.title));

    return result;
  };

  const filteredItems = useMemo(() => applyAdvancedFilters(gameItems, filter, true), [gameItems, filter, localSearch, selectedGenre, selectedYearRange, sortBy]);
  const filteredMovieItems = useMemo(() => applyAdvancedFilters(movieItems, movieFilter, false), [movieItems, movieFilter, localSearch, selectedMediaType, selectedGenre, selectedYearRange, sortBy]);

  const activeFiltersCount = useMemo(() => {
    let c = 0;
    if (selectedGenre !== 'all') c++;
    if (selectedYearRange !== 'all') c++;
    if (selectedMediaType !== 'all') c++;
    if (sortBy !== 'default') c++;
    if (localSearch.trim() !== '') c++;
    return c;
  }, [selectedGenre, selectedYearRange, selectedMediaType, sortBy, localSearch]);

  const stats = useMemo(() => {
    const ownedGames = gameItems.filter(i => i.status !== 'wishlist');
    const wishlist = gameItems.filter(i => i.status === 'wishlist').length;
    const backlog = gameItems.filter(i => i.status === 'backlog').length;
    const playing = gameItems.filter(i => i.status === 'playing').length;
    const paused = gameItems.filter(i => i.status === 'paused').length;
    const completed = gameItems.filter(i => i.status === 'completed').length;
    const ownedTotal = backlog + playing + paused + completed;
    const activeOwned = backlog + playing + completed;
    const completionRate = activeOwned > 0 ? Math.round((completed / activeOwned) * 100) : 0;
    const totalHours = Math.round(ownedGames.reduce((acc, item) => acc + (Number(item.playtime) || 0), 0) * 10) / 10;
    const maxGameHours = ownedGames.reduce((max, item) => Math.max(max, Number(item.playtime) || 0), 0);
    const ratedItems = ownedGames.filter(i => i.personalRating);
    const perfectTenCount = ownedGames.filter(i => Number(i.personalRating) >= 9.5).length;
    const commentedItems = ownedGames.filter(i => i.comment && i.comment.trim().length > 0);
    const avgRating = ratedItems.length > 0 ? (ratedItems.reduce((acc, i) => acc + Number(i.personalRating), 0) / ratedItems.length).toFixed(1) : '—';

    const allOwnedItems = items.filter(i => i.status !== 'wishlist');
    const allOwnedCount = allOwnedItems.length;
    const allCompletedCount = allOwnedItems.filter(i => i.status === 'completed').length;
    const allRatedCount = allOwnedItems.filter(i => i.personalRating != null && Number(i.personalRating) > 0).length;
    const allCommentedCount = allOwnedItems.filter(i => i.comment && i.comment.trim().length > 0).length;
    const allLikesReceived = allOwnedItems.reduce((acc, i) => acc + (Array.isArray(i.likes) ? i.likes.length : 0), 0);
    const allHours = Math.round(allOwnedItems.reduce((acc, item) => acc + (Number(item.playtime) || 0), 0) * 10) / 10;
    const xp =
      (allOwnedCount * 40) +
      (allCompletedCount * 120) +
      (allRatedCount * 30) +
      (allCommentedCount * 25) +
      (allLikesReceived * 15) +
      Math.round(allHours * 5);
    const level = Math.floor(xp / 200) + 1;

    return {
      ownedTotal, wishlist, backlog, playing, paused, completed, completionRate,
      totalHours, maxGameHours, ratedCount: ratedItems.length, perfectTenCount,
      commentedCount: commentedItems.length, avgRating, xp, level,
      currentLevelXp: xp % 200, xpProgress: Math.round(((xp % 200) / 200) * 100)
    };
  }, [gameItems, items]);

  const movieStats = useMemo(() => {
    const ownedMovies = movieItems.filter(i => i.status !== 'wishlist');
    const wishlist = movieItems.filter(i => i.status === 'wishlist').length;
    const backlog = movieItems.filter(i => i.status === 'backlog').length;
    const playing = movieItems.filter(i => i.status === 'playing').length;
    const paused = movieItems.filter(i => i.status === 'paused').length;
    const completed = movieItems.filter(i => i.status === 'completed').length;
    const ownedTotal = backlog + playing + paused + completed;
    const activeOwned = backlog + playing + completed;
    const completionRate = activeOwned > 0 ? Math.round((completed / activeOwned) * 100) : 0;
    const totalHours = Math.round(ownedMovies.reduce((acc, item) => acc + (Number(item.playtime) || 0), 0) * 10) / 10;
    const ratedItems = ownedMovies.filter(i => i.personalRating);
    const perfectTenCount = ownedMovies.filter(i => Number(i.personalRating) >= 9.5).length;
    const commentedCount = ownedMovies.filter(i => i.comment && i.comment.trim().length > 0).length;

    const totalEpisodesWatched = ownedMovies.reduce((acc, item) => {
      if (item.mediaType !== 'series' && item.mediaType !== 'anime') return acc;
      const season = Math.max(1, Number(item.currentSeason) || 1);
      const ep = Math.max(0, Number(item.currentEpisode) || 0);
      const previousSeasonsEpisodes = (season - 1) * 10;
      const currentTotal = previousSeasonsEpisodes + ep;
      if (item.status === 'completed') {
        return acc + Math.max(Number(item.totalEpisodes) || 10, currentTotal);
      }
      return acc + currentTotal;
    }, 0);

    const animeCount = ownedMovies.filter(i => i.mediaType === 'anime').length;
    const avgRating = ratedItems.length > 0 ? (ratedItems.reduce((acc, i) => acc + Number(i.personalRating), 0) / ratedItems.length).toFixed(1) : '—';
    return {
      ownedTotal, wishlist, backlog, playing, paused, completed, completionRate,
      totalHours, ratedCount: ratedItems.length, perfectTenCount, commentedCount,
      totalEpisodesWatched, animeCount, avgRating
    };
  }, [movieItems]);

  const achievements = useMemo(() => buildGameAchievements(stats, profile.steamSynced), [stats, profile.steamSynced]);
  const movieAchievements = useMemo(() => buildMovieAchievements(movieStats), [movieStats]);

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const unlockedMovieCount = movieAchievements.filter(a => a.unlocked).length;
  const activeAccent = ACCENT_THEMES.find(tItem => tItem.id === profile.accentColor) || ACCENT_THEMES[0];
  const favoriteGame = items.find(i => i._id === profile.favoriteGameId);

  const openProfileWithTab = (preferredTab) => {
    setAchTab(preferredTab || (isCinemaView ? 'movies' : 'games'));
    setIsProfileOpen(true);
  };

  const tierGroups = useMemo(() => {
    const sourceList = isCinemaView ? movieItems : gameItems;
    const rated = sourceList.filter(i => i.personalRating && i.status !== 'wishlist');
    return [
      { tier: 'S', label: 'Шедеври (9–10)', color: 'from-amber-400 to-orange-500 text-black', games: rated.filter(i => i.personalRating >= 9) },
      { tier: 'A', label: 'Відмінні (8–8.5)', color: 'from-emerald-400 to-teal-500 text-black', games: rated.filter(i => i.personalRating >= 8 && i.personalRating < 9) },
      { tier: 'B', label: 'Хороші (7–7.5)', color: 'from-indigo-400 to-blue-500 text-white', games: rated.filter(i => i.personalRating >= 7 && i.personalRating < 8) },
      { tier: 'C', label: 'Середні (5–6.5)', color: 'from-purple-400 to-fuchsia-500 text-white', games: rated.filter(i => i.personalRating >= 5 && i.personalRating < 7) },
      { tier: 'D', label: 'Слабкі (1–4.5)', color: 'from-rose-500 to-red-600 text-white', games: rated.filter(i => i.personalRating < 5) },
    ];
  }, [gameItems, movieItems, isCinemaView]);

  const allPlaylists = useMemo(() => [...userPlaylists, ...DEFAULT_PLAYLISTS], [userPlaylists]);

  const filteredPlaylists = useMemo(
    () => allPlaylists.filter(p => (p.category || 'games') === communityTab),
    [allPlaylists, communityTab]
  );

  const filteredDiscussions = useMemo(
    () => discussions.filter(d => (d.category || 'movies') === communityTab),
    [discussions, communityTab]
  );

  const filteredFeedItems = useMemo(
    () => feedItems.filter(f => communityTab === 'movies' ? (f.mediaType && f.mediaType !== 'game') : (!f.mediaType || f.mediaType === 'game')),
    [feedItems, communityTab]
  );

  const renderAvatar = (sizeClass = 'w-7 h-7', iconClass = 'w-3.5 h-3.5') =>
    renderUserAvatar(profile.avatar, username, sizeClass, iconClass);

  const getSteamLinks = (game) => {
    if (game?.steamAppId) return { webUrl: `https://store.steampowered.com/app/${game.steamAppId}`, clientUrl: `steam://store/${game.steamAppId}` };
    return { webUrl: `https://store.steampowered.com/search/?term=${encodeURIComponent(game?.title || '')}`, clientUrl: null };
  };

  const handleToggleLike = async (reviewId) => {
    try {
      const res = await apiCall('post', `/api/items/${reviewId}/like`, undefined, `/api/community/feed/${reviewId}/like`);
      setFeedItems(prev => prev.map(f => f._id === reviewId ? res.data : f));
      setItems(prev => prev.map(i => i._id === reviewId ? res.data : i));
    } catch (e) {}
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!plTitle.trim() || plSelectedGames.length === 0) return toast.error('Вкажи назву та обери тайтли!');
    setIsSavingPlaylist(true);
    try {
      const payload = { title: plTitle.trim(), desc: plDesc.trim(), theme: plTheme, category: plCategory, games: plSelectedGames };
      const res = await apiCall('post', '/api/playlists', payload, '/api/community/playlists');
      setUserPlaylists(prev => [res.data, ...prev]);
      toast.success('Плейлист опубліковано у Спільноті!', { icon: '🔥' });
      setIsPlaylistModalOpen(false);
      setPlTitle(''); setPlDesc(''); setPlSelectedGames([]);
    } catch (e) {
      toast.error('Не вдалося створити плейлист');
    } finally {
      setIsSavingPlaylist(false);
    }
  };

  const handleCreateDiscussion = async (e) => {
    e.preventDefault();
    if (!newTopicTitle.trim() || !newTopicBody.trim()) return;
    try {
      const payload = { title: newTopicTitle, body: newTopicBody, tag: newTopicTag, category: communityTab };
      const res = await apiCall('post', '/api/discussions', payload, '/api/community/discussions');
      setDiscussions(prev => [res.data, ...prev]);
      setNewTopicTitle(''); setNewTopicBody('');
      toast.success('Тему опубліковано в обговореннях!', { icon: '💬' });
    } catch (e) {
      toast.error('Помилка публікації');
    }
  };

  const handleReplyDiscussion = async (discId) => {
    const text = replyTexts[discId];
    if (!text || !text.trim()) return;
    try {
      const res = await apiCall('post', `/api/discussions/${discId}/reply`, { text }, `/api/community/discussions/${discId}/reply`);
      setDiscussions(prev => prev.map(d => d._id === discId ? res.data : d));
      setReplyTexts(prev => ({ ...prev, [discId]: '' }));
    } catch (e) {}
  };

  const handleLikeDiscussion = async (discId) => {
    try {
      const res = await apiCall('post', `/api/discussions/${discId}/like`, undefined, `/api/community/discussions/${discId}/like`);
      setDiscussions(prev => prev.map(d => d._id === discId ? res.data : d));
    } catch (e) {}
  };

  const handleLikePlaylist = async (playlistId) => {
    try {
      const res = await apiCall('post', `/api/playlists/${playlistId}/like`, undefined, `/api/community/playlists/${playlistId}/like`);
      setUserPlaylists(prev => prev.map(p => p._id === playlistId ? res.data : p));
    } catch (e) {}
  };

  const handleDeletePlaylist = async (playlistId) => {
    try {
      await apiCall('delete', `/api/playlists/${playlistId}`, undefined, `/api/community/playlists/${playlistId}`);
      setUserPlaylists(prev => prev.filter(p => p._id !== playlistId));
      toast.success('Плейлист видалено');
    } catch (e) {}
  };

  const toggleSelectGameForPlaylist = (game) => {
    const exists = plSelectedGames.some(g => g.title === game.title);
    if (exists) setPlSelectedGames(prev => prev.filter(g => g.title !== game.title));
    else {
      if (plSelectedGames.length >= 8) return toast.error('Максимум 8 тайтлів');
      setPlSelectedGames(prev => [
        ...prev,
        {
          title: game.title,
          mediaType: game.mediaType || 'game',
          imageUrl: game.imageUrl,
          releaseYear: game.releaseYear || 2024,
          metacritic: game.metacritic || 85,
          genres: game.genres || []
        }
      ]);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSavingProfile(true);
    const trimmedCustom = customAvatarUrl.trim();
    if (trimmedCustom && !isSafeAvatarUrl(trimmedCustom)) {
      setIsSavingProfile(false);
      return toast.error('Дозволені лише безпечні HTTPS-посилання (Steam, Gravatar, Imgur, GitHub)');
    }
    const finalAvatar = trimmedCustom ? trimmedCustom : profile.avatar;
    try {
      const payload = { ...profile, avatar: finalAvatar };
      const res = await apiCall('patch', '/api/users/me', payload, '/api/items/profile', 'put');
      const nextProfile = {
        ...profile,
        _id: res.data._id || profile._id,
        avatar: res.data.avatar,
        customTitle: res.data.customTitle,
        accentColor: res.data.accentColor,
        favoriteGameId: res.data.favoriteGameId || '',
        steamSynced: Boolean(res.data.steamSynced || profile.steamSynced)
      };
      setProfile(nextProfile);
      localStorage.setItem('cachedProfile', JSON.stringify(nextProfile));
      toast.success('Профіль оновлено!');
      setIsProfileOpen(false);
      if (activeView === 'community') fetchLeaderboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося оновити профіль');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAddGame = async (itemData, requestedStatus) => {
    const mediaType = itemData.mediaType || (isCinemaView ? 'movie' : 'game');
    const existing = items.find(
      item => item.title.toLowerCase() === itemData.title.toLowerCase() && (item.mediaType || 'game') === mediaType
    );
    if (existing) {
      if (existing.status === 'wishlist' && requestedStatus === 'backlog') {
        handleUpdateStatus(null, existing._id, 'backlog', existing.title);
        return;
      }
      return toast.error(`"${itemData.title}" вже є у твоєму списку!`, { icon: '⚠️' });
    }
    const activeFilter = isCinemaView ? movieFilter : filter;
    const targetStatus = requestedStatus || (activeFilter === 'wishlist' ? 'wishlist' : 'backlog');
    const autoPlaytime = (mediaType === 'movie' && targetStatus === 'completed')
      ? Math.round(((itemData.runtimeMinutes || 130) / 60) * 10) / 10
      : 0;

    const statusLabels = {
      wishlist: mediaType === 'game' ? 'додано у вішліст ❤️' : 'додано у список бажаного ❤️',
      backlog: mediaType === 'game' ? 'додано в беклог 📋' : 'додано в плани на перегляд 📋',
      playing: mediaType === 'game' ? 'додано в «Граю зараз» 🔥' : 'додано в «Дивлюсь зараз» 🍿',
      paused: 'поставлено на паузу ⏸️',
      completed: mediaType === 'game' ? 'додано в пройдене 🏆' : 'додано в переглянуте 🏆'
    };

    try {
      const payload = {
        title: itemData.title,
        mediaType,
        imageUrl: itemData.imageUrl,
        releaseYear: itemData.releaseYear,
        metacritic: itemData.metacritic,
        genres: itemData.genres,
        runtimeMinutes: itemData.runtimeMinutes || (mediaType === 'movie' ? 125 : 45),
        playtime: autoPlaytime,
        currentSeason: 1,
        currentEpisode: 0,
        totalEpisodes: itemData.totalEpisodes || null,
        status: targetStatus
      };
      const res = await apiCall('post', '/api/items', payload);
      setItems(prev => [res.data, ...prev]);
      toast.success(`"${itemData.title}" ${statusLabels[targetStatus] || 'додано!'}`, { icon: mediaType === 'game' ? '🎮' : '🍿' });
      if (activeView === 'community') {
        fetchFeed(); fetchTrending(); fetchLeaderboard();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Не вдалося додати');
    }
  };

  const handleBulkImportTopMovies = async () => {
    const toAdd = top100Movies
      .filter(m => !movieItems.some(existing => existing.title.toLowerCase() === m.title.toLowerCase()))
      .slice(0, 10);
    if (toAdd.length === 0) return toast.error('Ці фільми вже у твоїй колекції!');
    toast.loading(`Додаємо ${toAdd.length} культових фільмів...`, { id: 'bulk' });
    try {
      const results = await Promise.allSettled(
        toAdd.map(m =>
          apiCall('post', '/api/items', {
            title: m.title,
            mediaType: 'movie',
            imageUrl: m.imageUrl,
            releaseYear: m.releaseYear,
            metacritic: m.metacritic,
            genres: m.genres,
            runtimeMinutes: m.runtimeMinutes || 130,
            status: 'backlog'
          })
        )
      );
      const created = results
        .filter(r => r.status === 'fulfilled' && r.value?.data)
        .map(r => r.value.data);

      if (created.length > 0) {
        setItems(prev => [...created, ...prev]);
        toast.success(`Додано ${created.length} з ${toAdd.length} хітів у Заплановане!`, { id: 'bulk', icon: '🎬' });
      } else {
        toast.error('Не вдалося імпортувати фільми', { id: 'bulk' });
      }
    } catch (e) {
      toast.error('Помилка імпорту', { id: 'bulk' });
    }
  };

  const handleUpdateStatus = async (e, id, newStatus, itemTitle) => {
    if (e) e.stopPropagation();
    const targetItem = items.find(i => i._id === id);
    const isMedia = targetItem?.mediaType && targetItem.mediaType !== 'game';
    const payload = { status: newStatus };
    let autoHoursAdded = 0;
    if (targetItem && targetItem.mediaType === 'movie' && newStatus === 'completed' && (!targetItem.playtime || targetItem.playtime === 0)) {
      autoHoursAdded = Math.round(((targetItem.runtimeMinutes || 125) / 60) * 10) / 10;
      payload.playtime = autoHoursAdded;
    }

    const statusUpdateLabels = {
      backlog: isMedia ? 'перенесено в «У планах» 📋' : 'перенесено в «Беклог» 📋',
      playing: isMedia ? 'перенесено в «Дивлюсь зараз» 🍿' : 'перенесено в «Граю зараз» 🔥',
      paused: 'поставлено на паузу ⏸️',
      completed: isMedia ? 'відмічено як переглянуте 🏆' : 'відмічено як пройдене 🏆',
      wishlist: 'перенесено у бажане ❤️'
    };

    try {
      const res = await apiCall('put', `/api/items/${id}`, payload, `/api/items/${id}`, 'patch');
      setItems(prev => prev.map(item => item._id === id ? res.data : item));
      if (autoHoursAdded > 0) toast.success(`"${itemTitle}" переглянуто! +${autoHoursAdded} год 🏆`, { icon: '🍿' });
      else toast.success(`"${itemTitle}" ${statusUpdateLabels[newStatus] || 'оновлено'}`, { icon: isMedia ? '🎬' : '🎮' });
      if (activeView === 'community') {
        fetchTrending(); fetchLeaderboard();
      }
    } catch (e) {}
  };

  const handleIncrementEpisode = async (e, item) => {
    if (e) e.stopPropagation();
    const nextEp = (item.currentEpisode || 0) + 1;
    const epMins = item.runtimeMinutes || (item.mediaType === 'anime' ? 24 : 45);
    const addedHours = Math.round((epMins / 60) * 10) / 10;
    const newPlaytime = Math.round(((Number(item.playtime) || 0) + addedHours) * 10) / 10;
    let newStatus = (item.status === 'backlog' || item.status === 'wishlist' || item.status === 'paused') ? 'playing' : item.status;
    if (item.totalEpisodes && nextEp >= item.totalEpisodes) newStatus = 'completed';
    try {
      const payload = { currentEpisode: nextEp, playtime: newPlaytime, status: newStatus };
      const res = await apiCall('put', `/api/items/${item._id}`, payload, `/api/items/${item._id}`, 'patch');
      setItems(prev => prev.map(i => i._id === item._id ? res.data : i));
      toast.success(`"${item.title}": Серія ${nextEp} (+${addedHours} год)`, { icon: '📺' });
    } catch (e) {}
  };

  const handleDeleteGame = async (e, id, gameTitle) => {
    e.stopPropagation();
    try {
      await apiCall('delete', `/api/items/${id}`);
      setItems(prev => prev.filter(item => item._id !== id));
      if (selectedGame?._id === id) setSelectedGame(null);
      toast.success(`"${gameTitle}" видалено з колекції`, { icon: '🗑️' });
    } catch (e) {}
  };

  const openGameDetails = (item) => {
    const isOwnedSteam = (!item.mediaType || item.mediaType === 'game') && (Boolean(item.steamAppId) || Number(item.playtime) > 0);
    if (item.status === 'wishlist' && !isOwnedSteam) {
      const isMedia = item.mediaType && item.mediaType !== 'game';
      toast.error(
        isMedia
          ? `Спочатку перенеси "${item.title}" зі списку бажаного в «План» або «Дивлюсь», щоб виставити оцінку!`
          : `Спочатку перенеси "${item.title}" з вішліста в «Беклог» або «Граю», щоб виставити оцінку!`,
        { icon: '🔒' }
      );
      return;
    }
    setSelectedGame(item);
    setRatingInput(item.personalRating || null);
    setPlaytimeInput(item.playtime || 0);
    setSessionAddInput('');
    setCommentInput(item.comment || '');
    setSeasonInput(item.currentSeason || 1);
    setEpisodeInput(item.currentEpisode || 0);
    setTotalEpisodesInput(item.totalEpisodes || '');
  };

  const handleAddSessionHours = (hoursToAdd) => {
    const val = Number(hoursToAdd);
    if (!val || val <= 0) return;
    const updated = Math.round(((Number(playtimeInput) || 0) + val) * 10) / 10;
    setPlaytimeInput(updated);
    setSessionAddInput('');
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    if (!selectedGame) return;
    setIsSavingDetails(true);
    const finalPlaytime = Math.min(
      100000,
      Math.round(((Number(playtimeInput) || 0) + (Number(sessionAddInput) > 0 ? Number(sessionAddInput) : 0)) * 10) / 10
    );
    try {
      const payload = {
        personalRating: ratingInput ? Number(ratingInput) : null,
        playtime: finalPlaytime,
        comment: commentInput,
        currentSeason: Number(seasonInput) || 1,
        currentEpisode: Number(episodeInput) || 0,
        totalEpisodes: totalEpisodesInput ? Number(totalEpisodesInput) : null
      };
      const res = await apiCall('put', `/api/items/${selectedGame._id}`, payload, `/api/items/${selectedGame._id}`, 'patch');
      setItems(prev => prev.map(item => item._id === selectedGame._id ? res.data : item));
      toast.success('Зміни збережено!');
      setSelectedGame(null);
      if (activeView === 'community') {
        fetchFeed(); fetchTrending(); fetchLeaderboard();
      }
    } catch (e) {} finally {
      setIsSavingDetails(false);
    }
  };

  const startLiveSession = (e, game) => {
    if (e) e.stopPropagation();
    setActiveSession({ gameId: game._id, title: game.title, startTime: Date.now() });
    toast.success(`Таймер для "${game.title}" запущено!`, { icon: '▶️' });
  };

  const stopLiveSession = async (elapsedSec = 0) => {
    if (!activeSession) return;
    const targetGame = items.find(i => i._id === activeSession.gameId);
    if (!targetGame) { setActiveSession(null); return; }
    const addedHours = elapsedSec >= 10 ? Math.max(0.1, Math.round((elapsedSec / 3600) * 10) / 10) : 0;
    const newTotal = Math.min(100000, Math.round(((Number(targetGame.playtime) || 0) + addedHours) * 10) / 10);
    try {
      const payload = { playtime: newTotal, status: 'playing' };
      const res = await apiCall('put', `/api/items/${targetGame._id}`, payload, `/api/items/${targetGame._id}`, 'patch');
      setItems(prev => prev.map(item => item._id === targetGame._id ? res.data : item));
      if (addedHours > 0) toast.success(`Сесію завершено! +${addedHours} год`, { icon: '⏱️' });
      else toast.success('Сесію зупинено');
      setActiveSession(null);
    } catch (e) {
      toast.error('Не вдалося зберегти час сесії');
    }
  };

  const handleSteamSync = async (e) => {
    e.preventDefault();
    if (!steamInput.trim()) return;
    setIsSyncingSteam(true);
    localStorage.setItem('steamProfile', steamInput.trim());
    try {
      const token = getCleanToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await axios.post('/api/steam/sync', { steamInput: steamInput.trim() }, { headers });

      if (Array.isArray(res.data?.items)) {
        setItems(res.data.items);
      } else {
        const r = await axios.get('/api/items', { headers });
        setItems(Array.isArray(r.data) ? r.data : (r.data?.items || []));
      }

      localStorage.setItem('steamSynced', 'true');
      setProfile(prev => {
        const updated = { ...prev, steamSynced: true };
        localStorage.setItem('cachedProfile', JSON.stringify(updated));
        return updated;
      });

      toast.success(`Steam синхронізовано! Додано: ${res.data?.importedCount || 0}`, { icon: '🎮' });
      setIsSteamModalOpen(false);
    } catch (error) {
      const status = error.response?.status;
      const msg = error.response?.data?.message || error.message;
      toast.error(`Помилка синхронізації${status ? ` (${status})` : ''}: ${msg}`);
    } finally {
      setIsSyncingSteam(false);
    }
  };

  const handleSteamUnlink = async () => {
    try {
      const token = getCleanToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      await axios.post('/api/steam/unlink', {}, { headers });

      localStorage.removeItem('steamSynced');
      localStorage.removeItem('steamProfile');
      setProfile(prev => {
        const updated = { ...prev, steamSynced: false, steamId: '' };
        localStorage.setItem('cachedProfile', JSON.stringify(updated));
        return updated;
      });
      setSteamInput('');
      toast.success('Steam акаунт успішно відʼєднано');
    } catch (error) {
      const status = error.response?.status;
      const msg = error.response?.data?.message || error.message;
      toast.error(`Помилка від'єднання${status ? ` (${status})` : ''}: ${msg}`);
    }
  };

  const startRoulette = () => {
    const pool = isCinemaView ? movieItems.filter(i => i.status === 'backlog') : gameItems.filter(i => i.status === 'backlog');
    if (pool.length === 0) return toast.error('Список запланованого порожній!', { icon: '🎲' });
    setIsRouletteOpen(true);
    setIsSpinning(true);
    let counter = 0;
    const interval = setInterval(() => {
      setRouletteGame(pool[Math.floor(Math.random() * pool.length)]);
      if (++counter >= 15) {
        clearInterval(interval);
        setIsSpinning(false);
      }
    }, 85);
  };

  const handleSupportProject = () => {
    const jarUrl = 'https://send.monobank.ua/jar/6DBycstjdj';
    window.open(jarUrl, '_blank', 'noopener,noreferrer');
  };

  const resetAllFilters = () => {
    setSelectedGenre('all');
    setSelectedYearRange('all');
    setSelectedMediaType('all');
    setSortBy('default');
    setLocalSearch('');
  };

  const filterTabs = [
    { id: 'all', label: t('tab_all'), count: stats.ownedTotal },
    { id: 'backlog', label: t('tab_backlog'), count: stats.backlog },
    { id: 'playing', label: t('tab_playing'), count: stats.playing },
    { id: 'paused', label: t('tab_paused'), count: stats.paused },
    { id: 'completed', label: t('tab_completed'), count: stats.completed },
    { id: 'wishlist', label: t('tab_wishlist'), count: stats.wishlist },
  ];

  const movieFilterTabs = [
    { id: 'all', label: t('tab_m_all'), count: movieStats.ownedTotal },
    { id: 'backlog', label: t('tab_m_backlog'), count: movieStats.backlog },
    { id: 'playing', label: t('tab_m_playing'), count: movieStats.playing },
    { id: 'paused', label: t('tab_paused'), count: movieStats.paused },
    { id: 'completed', label: t('tab_m_completed'), count: movieStats.completed },
    { id: 'wishlist', label: t('tab_wishlist'), count: movieStats.wishlist },
  ];

  const sliderStyle = getRatingColorStyles(ratingInput);

  const libraryForPlaylistPicker = useMemo(() => {
    const source = plCategory === 'movies' ? movieItems : gameItems;
    const q = plSearchQuery.trim().toLowerCase();
    return source.filter(i => !q || i.title.toLowerCase().includes(q)).slice(0, 30);
  }, [gameItems, movieItems, plCategory, plSearchQuery]);

  const activeAchievementsList = achTab === 'movies' ? movieAchievements : achievements;

  return (
    <div className="min-h-screen bg-[#050508] text-white selection:bg-indigo-500/30 relative overflow-x-hidden font-sans flex flex-col">
      <style>{`
        :root { color-scheme: dark; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
        ::-webkit-scrollbar-track { background: rgba(9, 9, 13, 0.75); border-radius: 9999px; }
        ::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, rgba(99, 102, 241, 0.45), rgba(139, 92, 246, 0.45));
          border-radius: 9999px;
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        ::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, rgba(129, 140, 248, 0.85), rgba(167, 139, 250, 0.85));
        }
        @keyframes floatOrbLeft {
          0% { transform: translate3d(0px, 0px, 0) scale(1); }
          50% { transform: translate3d(220px, 55px, 0) scale(1.12); }
          100% { transform: translate3d(-70px, 25px, 0) scale(0.94); }
        }
        @keyframes floatOrbRight {
          0% { transform: translate3d(0px, 0px, 0) scale(1); }
          50% { transform: translate3d(-220px, 45px, 0) scale(1.1); }
          100% { transform: translate3d(70px, -25px, 0) scale(0.95); }
        }
        .animate-orb-left { animation: floatOrbLeft 14s ease-in-out infinite alternate; will-change: transform; }
        .animate-orb-right { animation: floatOrbRight 16s ease-in-out infinite alternate; will-change: transform; }
      `}</style>

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden transition-colors duration-700">
        <div
          className="animate-orb-left absolute -top-32 -left-20 w-[650px] h-[500px] rounded-full transition-colors duration-700"
          style={{
            background: isCinemaView
              ? 'radial-gradient(circle, rgba(225, 29, 72, 0.30) 0%, rgba(159, 18, 57, 0.15) 45%, transparent 72%)'
              : 'radial-gradient(circle, rgba(99, 102, 241, 0.30) 0%, rgba(139, 92, 246, 0.15) 45%, transparent 72%)',
            filter: 'blur(45px)'
          }}
        />
        <div
          className="animate-orb-right absolute -top-24 -right-20 w-[620px] h-[480px] rounded-full transition-colors duration-700"
          style={{
            background: isCinemaView
              ? 'radial-gradient(circle, rgba(245, 158, 11, 0.25) 0%, rgba(217, 119, 6, 0.12) 45%, transparent 72%)'
              : 'radial-gradient(circle, rgba(16, 185, 129, 0.25) 0%, rgba(6, 182, 212, 0.12) 45%, transparent 72%)',
            filter: 'blur(50px)'
          }}
        />
      </div>

      <AnimatePresence>
        {activeSession && <LiveSessionTimer activeSession={activeSession} onStop={stopLiveSession} />}
      </AnimatePresence>

      <SteamPromoBanner
        showSteamPromo={showSteamPromo}
        steamSynced={profile.steamSynced}
        onClose={() => setShowSteamPromo(false)}
        onOpenSteam={() => { setShowSteamPromo(false); setIsSteamModalOpen(true); }}
      />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-9 relative z-10 flex-1">
        <HomeNavbar
          activeView={activeView}
          setActiveView={setActiveView}
          setCommunityTab={setCommunityTab}
          isCinemaView={isCinemaView}
          activeFiltersCount={activeFiltersCount}
          setIsFilterModalOpen={setIsFilterModalOpen}
          setIsAiOpen={setIsAiOpen}
          setIsTierListOpen={setIsTierListOpen}
          setIsSteamModalOpen={setIsSteamModalOpen}
          profile={profile}
          activeAccent={activeAccent}
          openProfileWithTab={openProfileWithTab}
          username={username}
          stats={stats}
          onLogout={handleLogout}
        />

        {activeView === 'movies' ? (
          <CinemaView
            fetchTop100Movies={fetchTop100Movies}
            setCommunityTab={setCommunityTab}
            setActiveView={setActiveView}
            handleAddGame={handleAddGame}
            movieStats={movieStats}
            openProfileWithTab={openProfileWithTab}
            unlockedMovieCount={unlockedMovieCount}
            movieAchievements={movieAchievements}
            startRoulette={startRoulette}
            movieFilterTabs={movieFilterTabs}
            movieFilter={movieFilter}
            setMovieFilter={setMovieFilter}
            filteredMovieItems={filteredMovieItems}
            openGameDetails={openGameDetails}
            handleDeleteGame={handleDeleteGame}
            handleIncrementEpisode={handleIncrementEpisode}
            handleUpdateStatus={handleUpdateStatus}
          />
        ) : activeView === 'library' ? (
          <LibraryView
            handleAddGame={handleAddGame}
            stats={stats}
            openProfileWithTab={openProfileWithTab}
            unlockedCount={unlockedCount}
            achievements={achievements}
            startRoulette={startRoulette}
            filterTabs={filterTabs}
            filter={filter}
            setFilter={setFilter}
            filteredItems={filteredItems}
            getSteamLinks={getSteamLinks}
            openGameDetails={openGameDetails}
            handleDeleteGame={handleDeleteGame}
            startLiveSession={startLiveSession}
            handleUpdateStatus={handleUpdateStatus}
          />
        ) : (
          <CommunityView
            communityTab={communityTab}
            setCommunityTab={setCommunityTab}
            handleAddGame={handleAddGame}
            communityHits={communityHits}
            cinemaHits={cinemaHits}
            fetchTop100Movies={fetchTop100Movies}
            newReleases={newReleases}
            filteredPlaylists={filteredPlaylists}
            setPlCategory={setPlCategory}
            setIsPlaylistModalOpen={setIsPlaylistModalOpen}
            profile={profile}
            handleLikePlaylist={handleLikePlaylist}
            handleDeletePlaylist={handleDeletePlaylist}
            handleCreateDiscussion={handleCreateDiscussion}
            newTopicTag={newTopicTag}
            setNewTopicTag={setNewTopicTag}
            newTopicTitle={newTopicTitle}
            setNewTopicTitle={setNewTopicTitle}
            newTopicBody={newTopicBody}
            setNewTopicBody={setNewTopicBody}
            filteredDiscussions={filteredDiscussions}
            handleLikeDiscussion={handleLikeDiscussion}
            replyTexts={replyTexts}
            setReplyTexts={setReplyTexts}
            handleReplyDiscussion={handleReplyDiscussion}
            filteredFeedItems={filteredFeedItems}
            handleToggleLike={handleToggleLike}
            isLoadingLeaderboard={isLoadingLeaderboard}
            leaderboard={leaderboard}
          />
        )}
      </div>

      {/* ФУТЕР */}
      <footer className="mt-20 border-t border-white/[0.07] bg-[#07070b] relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <div className="text-center md:text-left">
              © {new Date().getFullYear()} Backlogger • Ігор: {stats.ownedTotal} ({stats.totalHours} {t('hours_short')}) • Кіно: {movieStats.ownedTotal} ({movieStats.totalHours} {t('hours_short')})
            </div>

            <div className="flex items-center gap-4 flex-wrap justify-center">
              <button
                type="button"
                onClick={handleSupportProject}
                className="group flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.03] hover:bg-pink-500/10 border border-white/10 hover:border-pink-500/30 text-gray-400 hover:text-pink-300 transition-all active:scale-95"
              >
                <Heart className="w-3.5 h-3.5 group-hover:fill-pink-400 transition-colors" />
                <span className="font-bold">{t('btn_support')}</span>
              </button>

              <div className="hidden md:block w-1 h-1 rounded-full bg-white/20" />

              <div className="flex items-center gap-2 text-gray-400 font-medium">
                <span>{t('footer_created')}</span><span>🇺🇦</span>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <button
        onClick={() => setIsAiOpen(true)}
        className={`fixed bottom-6 right-6 z-40 p-4 rounded-full bg-[#121218] text-white shadow-2xl border border-white/15 hover:scale-105 transition-all flex items-center gap-2 ${
          isCinemaView ? 'hover:bg-rose-600' : 'hover:bg-indigo-600'
        }`}
      >
        <Bot className={`w-5 h-5 ${isCinemaView ? 'text-rose-400' : 'text-indigo-400'}`} />
        <span className="hidden sm:inline text-xs font-bold pr-1">
          {isCinemaView ? t('nav_ai_cinema_guide') : t('nav_ai_guide')}
        </span>
      </button>

      <HomeModals
        isFilterModalOpen={isFilterModalOpen}
        setIsFilterModalOpen={setIsFilterModalOpen}
        isCinemaView={isCinemaView}
        localSearch={localSearch}
        setLocalSearch={setLocalSearch}
        selectedMediaType={selectedMediaType}
        setSelectedMediaType={setSelectedMediaType}
        sortBy={sortBy}
        setSortBy={setSortBy}
        selectedYearRange={selectedYearRange}
        setSelectedYearRange={setSelectedYearRange}
        selectedGenre={selectedGenre}
        setSelectedGenre={setSelectedGenre}
        availableGenres={availableGenres}
        resetAllFilters={resetAllFilters}
        filteredMovieItems={filteredMovieItems}
        filteredItems={filteredItems}
        isProfileOpen={isProfileOpen}
        setIsProfileOpen={setIsProfileOpen}
        activeAccent={activeAccent}
        favoriteGame={favoriteGame}
        renderAvatar={renderAvatar}
        username={username}
        stats={stats}
        profile={profile}
        setProfile={setProfile}
        achTab={achTab}
        setAchTab={setAchTab}
        unlockedCount={unlockedCount}
        achievements={achievements}
        unlockedMovieCount={unlockedMovieCount}
        movieAchievements={movieAchievements}
        activeAchievementsList={activeAchievementsList}
        handleSaveProfile={handleSaveProfile}
        customAvatarUrl={customAvatarUrl}
        setCustomAvatarUrl={setCustomAvatarUrl}
        items={items}
        isSavingProfile={isSavingProfile}
        isTop100Open={isTop100Open}
        setIsTop100Open={setIsTop100Open}
        handleBulkImportTopMovies={handleBulkImportTopMovies}
        top100Search={top100Search}
        setTop100Search={setTop100Search}
        isLoadingTop100={isLoadingTop100}
        top100Movies={top100Movies}
        movieItems={movieItems}
        handleAddGame={handleAddGame}
        isAiOpen={isAiOpen}
        setIsAiOpen={setIsAiOpen}
        isPlaylistModalOpen={isPlaylistModalOpen}
        setIsPlaylistModalOpen={setIsPlaylistModalOpen}
        handleCreatePlaylist={handleCreatePlaylist}
        plTitle={plTitle}
        setPlTitle={setPlTitle}
        plDesc={plDesc}
        setPlDesc={setPlDesc}
        plTheme={plTheme}
        setPlTheme={setPlTheme}
        plSearchQuery={plSearchQuery}
        setPlSearchQuery={setPlSearchQuery}
        libraryForPlaylistPicker={libraryForPlaylistPicker}
        plSelectedGames={plSelectedGames}
        toggleSelectGameForPlaylist={toggleSelectGameForPlaylist}
        isSavingPlaylist={isSavingPlaylist}
        isTierListOpen={isTierListOpen}
        setIsTierListOpen={setIsTierListOpen}
        tierGroups={tierGroups}
        selectedGame={selectedGame}
        setSelectedGame={setSelectedGame}
        handleSaveDetails={handleSaveDetails}
        sliderStyle={sliderStyle}
        ratingInput={ratingInput}
        setRatingInput={setRatingInput}
        seasonInput={seasonInput}
        setSeasonInput={setSeasonInput}
        episodeInput={episodeInput}
        setEpisodeInput={setEpisodeInput}
        totalEpisodesInput={totalEpisodesInput}
        setTotalEpisodesInput={setTotalEpisodesInput}
        playtimeInput={playtimeInput}
        setPlaytimeInput={setPlaytimeInput}
        handleAddSessionHours={handleAddSessionHours}
        commentInput={commentInput}
        setCommentInput={setCommentInput}
        isSavingDetails={isSavingDetails}
        isSteamModalOpen={isSteamModalOpen}
        setIsSteamModalOpen={setIsSteamModalOpen}
        handleSteamUnlink={handleSteamUnlink}
        handleSteamSync={handleSteamSync}
        steamInput={steamInput}
        setSteamInput={setSteamInput}
        isSyncingSteam={isSyncingSteam}
        isRouletteOpen={isRouletteOpen}
        setIsRouletteOpen={setIsRouletteOpen}
        rouletteGame={rouletteGame}
        isSpinning={isSpinning}
        startRoulette={startRoulette}
        handleUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
}