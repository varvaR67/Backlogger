// frontend/src/pages/GamesPage.jsx
import { useMemo, useCallback, useState, useEffect, useRef, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Trophy,
  Flame,
  Award,
  Dices,
  Star,
  Trash2,
  Clock,
  Play,
  ExternalLink,
} from 'lucide-react';
import LiveSearch from '../components/LiveSearch.jsx';
import MediaCover from '../components/MediaCover.jsx';
import SkeletonGrid from '../components/SkeletonGrid.jsx';
import MobileStatusPicker from '../components/MobileStatusPicker.jsx';
import { useTranslation } from '../i18n.js';
import useItemsStore from '../store/useItemsStore.js';
import useAuthStore from '../store/useAuthStore.js';
import useFilterStore from '../store/useFilterStore.js';
import useUiStore from '../store/useUiStore.js';
import {
  getRatingColorStyles,
  buildGameAchievements,
} from '../constants/homeData.js';
import {
  isGameItem,
  isOwnedSteamGame,
  getEffectiveStatus,
  getSteamLinks,
  filterCollectionItems,
  computeGameStats,
  addItemToLibrary,
  updateItemStatusWithFeedback,
} from '../utils/collectionUtils.js';

const BATCH_SIZE = 36;
const CARD_VISIBILITY_STYLE = {
  contentVisibility: 'auto',
  containIntrinsicSize: 'auto 370px',
};

const GameCard = memo(function GameCard({
  item,
  statusOptions,
  hoursShort,
  deleteLabel,
  openSteamLabel,
  btnRateTime,
  wishlistLabel,
  onOpenDetails,
  onRequestDelete,
  onStartSession,
  onStatusChange,
  onMobileStatusSelect,
}) {
  const ownedSteam = isOwnedSteamGame(item);
  const isWishlistItem = item.status === 'wishlist' && !ownedSteam;
  const currentSt = getEffectiveStatus(item);
  const steamLinks = getSteamLinks(item);
  const ratingStyle = getRatingColorStyles(item.personalRating);

  return (
    <div
      style={CARD_VISIBILITY_STYLE}
      onClick={() => onOpenDetails(item)}
      className="group cursor-pointer bg-[#0b0b10] border border-white/[0.07] hover:border-white/25 active:border-indigo-400/50 rounded-2xl sm:rounded-3xl overflow-hidden sm:hover:-translate-y-1.5 active:scale-[0.98] transition-transform duration-200 flex flex-col relative"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#0b0b10]">
        <MediaCover
          src={item.imageUrl}
          alt={item.title}
          type="game"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1 items-end z-30">
          {item.metacritic && (
            <div className="bg-[#09090d]/95 border border-white/15 px-2 py-0.5 rounded-lg text-[10px] font-bold text-emerald-400">
              {item.metacritic}
            </div>
          )}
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

        <div className="absolute top-2.5 left-2.5 flex items-center gap-1 z-30">
          <button
            type="button"
            onClick={(e) => onRequestDelete(e, item)}
            className="opacity-90 sm:opacity-0 group-hover:opacity-100 bg-[#09090d]/95 hover:bg-red-500 active:bg-red-500 active:scale-90 text-gray-200 hover:text-white border border-white/15 p-1.5 rounded-xl transition-opacity duration-150"
            title={deleteLabel}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          {!isWishlistItem && (
            <button
              type="button"
              onClick={(e) => onStartSession(e, item)}
              className="opacity-90 sm:opacity-0 group-hover:opacity-100 bg-[#09090d]/95 hover:bg-indigo-500 active:bg-indigo-500 active:scale-90 text-gray-200 hover:text-white border border-white/15 p-1.5 rounded-xl transition-opacity duration-150"
              title="Запустити таймер сесії"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
            </button>
          )}
          <a
            href={steamLinks.webUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="opacity-90 sm:opacity-0 group-hover:opacity-100 bg-[#09090d]/95 hover:bg-blue-600 active:bg-blue-600 active:scale-90 text-blue-300 hover:text-white border border-white/15 p-1.5 rounded-xl transition-opacity duration-150"
            title={openSteamLabel}
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="absolute bottom-5 left-2.5 right-2.5 flex items-center justify-between text-[10px] z-30 pointer-events-none">
          <span className="flex items-center gap-1.5 bg-[#09090d]/95 text-white font-semibold px-2.5 py-1 rounded-full border border-white/20">
            <Clock className="w-3 h-3 text-indigo-400" />
            {item.playtime || 0} {hoursShort}
          </span>
        </div>
      </div>

      <div className="p-3 sm:p-4 pt-3 -mt-3 flex flex-col flex-1 bg-[#0b0b10] relative z-20">
        <h3 className="font-bold text-sm sm:text-base text-white mb-0.5 line-clamp-1 group-hover:text-indigo-300">
          {item.title}
        </h3>
        <p className="text-[11px] text-gray-400 mb-2.5 line-clamp-1">
          {item.releaseYear ? `${item.releaseYear} • ` : ''}
          {item.genres?.join(', ') || 'Гра'}
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenDetails(item);
          }}
          className="w-full mb-2.5 py-1.5 px-2.5 rounded-xl bg-white/[0.03] hover:bg-indigo-500/20 active:bg-indigo-500/25 active:scale-[0.97] border border-white/[0.07] text-[10px] text-gray-300 flex items-center justify-between transition-colors"
        >
          <span>{btnRateTime}</span>
          <span className="text-indigo-400 font-bold">+</span>
        </button>

        <MobileStatusPicker
          currentStatus={currentSt}
          options={statusOptions}
          itemTitle={item.title}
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
                currentSt === st.id
                  ? st.id === 'dropped'
                    ? 'bg-red-500/30 text-red-200 border border-red-400/35'
                    : 'bg-indigo-500/30 text-indigo-200 border border-indigo-400/30'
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

export default function GamesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const items = useItemsStore((s) => s.items);
  const isLoading = useItemsStore((s) => s.isLoading);
  const startTimerSession = useItemsStore((s) => s.startTimerSession);
  const steamSynced = useAuthStore((s) => s.profile?.steamSynced);
  const openModal = useUiStore((s) => s.openModal);

  const gameStatus = useFilterStore((s) => s.gameStatus);
  const setGameStatus = useFilterStore((s) => s.setGameStatus);
  const genre = useFilterStore((s) => s.genre);
  const year = useFilterStore((s) => s.year);
  const search = useFilterStore((s) => s.search);
  const sortBy = useFilterStore((s) => s.sortBy);

  const gameItems = useMemo(() => items.filter(isGameItem), [items]);
  const stats = useMemo(() => computeGameStats(gameItems, items), [gameItems, items]);

  const achievements = useMemo(
    () => buildGameAchievements(stats, steamSynced),
    [stats, steamSynced]
  );
  const unlockedCount = useMemo(
    () => achievements.filter((a) => a.unlocked).length,
    [achievements]
  );

  const filteredItems = useMemo(
    () =>
      filterCollectionItems(gameItems, {
        statusFilter: gameStatus,
        search,
        genre,
        year,
        sortBy,
        isGames: true,
      }),
    [gameItems, gameStatus, search, genre, year, sortBy]
  );

  const filterKey = `${gameStatus}|${search}|${genre}|${year}|${sortBy}|${filteredItems.length}`;
  const [pagination, setPagination] = useState({ key: '', count: BATCH_SIZE });
  const visibleCount = pagination.key === filterKey ? pagination.count : BATCH_SIZE;
  const hasMore = visibleCount < filteredItems.length;
  const loadMoreRef = useRef(null);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount]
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

  const filterTabs = useMemo(
    () => [
      { id: 'all', label: t('tab_all'), count: stats.ownedTotal },
      { id: 'backlog', label: t('tab_backlog'), count: stats.backlog },
      { id: 'playing', label: t('tab_playing'), count: stats.playing },
      { id: 'paused', label: t('tab_paused'), count: stats.paused },
      { id: 'completed', label: t('tab_completed'), count: stats.completed },
      { id: 'dropped', label: t('tab_dropped'), count: stats.dropped },
      { id: 'wishlist', label: t('tab_wishlist'), count: stats.wishlist },
    ],
    [t, stats]
  );

  const statusOptions = useMemo(
    () => [
      { id: 'backlog', label: t('st_backlog'), fullLabel: t('tab_backlog') },
      { id: 'playing', label: t('st_playing'), fullLabel: t('tab_playing') },
      { id: 'paused', label: t('st_paused'), fullLabel: t('tab_paused') },
      { id: 'completed', label: t('st_completed'), fullLabel: t('tab_completed') },
      { id: 'dropped', label: t('st_dropped'), fullLabel: t('tab_dropped') },
    ],
    [t]
  );

  const handleAddGame = useCallback(
    (itemData, requestedStatus) => {
      addItemToLibrary(itemData, requestedStatus, {
        defaultMediaType: 'game',
        activeStatusFilter: gameStatus,
      });
    },
    [gameStatus]
  );

  const handleOpenDetails = useCallback(
    (item) => {
      const ownedSteam = isOwnedSteamGame(item);
      if (item.status === 'wishlist' && !ownedSteam) {
        toast.error(
          `Спочатку перенеси "${item.title}" з вішліста в «Беклог» або «Граю», щоб виставити оцінку!`,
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

  const handleStartSession = useCallback(
    (e, item) => {
      e.stopPropagation();
      startTimerSession(item);
      toast.success(`Таймер для "${item.title}" запущено!`, { icon: '▶️' });
    },
    [startTimerSession]
  );

  const handleStatusChange = useCallback((e, item, nextStatus) => {
    e.stopPropagation();
    updateItemStatusWithFeedback(item._id, nextStatus, item.title);
  }, []);

  const handleMobileStatusSelect = useCallback((item, nextStatus) => {
    updateItemStatusWithFeedback(item._id, nextStatus, item.title);
  }, []);

  const hoursShort = t('hours_short');
  const deleteLabel = t('modal_delete_confirm');
  const openSteamLabel = t('open_steam_store');
  const btnRateTime = t('btn_rate_time');
  const wishlistLabel = t('tab_wishlist');

  return (
    <>
      <header className="mb-7 sm:mb-10 text-center max-w-2xl mx-auto px-2">
        <h1 className="text-3xl sm:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-white/95 to-white/55 mb-2">
          {t('hero_title')}
        </h1>
        <p className="text-gray-400 text-xs sm:text-lg">{t('hero_sub')}</p>
      </header>

      <LiveSearch onAddGame={handleAddGame} mode="games" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-7 sm:mb-12">
        <div className="group cursor-default bg-[#0a0c0b]/95 hover:bg-gradient-to-br active:bg-gradient-to-br hover:from-emerald-950/85 active:from-emerald-950/85 hover:via-[#0d1914] active:via-[#0d1914] hover:to-[#090d0b] active:to-[#090d0b] border border-emerald-900/35 hover:border-emerald-400/60 active:border-emerald-400/60 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-transform duration-200 sm:hover:-translate-y-1.5 active:scale-[0.97]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-emerald-200 group-active:text-emerald-200">
              {t('card_progress')}
            </span>
            <Trophy className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5 mb-2">
              <span className="text-2xl sm:text-3xl font-bold text-white group-hover:text-emerald-300 group-active:text-emerald-300">
                {stats.completionRate}%
              </span>
              <span className="text-xs text-gray-500">
                ({stats.completed} {t('card_completed_sub')})
              </span>
            </div>
            <div className="w-full h-1.5 bg-black/50 rounded-full overflow-hidden">
              <div
                style={{ width: `${stats.completionRate}%` }}
                className="h-full bg-emerald-500 rounded-full"
              />
            </div>
          </div>
        </div>

        <div className="group cursor-default bg-[#0c0b09]/95 hover:bg-gradient-to-br active:bg-gradient-to-br hover:from-amber-950/85 active:from-amber-950/85 hover:via-[#1a140b] active:via-[#1a140b] hover:to-[#0d0b08] active:to-[#0d0b08] border border-amber-900/35 hover:border-amber-400/60 active:border-amber-400/60 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-transform duration-200 sm:hover:-translate-y-1.5 active:scale-[0.97]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-amber-200 group-active:text-amber-200">
              {t('card_activity')}
            </span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white group-hover:text-amber-300 group-active:text-amber-300">
                {stats.playing}
              </div>
              <div className="text-xs text-gray-500">{t('card_playing_sub')}</div>
            </div>
            <div className="text-right">
              <div className="text-sm sm:text-lg font-semibold text-amber-200">
                {stats.totalHours} {hoursShort}
              </div>
              <div className="text-[11px] text-gray-500">{t('card_hours_sub')}</div>
            </div>
          </div>
        </div>

        <div
          onClick={() => navigate('/profile', { state: { tab: 'games' } })}
          className="group cursor-pointer bg-[#0b090e]/95 hover:bg-gradient-to-br active:bg-gradient-to-br hover:from-purple-950/85 active:from-purple-950/85 hover:via-[#181022] active:via-[#181022] hover:to-[#0c0910] active:to-[#0c0910] border border-purple-900/35 hover:border-purple-400/60 active:border-purple-400/60 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-transform duration-200 sm:hover:-translate-y-1.5 active:scale-[0.96]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-purple-200 group-active:text-purple-200">
              {t('card_rank')}
            </span>
            <Award className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white group-hover:text-purple-300 group-active:text-purple-300">
                {stats.avgRating}
                <span className="text-xs text-gray-500">/10</span>
              </div>
              <div className="text-xs text-gray-500">{t('card_avg_sub')}</div>
            </div>
            <div className="text-right">
              <div className="text-sm sm:text-lg font-semibold text-purple-300 flex items-center justify-end gap-1">
                <Trophy className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                {unlockedCount}/{achievements.length}
              </div>
              <div className="text-[11px] text-gray-500">{t('card_ach_sub')}</div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openModal('roulette', { isCinemaView: false })}
          className="group bg-[#090a10]/95 hover:bg-gradient-to-br active:bg-gradient-to-br hover:from-indigo-950/90 active:from-indigo-950/90 hover:via-[#12142b] active:via-[#12142b] hover:to-[#090a10] active:to-[#090a10] border border-indigo-900/40 hover:border-indigo-400/65 active:border-indigo-400/65 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between text-left transition-transform duration-200 sm:hover:-translate-y-1.5 active:scale-[0.96]"
        >
          <div className="flex items-center justify-between w-full mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-indigo-200 group-active:text-indigo-200">
              {t('card_roulette_top')}
            </span>
            <Dices className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <div className="text-base sm:text-xl font-bold text-white group-hover:text-indigo-300 group-active:text-indigo-300">
              {t('card_roulette_title')}
            </div>
            <p className="text-xs text-gray-500">{t('card_roulette_sub')}</p>
          </div>
        </button>
      </div>

      <div className="mb-7 sm:mb-10 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex sm:justify-center">
        <div className="flex flex-nowrap sm:flex-wrap items-center sm:justify-center overflow-x-auto no-scrollbar bg-[#0b0b10]/95 p-1.5 rounded-2xl border border-white/[0.08] gap-1">
          {filterTabs.map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setGameStatus(tab.id)}
              className={`shrink-0 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors active:scale-95 ${
                gameStatus === tab.id
                  ? tab.id === 'dropped'
                    ? 'bg-red-500/20 text-red-200 border border-red-400/35'
                    : 'bg-white/[0.09] text-white border border-white/15'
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
      ) : filteredItems.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-6">
            {visibleItems.map((item) => (
              <GameCard
                key={item._id}
                item={item}
                statusOptions={statusOptions}
                hoursShort={hoursShort}
                deleteLabel={deleteLabel}
                openSteamLabel={openSteamLabel}
                btnRateTime={btnRateTime}
                wishlistLabel={wishlistLabel}
                onOpenDetails={handleOpenDetails}
                onRequestDelete={handleRequestDelete}
                onStartSession={handleStartSession}
                onStatusChange={handleStatusChange}
                onMobileStatusSelect={handleMobileStatusSelect}
              />
            ))}
          </div>
          {hasMore && <div ref={loadMoreRef} className="h-4 w-full" aria-hidden="true" />}
        </>
      ) : (
        <div className="text-center py-16 px-4 bg-[#0b0b10] border border-white/[0.06] rounded-3xl">
          <p className="text-gray-300 text-base font-bold mb-1">{t('empty_cat')}</p>
          <p className="text-gray-500 text-xs">{t('empty_sub')}</p>
        </div>
      )}
    </>
  );
}