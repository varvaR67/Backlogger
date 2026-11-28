// frontend/src/pages/CinemaPage.jsx
import { useMemo, useCallback, useState, useEffect, useRef, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Film,
  Trophy,
  MessageCircle,
  Flame,
  Award,
  Dices,
  Star,
  Trash2,
  Clock,
} from 'lucide-react';
import LiveSearch from '../components/LiveSearch.jsx';
import MediaCover from '../components/MediaCover.jsx';
import SkeletonGrid from '../components/SkeletonGrid.jsx';
import MobileStatusPicker from '../components/MobileStatusPicker.jsx';
import { useTranslation } from '../i18n.js';
import useItemsStore from '../store/useItemsStore.js';
import useFilterStore from '../store/useFilterStore.js';
import useUiStore from '../store/useUiStore.js';
import {
  getRatingColorStyles,
  buildMovieAchievements,
} from '../constants/homeData.js';
import {
  isMediaItem,
  filterCollectionItems,
  computeMovieStats,
  addItemToLibrary,
  updateItemStatusWithFeedback,
} from '../utils/collectionUtils.js';

const BATCH_SIZE = 36;
const CARD_VISIBILITY_STYLE = {
  contentVisibility: 'auto',
  containIntrinsicSize: 'auto 370px',
};

const CinemaCard = memo(function CinemaCard({
  item,
  statusOptions,
  typeAnimeLabel,
  typeSeriesLabel,
  typeMovieLabel,
  deleteLabel,
  hoursShort,
  minShort,
  plusOneEpLabel,
  btnRateMovie,
  wishlistLabel,
  onOpenDetails,
  onRequestDelete,
  onIncrementEpisode,
  onStatusChange,
  onMobileStatusSelect,
}) {
  const isWishlistItem = item.status === 'wishlist';
  const isSeriesOrAnime =
    item.mediaType === 'series' || item.mediaType === 'anime';
  const ratingStyle = getRatingColorStyles(item.personalRating);
  const typeBadge =
    item.mediaType === 'anime'
      ? { label: typeAnimeLabel, cls: 'bg-purple-500/90 text-white' }
      : item.mediaType === 'series'
      ? { label: typeSeriesLabel, cls: 'bg-amber-500/90 text-black font-black' }
      : { label: typeMovieLabel, cls: 'bg-rose-500/90 text-white' };

  return (
    <div
      style={CARD_VISIBILITY_STYLE}
      onClick={() => onOpenDetails(item)}
      className="group cursor-pointer bg-[#0b0b10] border border-white/[0.07] hover:border-rose-400/35 active:border-rose-400/55 rounded-2xl sm:rounded-3xl overflow-hidden sm:hover:-translate-y-1.5 active:scale-[0.98] transition-transform duration-200 flex flex-col relative"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#0b0b10]">
        <MediaCover
          src={item.imageUrl}
          alt={item.title}
          type="movie"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1 items-end z-30">
          <span
            className={`text-[9px] font-extrabold px-2 py-0.5 rounded-lg ${typeBadge.cls}`}
          >
            {typeBadge.label}
          </span>
          {item.personalRating && (
            <div
              style={{ borderColor: ratingStyle.color }}
              className="bg-[#09090d]/95 border px-2 py-0.5 rounded-lg flex items-center gap-1"
            >
              <Star
                className="w-2.5 h-2.5 fill-current"
                style={{ color: ratingStyle.color }}
              />
              <span
                className="text-[10px] font-extrabold"
                style={{ color: ratingStyle.color }}
              >
                {item.personalRating}/10
              </span>
            </div>
          )}
        </div>
        <div className="absolute top-2.5 left-2.5 z-30">
          <button
            type="button"
            onClick={(e) => onRequestDelete(e, item)}
            className="opacity-90 sm:opacity-0 group-hover:opacity-100 bg-[#09090d]/95 hover:bg-red-500 active:bg-red-500 active:scale-90 text-gray-200 hover:text-white border border-white/15 p-1.5 rounded-xl transition-opacity duration-150"
            title={deleteLabel}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="absolute bottom-5 left-2.5 right-2.5 flex items-center justify-between text-[10px] z-30 pointer-events-none">
          <span className="flex items-center gap-1 bg-[#09090d]/95 text-white font-semibold px-2.5 py-1 rounded-full border border-white/20">
            <Clock className="w-3 h-3 text-rose-400" />
            {item.playtime > 0
              ? `${item.playtime} ${hoursShort}`
              : `${item.runtimeMinutes || 125} ${minShort}`}
          </span>
        </div>
      </div>

      <div className="p-3 sm:p-4 pt-3 -mt-3 flex flex-col flex-1 bg-[#0b0b10] relative z-20">
        <h3 className="font-bold text-sm sm:text-base text-white mb-0.5 line-clamp-1 group-hover:text-rose-300">
          {item.title}
        </h3>
        <p className="text-[11px] text-gray-400 mb-2.5 line-clamp-1">
          {item.releaseYear ? `${item.releaseYear} • ` : ''}
          {item.genres?.join(', ') || 'Кіно'}
        </p>

        {isSeriesOrAnime && !isWishlistItem ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="mb-2.5 bg-white/[0.03] border border-white/[0.08] rounded-xl p-2 flex items-center justify-between gap-1.5"
          >
            <span className="text-[10px] text-gray-300 font-medium truncate">
              <b className="text-amber-300">{item.currentSeason || 1} сез</b> •{' '}
              {item.currentEpisode || 0}
              {item.totalEpisodes ? `/${item.totalEpisodes}` : ''} сер
            </span>
            <button
              type="button"
              onClick={(e) => onIncrementEpisode(e, item)}
              className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500 active:bg-rose-500 active:scale-90 text-rose-200 hover:text-white text-[10px] font-extrabold transition-colors shrink-0"
            >
              {plusOneEpLabel}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails(item);
            }}
            className="w-full mb-2.5 py-1.5 px-2.5 rounded-xl bg-white/[0.03] hover:bg-rose-500/20 active:bg-rose-500/25 active:scale-[0.97] border border-white/[0.07] text-[10px] text-gray-300 flex items-center justify-between transition-colors"
          >
            <span>{btnRateMovie}</span>
            <span className="text-rose-400 font-bold">+</span>
          </button>
        )}

        <MobileStatusPicker
          currentStatus={item.status}
          options={statusOptions}
          itemTitle={item.title}
          isCinema
          wishlistLabel={wishlistLabel}
          onSelect={(nextStatus) => onMobileStatusSelect(item, nextStatus)}
        />

        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-auto hidden sm:grid grid-cols-5 bg-black/60 rounded-xl p-0.5 border border-white/[0.07] gap-0.5"
        >
          {statusOptions.map((st) => (
            <button
              type="button"
              key={st.id}
              onClick={(e) => onStatusChange(e, item, st.id)}
              className={`py-1 text-[8.5px] font-bold rounded-lg truncate transition-colors ${
                item.status === st.id
                  ? st.id === 'dropped'
                    ? 'bg-red-500/30 text-red-200 border border-red-400/35'
                    : 'bg-rose-500/30 text-rose-200 border border-rose-400/30'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});

export default function CinemaPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const items = useItemsStore((s) => s.items);
  const isLoading = useItemsStore((s) => s.isLoading);
  const updateItem = useItemsStore((s) => s.updateItem);
  const openModal = useUiStore((s) => s.openModal);
  const setCommunityTab = useUiStore((s) => s.setCommunityTab);

  const movieStatus = useFilterStore((s) => s.movieStatus);
  const setMovieStatus = useFilterStore((s) => s.setMovieStatus);
  const genre = useFilterStore((s) => s.genre);
  const year = useFilterStore((s) => s.year);
  const mediaType = useFilterStore((s) => s.mediaType);
  const search = useFilterStore((s) => s.search);
  const sortBy = useFilterStore((s) => s.sortBy);

  const movieItems = useMemo(() => items.filter(isMediaItem), [items]);
  const movieStats = useMemo(() => computeMovieStats(movieItems), [movieItems]);

  const movieAchievements = useMemo(
    () => buildMovieAchievements(movieStats),
    [movieStats]
  );
  const unlockedMovieCount = useMemo(
    () => movieAchievements.filter((a) => a.unlocked).length,
    [movieAchievements]
  );

  const filteredMovieItems = useMemo(
    () =>
      filterCollectionItems(movieItems, {
        statusFilter: movieStatus,
        search,
        mediaType,
        genre,
        year,
        sortBy,
        isGames: false,
      }),
    [movieItems, movieStatus, search, mediaType, genre, year, sortBy]
  );

  const filterKey = `${movieStatus}|${search}|${mediaType}|${genre}|${year}|${sortBy}|${filteredMovieItems.length}`;
  const [pagination, setPagination] = useState({ key: '', count: BATCH_SIZE });
  const visibleCount = pagination.key === filterKey ? pagination.count : BATCH_SIZE;
  const hasMore = visibleCount < filteredMovieItems.length;
  const loadMoreRef = useRef(null);

  const visibleMovieItems = useMemo(
    () => filteredMovieItems.slice(0, visibleCount),
    [filteredMovieItems, visibleCount]
  );

  useEffect(() => {
    if (!hasMore) return;
    const node = loadMoreRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setPagination((prev) => ({
            key: filterKey,
            count: (prev.key === filterKey ? prev.count : BATCH_SIZE) + BATCH_SIZE,
          }));
        }
      },
      { rootMargin: '800px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, filterKey]);

  const movieFilterTabs = useMemo(
    () => [
      { id: 'all', label: t('tab_m_all'), count: movieStats.ownedTotal },
      { id: 'backlog', label: t('tab_m_backlog'), count: movieStats.backlog },
      { id: 'playing', label: t('tab_m_playing'), count: movieStats.playing },
      { id: 'paused', label: t('tab_paused'), count: movieStats.paused },
      { id: 'completed', label: t('tab_m_completed'), count: movieStats.completed },
      { id: 'dropped', label: t('tab_m_dropped'), count: movieStats.dropped },
      { id: 'wishlist', label: t('tab_wishlist'), count: movieStats.wishlist },
    ],
    [t, movieStats]
  );

  const statusOptions = useMemo(
    () => [
      { id: 'backlog', label: t('st_m_backlog'), fullLabel: t('tab_m_backlog') },
      { id: 'playing', label: t('st_m_playing'), fullLabel: t('tab_m_playing') },
      { id: 'paused', label: t('st_paused'), fullLabel: t('tab_paused') },
      { id: 'completed', label: t('st_m_completed'), fullLabel: t('tab_m_completed') },
      { id: 'dropped', label: t('st_m_dropped'), fullLabel: t('tab_m_dropped') },
    ],
    [t]
  );

  const handleAddMedia = useCallback(
    (itemData, requestedStatus) => {
      addItemToLibrary(itemData, requestedStatus, {
        defaultMediaType: 'movie',
        activeStatusFilter: movieStatus,
      });
    },
    [movieStatus]
  );

  const handleOpenDetails = useCallback(
    (item) => {
      if (item.status === 'wishlist') {
        toast.error(
          `Спочатку перенеси "${item.title}" зі списку бажаного в «План» або «Дивлюсь», щоб виставити оцінку!`,
          { icon: '🔒' }
        );
        return;
      }
      openModal('itemDetails', item);
    },
    [openModal]
  );

  const handleRequestDelete = useCallback(
    (e, item) => {
      e.stopPropagation();
      openModal('deleteConfirm', {
        id: item._id,
        title: item.title,
        entity: 'item',
      });
    },
    [openModal]
  );

  const handleIncrementEpisode = useCallback(
    async (e, item) => {
      e.stopPropagation();
      const nextEp = (item.currentEpisode || 0) + 1;
      const epMins = item.runtimeMinutes || (item.mediaType === 'anime' ? 24 : 45);
      const addedHours = Math.round((epMins / 60) * 10) / 10;
      const newPlaytime =
        Math.round(((Number(item.playtime) || 0) + addedHours) * 10) / 10;

      let newStatus =
        item.status === 'backlog' ||
        item.status === 'wishlist' ||
        item.status === 'paused'
          ? 'playing'
          : item.status;

      if (item.totalEpisodes && nextEp >= item.totalEpisodes) {
        newStatus = 'completed';
      }

      try {
        await updateItem(item._id, {
          currentEpisode: nextEp,
          playtime: newPlaytime,
          status: newStatus,
        });
        toast.success(`"${item.title}": Серія ${nextEp} (+${addedHours} год)`, {
          icon: '📺',
        });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Не вдалося оновити прогрес серій');
      }
    },
    [updateItem]
  );

  const handleStatusChange = useCallback((e, item, nextStatus) => {
    e.stopPropagation();
    updateItemStatusWithFeedback(item._id, nextStatus, item.title);
  }, []);

  const handleMobileStatusSelect = useCallback((item, nextStatus) => {
    updateItemStatusWithFeedback(item._id, nextStatus, item.title);
  }, []);

  const typeAnimeLabel = t('type_anime');
  const typeSeriesLabel = t('type_series');
  const typeMovieLabel = t('type_movie');
  const deleteLabel = t('modal_delete_confirm');
  const hoursShort = t('hours_short');
  const minShort = t('min_short');
  const plusOneEpLabel = t('plus_one_ep');
  const btnRateMovie = t('btn_rate_movie');
  const wishlistLabel = t('tab_wishlist');

  return (
    <>
      <header className="mb-7 sm:mb-9 text-center max-w-2xl mx-auto px-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-300 text-xs font-bold mb-3">
          <Film className="w-3.5 h-3.5 text-rose-400" />
          <span>Backlogger Cinema</span>
        </div>
        <h1 className="text-3xl sm:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-rose-100 to-rose-300/65 mb-2">
          {t('movies_title')}
        </h1>
        <p className="text-gray-400 text-xs sm:text-lg mb-4">{t('movies_sub')}</p>
        <div className="flex items-center justify-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => openModal('top100')}
            className="px-4 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-amber-600 hover:opacity-95 active:scale-95 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-rose-500/20 transition-transform sm:hover:scale-105"
          >
            <Trophy className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Топ-100 популярних фільмів</span>
            <span className="hidden sm:inline">Відкрити Плейлист Топ-100 популярних фільмів</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCommunityTab('movies');
              navigate('/community');
            }}
            className="px-4 py-2.5 rounded-full bg-white/[0.05] hover:bg-white/10 active:scale-95 border border-white/15 text-rose-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-rose-400" />
            <span>Спільнота Кіно →</span>
          </button>
        </div>
      </header>

      <LiveSearch onAddGame={handleAddMedia} mode="movies" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-7 sm:mb-12">
        <div className="group cursor-default bg-[#0d090b]/95 hover:bg-gradient-to-br active:bg-gradient-to-br hover:from-rose-950/80 active:from-rose-950/80 hover:via-[#1a0d12] active:via-[#1a0d12] hover:to-[#0d090b] active:to-[#0d090b] border border-rose-900/35 hover:border-rose-400/55 active:border-rose-400/55 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-transform duration-200 sm:hover:-translate-y-1.5 active:scale-[0.97]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-rose-200 group-active:text-rose-200">
              {t('card_progress_cinema')}
            </span>
            <Film className="w-4 h-4 text-rose-400" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5 mb-2">
              <span className="text-2xl sm:text-3xl font-bold text-white group-hover:text-rose-300 group-active:text-rose-300">
                {movieStats.completionRate}%
              </span>
              <span className="text-xs text-gray-500">
                ({movieStats.completed} {t('card_watched_sub')})
              </span>
            </div>
            <div className="w-full h-1.5 bg-black/50 rounded-full overflow-hidden">
              <div
                style={{ width: `${movieStats.completionRate}%` }}
                className="h-full bg-rose-500 rounded-full"
              />
            </div>
          </div>
        </div>

        <div className="group cursor-default bg-[#0c0b09]/95 hover:bg-gradient-to-br active:bg-gradient-to-br hover:from-amber-950/80 active:from-amber-950/80 hover:via-[#1a140b] active:via-[#1a140b] hover:to-[#0d0b08] active:to-[#0d0b08] border border-amber-900/35 hover:border-amber-400/55 active:border-amber-400/55 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-transform duration-200 sm:hover:-translate-y-1.5 active:scale-[0.97]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-amber-200 group-active:text-amber-200">
              {t('card_activity')}
            </span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white group-hover:text-amber-300 group-active:text-amber-300">
                {movieStats.playing}
              </div>
              <div className="text-xs text-gray-500">{t('card_playing_sub')}</div>
            </div>
            <div className="text-right">
              <div className="text-sm sm:text-lg font-semibold text-amber-200">
                {movieStats.totalHours} {hoursShort}
              </div>
              <div className="text-[11px] text-gray-500">{t('card_watched_sub')}</div>
            </div>
          </div>
        </div>

        <div
          onClick={() => navigate('/profile', { state: { tab: 'movies' } })}
          className="group cursor-pointer bg-[#0b090e]/95 hover:bg-gradient-to-br active:bg-gradient-to-br hover:from-purple-950/80 active:from-purple-950/80 hover:via-[#181022] active:via-[#181022] hover:to-[#0c0910] active:to-[#0c0910] border border-purple-900/35 hover:border-purple-400/55 active:border-purple-400/55 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-transform duration-200 sm:hover:-translate-y-1.5 active:scale-[0.96]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-purple-200 group-active:text-purple-200">
              {t('card_taste_cinema')}
            </span>
            <Award className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white group-hover:text-purple-300 group-active:text-purple-300">
                {movieStats.avgRating}
                <span className="text-xs text-gray-500">/10</span>
              </div>
              <div className="text-xs text-gray-500">{t('card_avg_sub')}</div>
            </div>
            <div className="text-right">
              <div className="text-sm sm:text-lg font-semibold text-purple-300 flex items-center justify-end gap-1">
                <Trophy className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                {unlockedMovieCount}/{movieAchievements.length}
              </div>
              <div className="text-[11px] text-gray-500">{t('card_ach_sub')}</div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openModal('roulette', { isCinemaView: true })}
          className="group bg-[#0d090c]/95 hover:bg-gradient-to-br active:bg-gradient-to-br hover:from-rose-950/85 active:from-rose-950/85 hover:via-[#1f1018] active:via-[#1f1018] hover:to-[#0d090c] active:to-[#0d090c] border border-rose-900/40 hover:border-rose-400/60 active:border-rose-400/60 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between text-left transition-transform duration-200 sm:hover:-translate-y-1.5 active:scale-[0.96]"
        >
          <div className="flex items-center justify-between w-full mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-rose-200 group-active:text-rose-200">
              {t('card_roulette_cinema_top')}
            </span>
            <Dices className="w-4 h-4 text-rose-400" />
          </div>
          <div>
            <div className="text-base sm:text-xl font-bold text-white group-hover:text-rose-300 group-active:text-rose-300">
              {t('card_roulette_cinema_title')}
            </div>
            <p className="text-xs text-gray-500">{t('card_roulette_cinema_sub')}</p>
          </div>
        </button>
      </div>

      <div className="mb-7 sm:mb-10 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex sm:justify-center">
        <div className="flex flex-nowrap sm:flex-wrap items-center sm:justify-center overflow-x-auto no-scrollbar bg-[#0b0b10]/95 p-1.5 rounded-2xl border border-white/[0.08] gap-1">
          {movieFilterTabs.map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setMovieStatus(tab.id)}
              className={`shrink-0 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors active:scale-95 ${
                movieStatus === tab.id
                  ? tab.id === 'dropped'
                    ? 'bg-red-500/20 text-red-200 border border-red-400/35'
                    : 'bg-rose-500/20 text-white border border-rose-400/35'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5">{tab.count}</span>
            </button>
          ))}
        </div>
      </div>

      {isLoading && items.length === 0 ? (
        <SkeletonGrid count={10} />
      ) : filteredMovieItems.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-6">
            {visibleMovieItems.map((item) => (
              <CinemaCard
                key={item._id}
                item={item}
                statusOptions={statusOptions}
                typeAnimeLabel={typeAnimeLabel}
                typeSeriesLabel={typeSeriesLabel}
                typeMovieLabel={typeMovieLabel}
                deleteLabel={deleteLabel}
                hoursShort={hoursShort}
                minShort={minShort}
                plusOneEpLabel={plusOneEpLabel}
                btnRateMovie={btnRateMovie}
                wishlistLabel={wishlistLabel}
                onOpenDetails={handleOpenDetails}
                onRequestDelete={handleRequestDelete}
                onIncrementEpisode={handleIncrementEpisode}
                onStatusChange={handleStatusChange}
                onMobileStatusSelect={handleMobileStatusSelect}
              />
            ))}
          </div>
          {hasMore && <div ref={loadMoreRef} className="h-4 w-full" aria-hidden="true" />}
        </>
      ) : (
        <div className="text-center py-14 px-4 bg-[#0b0b10] border border-white/[0.06] rounded-3xl">
          <p className="text-gray-300 text-base font-bold mb-1">{t('empty_cat')}</p>
          <p className="text-gray-500 text-xs mb-5">
            Відкрий наш готовий каталог зі 100 найкращих фільмів світу!
          </p>
          <button
            type="button"
            onClick={() => openModal('top100')}
            className="px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 active:scale-95 text-white text-xs font-extrabold inline-flex items-center gap-2 transition-colors"
          >
            <Trophy className="w-4 h-4" />
            <span>Відкрити Топ-100 популярних фільмів</span>
          </button>
        </div>
      )}
    </>
  );
}