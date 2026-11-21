// frontend/src/utils/collectionUtils.js
import toast from 'react-hot-toast';
import useItemsStore from '../store/useItemsStore.js';

export const isGameItem = (item) => !item?.mediaType || item.mediaType === 'game';

export const isMediaItem = (item) =>
  item?.mediaType === 'movie' || item?.mediaType === 'series' || item?.mediaType === 'anime';

export const isOwnedSteamGame = (item) =>
  isGameItem(item) && (Boolean(item?.steamAppId) || Number(item?.playtime) > 0);

export const getEffectiveStatus = (item) => {
  if (item?.status === 'wishlist' && isOwnedSteamGame(item)) {
    return 'playing';
  }
  return item?.status || 'backlog';
};

export function getSteamLinks(game) {
  if (game?.steamAppId) {
    return {
      webUrl: `https://store.steampowered.com/app/${game.steamAppId}`,
      clientUrl: `steam://store/${game.steamAppId}`,
    };
  }
  return {
    webUrl: `https://store.steampowered.com/search/?term=${encodeURIComponent(game?.title || '')}`,
    clientUrl: null,
  };
}

export function filterCollectionItems(
  list,
  { statusFilter = 'all', search = '', mediaType = 'all', genre = 'all', year = 'all', sortBy = 'default', isGames = true }
) {
  let result = list.filter((item) => {
    const effStatus = isGames ? getEffectiveStatus(item) : item.status;
    if (statusFilter === 'all') return effStatus !== 'wishlist';
    return effStatus === statusFilter;
  });

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter((i) => i.title.toLowerCase().includes(q));
  }

  if (!isGames && mediaType !== 'all') {
    result = result.filter((i) => i.mediaType === mediaType);
  }

  if (genre !== 'all') {
    result = result.filter((i) => (i.genres || []).includes(genre));
  }

  if (year !== 'all') {
    result = result.filter((i) => {
      const y = Number(i.releaseYear);
      if (!y) return false;
      if (year === '2020s') return y >= 2020;
      if (year === '2010s') return y >= 2010 && y <= 2019;
      if (year === '2000s') return y >= 2000 && y <= 2009;
      if (year === 'classic') return y < 2000;
      return true;
    });
  }

  if (sortBy === 'hours') {
    result = [...result].sort((a, b) => (Number(b.playtime) || 0) - (Number(a.playtime) || 0));
  } else if (sortBy === 'rating') {
    result = [...result].sort((a, b) => (Number(b.personalRating) || 0) - (Number(a.personalRating) || 0));
  } else if (sortBy === 'metacritic') {
    result = [...result].sort((a, b) => (Number(b.metacritic) || 0) - (Number(a.metacritic) || 0));
  } else if (sortBy === 'year_new') {
    result = [...result].sort((a, b) => (Number(b.releaseYear) || 0) - (Number(a.releaseYear) || 0));
  } else if (sortBy === 'year_old') {
    result = [...result].sort((a, b) => (Number(a.releaseYear) || 9999) - (Number(b.releaseYear) || 9999));
  } else if (sortBy === 'title') {
    result = [...result].sort((a, b) => a.title.localeCompare(b.title));
  }

  return result;
}

export function computeGameStats(gameItems, allItems) {
  const ownedGames = gameItems.filter((i) => getEffectiveStatus(i) !== 'wishlist');
  const wishlist = gameItems.filter((i) => getEffectiveStatus(i) === 'wishlist').length;
  const backlog = gameItems.filter((i) => getEffectiveStatus(i) === 'backlog').length;
  const playing = gameItems.filter((i) => getEffectiveStatus(i) === 'playing').length;
  const paused = gameItems.filter((i) => getEffectiveStatus(i) === 'paused').length;
  const completed = gameItems.filter((i) => getEffectiveStatus(i) === 'completed').length;
  const dropped = gameItems.filter((i) => getEffectiveStatus(i) === 'dropped').length;
  const ownedTotal = backlog + playing + paused + completed + dropped;
  const activeOwned = backlog + playing + completed;
  const completionRate = activeOwned > 0 ? Math.round((completed / activeOwned) * 100) : 0;

  const totalHours = Math.round(ownedGames.reduce((acc, item) => acc + (Number(item.playtime) || 0), 0) * 10) / 10;
  const maxGameHours = ownedGames.reduce((max, item) => Math.max(max, Number(item.playtime) || 0), 0);
  const ratedItems = ownedGames.filter((i) => i.personalRating);
  const perfectTenCount = ownedGames.filter((i) => Number(i.personalRating) >= 9.5).length;
  const commentedItems = ownedGames.filter((i) => i.comment && i.comment.trim().length > 0);
  const avgRating =
    ratedItems.length > 0
      ? (ratedItems.reduce((acc, i) => acc + Number(i.personalRating), 0) / ratedItems.length).toFixed(1)
      : '—';

  const allOwnedItems = allItems.filter((i) => i.status !== 'wishlist');
  const allCompletedCount = allOwnedItems.filter((i) => i.status === 'completed').length;
  const allRatedCount = allOwnedItems.filter((i) => i.personalRating != null && Number(i.personalRating) > 0).length;
  const allCommentedCount = allOwnedItems.filter((i) => i.comment && i.comment.trim().length > 0).length;
  const allLikesReceived = allOwnedItems.reduce((acc, i) => acc + (Array.isArray(i.likes) ? i.likes.length : 0), 0);
  const allHours = Math.round(allOwnedItems.reduce((acc, item) => acc + (Number(item.playtime) || 0), 0) * 10) / 10;

  const xp =
    allOwnedItems.length * 40 +
    allCompletedCount * 120 +
    allRatedCount * 30 +
    allCommentedCount * 25 +
    allLikesReceived * 15 +
    Math.round(allHours * 5);
  const level = Math.floor(xp / 200) + 1;

  return {
    ownedTotal,
    wishlist,
    backlog,
    playing,
    paused,
    completed,
    dropped,
    completionRate,
    totalHours,
    maxGameHours,
    ratedCount: ratedItems.length,
    perfectTenCount,
    commentedCount: commentedItems.length,
    avgRating,
    xp,
    level,
    currentLevelXp: xp % 200,
    xpProgress: Math.round(((xp % 200) / 200) * 100),
  };
}

export function computeMovieStats(movieItems) {
  const ownedMovies = movieItems.filter((i) => i.status !== 'wishlist');
  const wishlist = movieItems.filter((i) => i.status === 'wishlist').length;
  const backlog = movieItems.filter((i) => i.status === 'backlog').length;
  const playing = movieItems.filter((i) => i.status === 'playing').length;
  const paused = movieItems.filter((i) => i.status === 'paused').length;
  const completed = movieItems.filter((i) => i.status === 'completed').length;
  const dropped = movieItems.filter((i) => i.status === 'dropped').length;
  const ownedTotal = backlog + playing + paused + completed + dropped;
  const activeOwned = backlog + playing + completed;
  const completionRate = activeOwned > 0 ? Math.round((completed / activeOwned) * 100) : 0;

  const totalHours = Math.round(ownedMovies.reduce((acc, item) => acc + (Number(item.playtime) || 0), 0) * 10) / 10;
  const ratedItems = ownedMovies.filter((i) => i.personalRating);
  const perfectTenCount = ownedMovies.filter((i) => Number(i.personalRating) >= 9.5).length;
  const commentedCount = ownedMovies.filter((i) => i.comment && i.comment.trim().length > 0).length;

  const totalEpisodesWatched = ownedMovies.reduce((acc, item) => {
    if (item.mediaType !== 'series' && item.mediaType !== 'anime') return acc;
    const season = Math.max(1, Number(item.currentSeason) || 1);
    const ep = Math.max(0, Number(item.currentEpisode) || 0);
    const currentTotal = (season - 1) * 10 + ep;
    if (item.status === 'completed') {
      return acc + Math.max(Number(item.totalEpisodes) || 10, currentTotal);
    }
    return acc + currentTotal;
  }, 0);

  const animeCount = ownedMovies.filter((i) => i.mediaType === 'anime').length;
  const avgRating =
    ratedItems.length > 0
      ? (ratedItems.reduce((acc, i) => acc + Number(i.personalRating), 0) / ratedItems.length).toFixed(1)
      : '—';

  return {
    ownedTotal,
    wishlist,
    backlog,
    playing,
    paused,
    completed,
    dropped,
    completionRate,
    totalHours,
    ratedCount: ratedItems.length,
    perfectTenCount,
    commentedCount,
    totalEpisodesWatched,
    animeCount,
    avgRating,
  };
}

export function buildTierGroups(sourceList) {
  const rated = sourceList.filter((i) => i.personalRating && i.status !== 'wishlist');
  return [
    { tier: 'S', label: 'Шедеври (9–10)', color: 'from-amber-400 to-orange-500 text-black', games: rated.filter((i) => i.personalRating >= 9) },
    { tier: 'A', label: 'Відмінні (8–8.5)', color: 'from-emerald-400 to-teal-500 text-black', games: rated.filter((i) => i.personalRating >= 8 && i.personalRating < 9) },
    { tier: 'B', label: 'Хороші (7–7.5)', color: 'from-indigo-400 to-blue-500 text-white', games: rated.filter((i) => i.personalRating >= 7 && i.personalRating < 8) },
    { tier: 'C', label: 'Середні (5–6.5)', color: 'from-purple-400 to-fuchsia-500 text-white', games: rated.filter((i) => i.personalRating >= 5 && i.personalRating < 7) },
    { tier: 'D', label: 'Слабкі (1–4.5)', color: 'from-rose-500 to-red-600 text-white', games: rated.filter((i) => i.personalRating < 5) },
  ];
}

export async function addItemToLibrary(itemData, requestedStatus, { defaultMediaType = 'game', activeStatusFilter = 'all' } = {}) {
  const { items, addItem, updateItem } = useItemsStore.getState();
  const mediaType = itemData.mediaType || defaultMediaType;

  const existing = items.find(
    (item) => item.title.toLowerCase() === itemData.title.toLowerCase() && (item.mediaType || 'game') === mediaType
  );

  if (existing) {
    if (existing.status === 'wishlist' && requestedStatus === 'backlog') {
      try {
        await updateItem(existing._id, { status: 'backlog' });
        toast.success(`"${existing.title}" перенесено в план`, { icon: mediaType === 'game' ? '🎮' : '🍿' });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Не вдалося оновити статус');
      }
      return;
    }
    toast.error(`"${itemData.title}" вже є у твоєму списку!`, { icon: '⚠️' });
    return;
  }

  const targetStatus = requestedStatus || (activeStatusFilter === 'wishlist' ? 'wishlist' : 'backlog');
  const autoPlaytime =
    mediaType === 'movie' && targetStatus === 'completed'
      ? Math.round(((itemData.runtimeMinutes || 130) / 60) * 10) / 10
      : 0;

  const statusLabels = {
    wishlist: mediaType === 'game' ? 'додано у вішліст ❤️' : 'додано у список бажаного ❤️',
    backlog: mediaType === 'game' ? 'додано в беклог 📋' : 'додано в плани на перегляд 📋',
    playing: mediaType === 'game' ? 'додано в «Граю зараз» 🔥' : 'додано в «Дивлюсь зараз» 🍿',
    paused: 'поставлено на паузу ⏸️',
    completed: mediaType === 'game' ? 'додано в пройдене 🏆' : 'додано в переглянуте 🏆',
    dropped: 'додано в закинуте 🚫',
  };

  try {
    const created = await addItem({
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
      status: targetStatus,
    });
    toast.success(`"${itemData.title}" ${statusLabels[targetStatus] || 'додано!'}`, {
      icon: mediaType === 'game' ? '🎮' : '🍿',
    });
    return created;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Не вдалося додати тайтл');
    return null;
  }
}

export async function updateItemStatusWithFeedback(id, newStatus, itemTitle) {
  const { items, updateItem } = useItemsStore.getState();
  const targetItem = items.find((i) => i._id === id);
  const isMedia = isMediaItem(targetItem);
  const payload = { status: newStatus };
  let autoHoursAdded = 0;

  if (
    targetItem &&
    targetItem.mediaType === 'movie' &&
    newStatus === 'completed' &&
    (!targetItem.playtime || targetItem.playtime === 0)
  ) {
    autoHoursAdded = Math.round(((targetItem.runtimeMinutes || 125) / 60) * 10) / 10;
    payload.playtime = autoHoursAdded;
  }

  const labels = {
    backlog: isMedia ? 'перенесено в «У планах» 📋' : 'перенесено в «Беклог» 📋',
    playing: isMedia ? 'перенесено в «Дивлюсь зараз» 🍿' : 'перенесено в «Граю зараз» 🔥',
    paused: 'поставлено на паузу ⏸️',
    completed: isMedia ? 'відмічено як переглянуте 🏆' : 'відмічено як пройдене 🏆',
    dropped: 'перенесено в «Закинуто» 🚫',
    wishlist: 'перенесено у бажане ❤️',
  };

  try {
    const updated = await updateItem(id, payload);
    if (autoHoursAdded > 0) {
      toast.success(`"${itemTitle}" переглянуто! +${autoHoursAdded} год 🏆`, { icon: '🍿' });
    } else {
      toast.success(`"${itemTitle}" ${labels[newStatus] || 'оновлено'}`, { icon: isMedia ? '🎬' : '🎮' });
    }
    return updated;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Не вдалося змінити статус');
    return null;
  }
}