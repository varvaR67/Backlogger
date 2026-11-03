// frontend/src/components/HomeViews.jsx
import {
  Film, Trophy, MessageCircle, Flame, Award, Dices, Star,
  Trash2, Clock, Play, ExternalLink
} from 'lucide-react';
import LiveSearch from './LiveSearch';
import { useTranslation } from '../i18n';
import { getRatingColorStyles } from '../constants/homeData';

export function CinemaView({
  fetchTop100Movies,
  setCommunityTab,
  setActiveView,
  handleAddGame,
  movieStats,
  openProfileWithTab,
  unlockedMovieCount,
  movieAchievements,
  startRoulette,
  movieFilterTabs,
  movieFilter,
  setMovieFilter,
  filteredMovieItems,
  openGameDetails,
  handleDeleteGame,
  handleIncrementEpisode,
  handleUpdateStatus
}) {
  const { t } = useTranslation();

  return (
    <>
      <header className="mb-7 sm:mb-9 text-center max-w-2xl mx-auto px-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-300 text-xs font-bold mb-3">
          <Film className="w-3.5 h-3.5 text-rose-400" /><span>Backlogger Cinema</span>
        </div>
        <h1 className="text-3xl sm:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-rose-100 to-rose-300/65 mb-2">
          {t('movies_title')}
        </h1>
        <p className="text-gray-400 text-xs sm:text-lg mb-4">{t('movies_sub')}</p>
        <div className="flex items-center justify-center gap-2.5 flex-wrap">
          <button
            onClick={fetchTop100Movies}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-rose-600 to-amber-600 hover:opacity-95 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-rose-500/20 transition-all hover:scale-105"
          >
            <Trophy className="w-3.5 h-3.5" /><span>Відкрити Плейлист Топ-100 популярних фільмів</span>
          </button>
          <button
            onClick={() => { setCommunityTab('movies'); setActiveView('community'); }}
            className="px-4 py-2 rounded-full bg-white/[0.05] hover:bg-white/10 border border-white/15 text-rose-200 text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <MessageCircle className="w-3.5 h-3.5 text-rose-400" /><span>Спільнота Кіно →</span>
          </button>
        </div>
      </header>

      <LiveSearch onAddGame={handleAddGame} mode="movies" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8 sm:mb-12">
        <div className="group cursor-default bg-[#0d090b]/90 backdrop-blur-sm hover:bg-gradient-to-br hover:from-rose-950/80 hover:via-[#1a0d12] hover:to-[#0d090b] border border-rose-900/35 hover:border-rose-400/55 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-rose-200">{t('card_progress_cinema')}</span>
            <Film className="w-4 h-4 text-rose-400" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5 mb-2">
              <span className="text-2xl sm:text-3xl font-bold text-white group-hover:text-rose-300">{movieStats.completionRate}%</span>
              <span className="text-xs text-gray-500">({movieStats.completed} {t('card_watched_sub')})</span>
            </div>
            <div className="w-full h-1.5 bg-black/50 rounded-full overflow-hidden">
              <div style={{ width: `${movieStats.completionRate}%` }} className="h-full bg-rose-500 rounded-full" />
            </div>
          </div>
        </div>

        <div className="group cursor-default bg-[#0c0b09]/90 backdrop-blur-sm hover:bg-gradient-to-br hover:from-amber-950/80 hover:via-[#1a140b] hover:to-[#0d0b08] border border-amber-900/35 hover:border-amber-400/55 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-amber-200">{t('card_activity')}</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white group-hover:text-amber-300">{movieStats.playing}</div>
              <div className="text-xs text-gray-500">{t('card_playing_sub')}</div>
            </div>
            <div className="text-right">
              <div className="text-sm sm:text-lg font-semibold text-amber-200">{movieStats.totalHours} {t('hours_short')}</div>
              <div className="text-[11px] text-gray-500">{t('card_watched_sub')}</div>
            </div>
          </div>
        </div>

        <div
          onClick={() => openProfileWithTab('movies')}
          className="group cursor-pointer bg-[#0b090e]/90 backdrop-blur-sm hover:bg-gradient-to-br hover:from-purple-950/80 hover:via-[#181022] hover:to-[#0c0910] border border-purple-900/35 hover:border-purple-400/55 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-purple-200">{t('card_taste_cinema')}</span>
            <Award className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white group-hover:text-purple-300">
                {movieStats.avgRating}<span className="text-xs text-gray-500">/10</span>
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
          onClick={startRoulette}
          className="group bg-[#0d090c]/90 backdrop-blur-sm hover:bg-gradient-to-br hover:from-rose-950/85 hover:via-[#1f1018] hover:to-[#0d090c] border border-rose-900/40 hover:border-rose-400/60 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between text-left transition-all duration-300 hover:-translate-y-1.5"
        >
          <div className="flex items-center justify-between w-full mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-rose-200">{t('card_roulette_cinema_top')}</span>
            <Dices className="w-4 h-4 text-rose-400" />
          </div>
          <div>
            <div className="text-base sm:text-xl font-bold text-white group-hover:text-rose-300">{t('card_roulette_cinema_title')}</div>
            <p className="text-xs text-gray-500">{t('card_roulette_cinema_sub')}</p>
          </div>
        </button>
      </div>

      <div className="flex justify-center mb-7 sm:mb-10">
        <div className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex bg-[#0b0b10]/90 p-1.5 rounded-2xl border border-white/[0.08] gap-1">
          {movieFilterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setMovieFilter(tab.id)}
              className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 ${
                movieFilter === tab.id
                  ? 'bg-rose-500/20 text-white border border-rose-400/35'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5">{tab.count}</span>
            </button>
          ))}
        </div>
      </div>

      {filteredMovieItems.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-6">
          {filteredMovieItems.map(item => {
            const isWishlistItem = item.status === 'wishlist';
            const isSeriesOrAnime = item.mediaType === 'series' || item.mediaType === 'anime';
            const ratingStyle = getRatingColorStyles(item.personalRating);
            const typeBadge =
              item.mediaType === 'anime'
                ? { label: t('type_anime'), cls: 'bg-purple-500/90 text-white' }
                : item.mediaType === 'series'
                ? { label: t('type_series'), cls: 'bg-amber-500/90 text-black font-black' }
                : { label: t('type_movie'), cls: 'bg-rose-500/90 text-white' };

            return (
              <div
                key={item._id}
                onClick={() => openGameDetails(item)}
                className="group cursor-pointer bg-[#0b0b10] border border-white/[0.07] hover:border-rose-400/35 rounded-2xl sm:rounded-3xl overflow-hidden sm:hover:-translate-y-1.5 transition-all shadow-lg flex flex-col relative"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-[#0b0b10]">
                  <img
                    src={item.imageUrl || 'https://via.placeholder.com/300x400/1a1a1a/ffffff?text=Poster'}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2.5 right-2.5 flex flex-col gap-1 items-end z-30">
                    <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-lg shadow-md ${typeBadge.cls}`}>
                      {typeBadge.label}
                    </span>
                    {item.personalRating && (
                      <div style={{ borderColor: ratingStyle.color }} className="bg-[#09090d]/95 border px-2 py-0.5 rounded-lg flex items-center gap-1 shadow-md">
                        <Star className="w-2.5 h-2.5 fill-current" style={{ color: ratingStyle.color }} />
                        <span className="text-[10px] font-extrabold" style={{ color: ratingStyle.color }}>{item.personalRating}/10</span>
                      </div>
                    )}
                  </div>
                  <div className="absolute top-2.5 left-2.5 z-30">
                    <button
                      onClick={(e) => handleDeleteGame(e, item._id, item.title)}
                      className="opacity-90 sm:opacity-0 group-hover:opacity-100 bg-[#09090d]/95 hover:bg-red-500 text-gray-200 hover:text-white border border-white/15 p-1.5 rounded-xl transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="absolute bottom-5 left-2.5 right-2.5 flex items-center justify-between text-[10px] z-30 pointer-events-none">
                    <span className="flex items-center gap-1 bg-[#09090d]/95 text-white font-semibold px-2.5 py-1 rounded-full border border-white/20">
                      <Clock className="w-3 h-3 text-rose-400" />
                      {item.playtime > 0 ? `${item.playtime} ${t('hours_short')}` : `${item.runtimeMinutes || 125} ${t('min_short')}`}
                    </span>
                  </div>
                </div>
                <div className="p-3 sm:p-4 pt-3 -mt-3 flex flex-col flex-1 bg-[#0b0b10] relative z-20">
                  <h3 className="font-bold text-sm sm:text-base text-white mb-0.5 line-clamp-1 group-hover:text-rose-300">{item.title}</h3>
                  <p className="text-[11px] text-gray-400 mb-2.5 line-clamp-1">
                    {item.releaseYear ? `${item.releaseYear} • ` : ''}{item.genres?.join(', ') || 'Кіно'}
                  </p>
                  {isSeriesOrAnime && !isWishlistItem ? (
                    <div onClick={(e) => e.stopPropagation()} className="mb-2.5 bg-white/[0.03] border border-white/[0.08] rounded-xl p-2 flex items-center justify-between gap-1.5">
                      <span className="text-[10px] text-gray-300 font-medium truncate">
                        <b className="text-amber-300">{item.currentSeason || 1} сез</b> • {item.currentEpisode || 0}{item.totalEpisodes ? `/${item.totalEpisodes}` : ''} сер
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleIncrementEpisode(e, item)}
                        className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white text-[10px] font-extrabold"
                      >
                        {t('plus_one_ep')}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); openGameDetails(item); }}
                      className="w-full mb-2.5 py-1.5 px-2.5 rounded-xl bg-white/[0.03] hover:bg-rose-500/20 border border-white/[0.07] text-[10px] text-gray-300 flex items-center justify-between"
                    >
                      <span>{t('btn_rate_movie')}</span><span className="text-rose-400 font-bold">+</span>
                    </button>
                  )}
                  <div onClick={(e) => e.stopPropagation()} className="mt-auto grid grid-cols-4 bg-black/60 rounded-xl p-0.5 border border-white/[0.07] gap-0.5">
                    {[
                      { id: 'backlog', label: t('st_m_backlog') },
                      { id: 'playing', label: t('st_m_playing') },
                      { id: 'paused', label: t('st_paused') },
                      { id: 'completed', label: t('st_m_completed') }
                    ].map(st => (
                      <button
                        key={st.id}
                        onClick={(e) => handleUpdateStatus(e, item._id, st.id, item.title)}
                        className={`py-1 text-[8px] sm:text-[9px] font-bold rounded-lg truncate ${
                          item.status === st.id ? 'bg-rose-500/30 text-rose-200 border border-rose-400/30' : 'text-gray-500 hover:text-gray-300'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-14 px-4 bg-[#0b0b10] border border-white/[0.06] rounded-3xl">
          <p className="text-gray-300 text-base font-bold mb-1">{t('empty_cat')}</p>
          <p className="text-gray-500 text-xs mb-5">Відкрий наш готовий каталог зі 100 найкращих фільмів світу!</p>
          <button
            onClick={fetchTop100Movies}
            className="px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold inline-flex items-center gap-2"
          >
            <Trophy className="w-4 h-4" /><span>Відкрити Топ-100 популярних фільмів</span>
          </button>
        </div>
      )}
    </>
  );
}

export function LibraryView({
  handleAddGame,
  stats,
  openProfileWithTab,
  unlockedCount,
  achievements,
  startRoulette,
  filterTabs,
  filter,
  setFilter,
  filteredItems,
  getSteamLinks,
  openGameDetails,
  handleDeleteGame,
  startLiveSession,
  handleUpdateStatus
}) {
  const { t } = useTranslation();

  return (
    <>
      <header className="mb-7 sm:mb-10 text-center max-w-2xl mx-auto px-2">
        <h1 className="text-3xl sm:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-white/95 to-white/55 mb-2">
          {t('hero_title')}
        </h1>
        <p className="text-gray-400 text-xs sm:text-lg">{t('hero_sub')}</p>
      </header>

      <LiveSearch onAddGame={handleAddGame} mode="games" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8 sm:mb-12">
        <div className="group cursor-default bg-[#0a0c0b]/90 backdrop-blur-sm hover:bg-gradient-to-br hover:from-emerald-950/85 hover:via-[#0d1914] hover:to-[#090d0b] border border-emerald-900/35 hover:border-emerald-400/60 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-emerald-200">{t('card_progress')}</span>
            <Trophy className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5 mb-2">
              <span className="text-2xl sm:text-3xl font-bold text-white group-hover:text-emerald-300">{stats.completionRate}%</span>
              <span className="text-xs text-gray-500">({stats.completed} {t('card_completed_sub')})</span>
            </div>
            <div className="w-full h-1.5 bg-black/50 rounded-full overflow-hidden">
              <div style={{ width: `${stats.completionRate}%` }} className="h-full bg-emerald-500 rounded-full" />
            </div>
          </div>
        </div>

        <div className="group cursor-default bg-[#0c0b09]/90 backdrop-blur-sm hover:bg-gradient-to-br hover:from-amber-950/85 hover:via-[#1a140b] hover:to-[#0d0b08] border border-amber-900/35 hover:border-amber-400/60 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-amber-200">{t('card_activity')}</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white group-hover:text-amber-300">{stats.playing}</div>
              <div className="text-xs text-gray-500">{t('card_playing_sub')}</div>
            </div>
            <div className="text-right">
              <div className="text-sm sm:text-lg font-semibold text-amber-200">{stats.totalHours} {t('hours_short')}</div>
              <div className="text-[11px] text-gray-500">{t('card_hours_sub')}</div>
            </div>
          </div>
        </div>

        <div
          onClick={() => openProfileWithTab('games')}
          className="group cursor-pointer bg-[#0b090e]/90 backdrop-blur-sm hover:bg-gradient-to-br hover:from-purple-950/85 hover:via-[#181022] hover:to-[#0c0910] border border-purple-900/35 hover:border-purple-400/60 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-purple-200">{t('card_rank')}</span>
            <Award className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white group-hover:text-purple-300">
                {stats.avgRating}<span className="text-xs text-gray-500">/10</span>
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
          onClick={startRoulette}
          className="group bg-[#090a10]/90 backdrop-blur-sm hover:bg-gradient-to-br hover:from-indigo-950/90 hover:via-[#12142b] hover:to-[#090a10] border border-indigo-900/40 hover:border-indigo-400/65 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between text-left transition-all duration-300 hover:-translate-y-1.5"
        >
          <div className="flex items-center justify-between w-full mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400 group-hover:text-indigo-200">{t('card_roulette_top')}</span>
            <Dices className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <div className="text-base sm:text-xl font-bold text-white group-hover:text-indigo-300">{t('card_roulette_title')}</div>
            <p className="text-xs text-gray-500">{t('card_roulette_sub')}</p>
          </div>
        </button>
      </div>

      <div className="flex justify-center mb-7 sm:mb-10">
        <div className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex bg-[#0b0b10]/90 p-1.5 rounded-2xl border border-white/[0.08] gap-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 ${
                filter === tab.id ? 'bg-white/[0.09] text-white border border-white/15' : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5">{tab.count}</span>
            </button>
          ))}
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-6">
          {filteredItems.map(item => {
            const isOwnedSteamGame = Boolean(item.steamAppId) || Number(item.playtime) > 0;
            const isWishlistItem = item.status === 'wishlist' && !isOwnedSteamGame;
            const steamLinks = getSteamLinks(item);
            const ratingStyle = getRatingColorStyles(item.personalRating);

            return (
              <div
                key={item._id}
                onClick={() => openGameDetails(item)}
                className="group cursor-pointer bg-[#0b0b10] border border-white/[0.07] hover:border-white/25 rounded-2xl sm:rounded-3xl overflow-hidden sm:hover:-translate-y-1.5 transition-all shadow-lg flex flex-col relative"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-[#0b0b10]">
                  <img
                    src={item.imageUrl || 'https://via.placeholder.com/300x400/1a1a1a/ffffff?text=Game'}
                    alt={item.title}
                    loading="lazy"
                    onError={(e) => {
                      if (e.target.src.includes('library_600x900.jpg')) {
                        e.target.src = e.target.src.replace('library_600x900.jpg', 'header.jpg');
                      }
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2.5 right-2.5 flex flex-col gap-1 items-end z-30">
                    {item.metacritic && (
                      <div className="bg-[#09090d]/95 border border-white/15 px-2 py-0.5 rounded-lg text-[10px] font-bold text-emerald-400">
                        {item.metacritic}
                      </div>
                    )}
                    {item.personalRating && (
                      <div style={{ borderColor: ratingStyle.color }} className="bg-[#09090d]/95 border px-2 py-0.5 rounded-lg flex items-center gap-1">
                        <Star className="w-2.5 h-2.5 fill-current" style={{ color: ratingStyle.color }} />
                        <span className="text-[10px] font-extrabold" style={{ color: ratingStyle.color }}>{item.personalRating}/10</span>
                      </div>
                    )}
                  </div>
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1 z-30">
                    <button
                      onClick={(e) => handleDeleteGame(e, item._id, item.title)}
                      className="opacity-90 sm:opacity-0 group-hover:opacity-100 bg-[#09090d]/95 hover:bg-red-500 text-gray-200 hover:text-white border border-white/15 p-1.5 rounded-xl transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    {!isWishlistItem && (
                      <button
                        onClick={(e) => startLiveSession(e, item)}
                        className="opacity-90 sm:opacity-0 group-hover:opacity-100 bg-[#09090d]/95 hover:bg-indigo-500 text-gray-200 hover:text-white border border-white/15 p-1.5 rounded-xl transition-opacity"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                      </button>
                    )}
                    <a
                      href={steamLinks.webUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="opacity-90 sm:opacity-0 group-hover:opacity-100 bg-[#09090d]/95 hover:bg-blue-600 text-blue-300 hover:text-white border border-white/15 p-1.5 rounded-xl transition-opacity"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <div className="absolute bottom-5 left-2.5 right-2.5 flex items-center justify-between text-[10px] z-30 pointer-events-none">
                    <span className="flex items-center gap-1.5 bg-[#09090d]/95 text-white font-semibold px-2.5 py-1 rounded-full border border-white/20">
                      <Clock className="w-3 h-3 text-indigo-400" />{item.playtime || 0} {t('hours_short')}
                    </span>
                  </div>
                </div>
                <div className="p-3 sm:p-4 pt-3 -mt-3 flex flex-col flex-1 bg-[#0b0b10] relative z-20">
                  <h3 className="font-bold text-sm sm:text-base text-white mb-0.5 line-clamp-1 group-hover:text-indigo-300">{item.title}</h3>
                  <p className="text-[11px] text-gray-400 mb-2.5 line-clamp-1">
                    {item.releaseYear ? `${item.releaseYear} • ` : ''}{item.genres?.join(', ') || 'Гра'}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); openGameDetails(item); }}
                    className="w-full mb-2.5 py-1.5 px-2.5 rounded-xl bg-white/[0.03] hover:bg-indigo-500/20 border border-white/[0.07] text-[10px] text-gray-300 flex items-center justify-between"
                  >
                    <span>{t('btn_rate_time')}</span><span className="text-indigo-400 font-bold">+</span>
                  </button>
                  <div onClick={(e) => e.stopPropagation()} className="mt-auto grid grid-cols-4 bg-black/60 rounded-xl p-0.5 border border-white/[0.07] gap-0.5">
                    {[
                      { id: 'backlog', label: t('st_backlog') },
                      { id: 'playing', label: t('st_playing') },
                      { id: 'paused', label: t('st_paused') },
                      { id: 'completed', label: t('st_completed') }
                    ].map(st => {
                      const currentSt = (item.status === 'wishlist' && isOwnedSteamGame) ? 'playing' : item.status;
                      return (
                        <button
                          key={st.id}
                          onClick={(e) => handleUpdateStatus(e, item._id, st.id, item.title)}
                          className={`py-1 text-[8px] sm:text-[9px] font-bold rounded-lg truncate ${
                            currentSt === st.id ? 'bg-indigo-500/30 text-indigo-200 border border-indigo-400/30' : 'text-gray-500 hover:text-gray-300'
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-[#0b0b10] border border-white/[0.06] rounded-3xl">
          <p className="text-gray-400 text-base font-medium">{t('empty_cat')}</p>
        </div>
      )}
    </>
  );
}