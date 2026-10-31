import React, { useMemo } from 'react';
import { Film, Flame, Award, Dices, Gamepad2 } from 'lucide-react';
import useItemsStore from '../store/useItemsStore.js';
import useUiStore from '../store/useUiStore.js';
import { useTranslation } from '../i18n.js';

export default function StatsBar({ onRoulette }) {
  const { t } = useTranslation();
  const { items } = useItemsStore();
  const { activeTab, openModal } = useUiStore();

  const isCinema = activeTab === 'movies';

  // Filter items based on active tab
  const relevantItems = useMemo(() => {
    return items.filter((item) => {
      const type = item.mediaType || item.type || 'game';
      if (isCinema) return type === 'movie' || type === 'series' || type === 'anime';
      return type === 'game';
    });
  }, [items, isCinema]);

  const stats = useMemo(() => {
    const owned = relevantItems.filter((i) => i.status !== 'wishlist');
    const completed = owned.filter((i) => i.status === 'completed').length;
    const playing = owned.filter((i) => i.status === 'playing').length;
    const activeOwned = owned.length;
    const completionRate = activeOwned > 0 ? Math.round((completed / activeOwned) * 100) : 0;
    const totalHours = Math.round(owned.reduce((acc, i) => acc + (Number(i.playtime || i.hours) || 0), 0) * 10) / 10;
    const rated = owned.filter((i) => i.personalRating || i.rating);
    const avgRating = rated.length > 0
      ? (rated.reduce((acc, i) => acc + Number(i.personalRating || i.rating), 0) / rated.length).toFixed(1)
      : '—';

    // Global XP calculation
    const allOwned = items.filter((i) => i.status !== 'wishlist');
    const xp = (allOwned.length * 40)
      + (allOwned.filter((i) => i.status === 'completed').length * 120)
      + (allOwned.filter((i) => (i.personalRating || i.rating) > 0).length * 30)
      + Math.round(totalHours * 5);
    const level = Math.floor(xp / 200) + 1;

    return { completed, playing, completionRate, totalHours, avgRating, level };
  }, [relevantItems, items]);

  const handleRouletteClick = () => {
    if (onRoulette) {
      onRoulette();
      return;
    }
    const backlogItems = relevantItems.filter((i) => i.status === 'backlog' || i.status === 'wishlist');
    if (backlogItems.length === 0) return;
    const randomPick = backlogItems[Math.floor(Math.random() * backlogItems.length)];
    openModal('itemDetails', randomPick);
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8 sm:mb-12">
      {/* 1. Progress */}
      <div className={`group bg-[#0d090b]/90 backdrop-blur-sm border rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
        isCinema ? 'border-rose-900/35 hover:border-rose-400/50' : 'border-indigo-900/35 hover:border-indigo-400/50'
      }`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase text-gray-400">
            {isCinema ? t('card_progress_cinema') : t('card_progress')}
          </span>
          {isCinema ? <Film className="w-4 h-4 text-rose-400" /> : <Gamepad2 className="w-4 h-4 text-indigo-400" />}
        </div>
        <div>
          <div className="flex items-baseline gap-1.5 mb-2">
            <span className="text-2xl sm:text-3xl font-bold text-white">{stats.completionRate}%</span>
            <span className="text-xs text-gray-500">
              ({stats.completed} {isCinema ? t('card_watched_sub') : t('card_completed_sub')})
            </span>
          </div>
          <div className="w-full h-1.5 bg-black/50 rounded-full overflow-hidden">
            <div
              style={{ width: `${stats.completionRate}%` }}
              className={`h-full rounded-full ${isCinema ? 'bg-rose-500' : 'bg-indigo-500'}`}
            />
          </div>
        </div>
      </div>

      {/* 2. Activity */}
      <div className="group bg-[#0c0b09]/90 backdrop-blur-sm border border-amber-900/35 hover:border-amber-400/50 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase text-gray-400">{t('card_activity')}</span>
          <Flame className="w-4 h-4 text-amber-400" />
        </div>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-2xl sm:text-3xl font-bold text-white">{stats.playing}</div>
            <div className="text-xs text-gray-500">{t('card_playing_sub')}</div>
          </div>
          <div className="text-right">
            <div className="text-sm sm:text-lg font-semibold text-amber-200">
              {stats.totalHours} {t('hours_short')}
            </div>
            <div className="text-[11px] text-gray-500">
              {isCinema ? t('card_watched_sub') : t('card_hours_sub')}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Taste & Rank */}
      <div
        onClick={() => openModal('profile')}
        className="group cursor-pointer bg-[#0b090e]/90 backdrop-blur-sm border border-purple-900/35 hover:border-purple-400/50 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase text-gray-400">
            {isCinema ? t('card_taste_cinema') : t('card_rank')}
          </span>
          <Award className="w-4 h-4 text-purple-400" />
        </div>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-2xl sm:text-3xl font-bold text-white">
              {stats.avgRating}<span className="text-xs text-gray-500">/10</span>
            </div>
            <div className="text-xs text-gray-500">{t('card_avg_sub')}</div>
          </div>
          <div className="text-right">
            <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
              LVL {stats.level}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Roulette */}
      <button
        onClick={handleRouletteClick}
        className={`group border rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between text-left transition-all duration-300 hover:-translate-y-1 ${
          isCinema
            ? 'bg-[#0d090c]/90 border-rose-900/40 hover:border-rose-400/60'
            : 'bg-[#0a0c14]/90 border-indigo-900/40 hover:border-indigo-400/60'
        }`}
      >
        <div className="flex items-center justify-between w-full mb-2">
          <span className="text-xs font-semibold uppercase text-gray-400">
            {isCinema ? t('card_roulette_cinema_top') : t('card_roulette_top')}
          </span>
          <Dices className={`w-4 h-4 ${isCinema ? 'text-rose-400' : 'text-indigo-400'}`} />
        </div>
        <div>
          <div className="text-base sm:text-xl font-bold text-white">
            {isCinema ? t('card_roulette_cinema_title') : t('card_roulette_title')}
          </div>
          <p className="text-xs text-gray-500">
            {isCinema ? t('card_roulette_cinema_sub') : t('card_roulette_sub')}
          </p>
        </div>
      </button>
    </div>
  );
}

