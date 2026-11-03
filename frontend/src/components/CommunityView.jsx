// frontend/src/components/CommunityView.jsx
import {
  Gamepad2, Film, Flame, Users, Star, Clock, Plus, Heart,
  Sparkles, Trophy, Layers, Trash2, MessageCircle, MessageSquareQuote,
  Check, Crown
} from 'lucide-react';
import LiveSearch from './LiveSearch';
import { useTranslation } from '../i18n';
import { renderUserAvatar } from './HomeNavbar';
import {
  DEFAULT_CINEMA_TRENDS,
  PLAYLIST_THEMES,
  getRatingColorStyles
} from '../constants/homeData';

export default function CommunityView({
  communityTab,
  setCommunityTab,
  handleAddGame,
  communityHits,
  cinemaHits,
  fetchTop100Movies,
  newReleases,
  filteredPlaylists,
  setPlCategory,
  setIsPlaylistModalOpen,
  profile,
  handleLikePlaylist,
  handleDeletePlaylist,
  handleCreateDiscussion,
  newTopicTag,
  setNewTopicTag,
  newTopicTitle,
  setNewTopicTitle,
  newTopicBody,
  setNewTopicBody,
  filteredDiscussions,
  handleLikeDiscussion,
  replyTexts,
  setReplyTexts,
  handleReplyDiscussion,
  filteredFeedItems,
  handleToggleLike,
  isLoadingLeaderboard,
  leaderboard
}) {
  const { t } = useTranslation();

  const activeHits = Array.isArray(communityTab === 'games' ? communityHits : cinemaHits)
    ? (communityTab === 'games' ? communityHits : cinemaHits)
    : [];

  const activeReleases = communityTab === 'movies'
    ? DEFAULT_CINEMA_TRENDS
    : (Array.isArray(newReleases) ? newReleases : []);

  return (
    <div className="space-y-12">
      <header className="text-center max-w-2xl mx-auto px-2">
        <div className="inline-flex items-center bg-[#0b0b12] p-1.5 rounded-full border border-white/10 mb-5 gap-1">
          <button
            onClick={() => setCommunityTab('games')}
            className={`px-5 py-2 rounded-full text-xs font-extrabold flex items-center gap-2 transition-all ${
              communityTab === 'games' ? 'bg-indigo-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Gamepad2 className="w-4 h-4" /><span>Спільнота Ігор</span>
          </button>
          <button
            onClick={() => setCommunityTab('movies')}
            className={`px-5 py-2 rounded-full text-xs font-extrabold flex items-center gap-2 transition-all ${
              communityTab === 'movies' ? 'bg-rose-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Film className="w-4 h-4" /><span>Спільнота Кіно</span>
          </button>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-2">
          {communityTab === 'movies' ? 'Спільнота Кіноманів' : t('comm_title')}
        </h1>
        <p className="text-gray-400 text-xs sm:text-base">
          {communityTab === 'movies'
            ? 'Жива аналітика переглядів, світові кінохіти, авторські кіноплейлисти, обговорення та Зал слави'
            : t('comm_sub')}
        </p>
      </header>

      <LiveSearch onAddGame={handleAddGame} mode={communityTab === 'movies' ? 'movies' : 'games'} />

      {activeHits.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4 px-1 flex-wrap gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <Flame className={`w-5 h-5 ${communityTab === 'movies' ? 'text-rose-400' : 'text-emerald-400'}`} />
              <span>{communityTab === 'movies' ? 'Вибір кіноспільноти' : t('comm_live_analytics')}</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {activeHits.map((hit, idx) => (
              <div
                key={idx}
                className="group bg-[#0b0b10] border border-white/[0.08] hover:border-emerald-400/50 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 shadow-lg"
              >
                <div className="relative aspect-[3/4] bg-black overflow-hidden">
                  <img
                    src={hit.imageUrl || 'https://via.placeholder.com/300x400/1a1a1a/ffffff?text=Cover'}
                    alt={hit.title}
                    onError={(e) => {
                      if (e.target.src.includes('library_600x900.jpg')) {
                        e.target.src = e.target.src.replace('library_600x900.jpg', 'header.jpg');
                      }
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2 left-2 bg-black/85 border border-emerald-400/40 px-2 py-0.5 rounded-lg text-[10px] font-bold text-emerald-300 flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    <span>{hit.playersCount} {t('comm_players_count')}</span>
                  </div>
                  {hit.avgCommunityRating && (
                    <div className="absolute top-2 right-2 bg-indigo-600/95 px-2 py-0.5 rounded-lg text-[10px] font-extrabold text-white flex items-center gap-0.5">
                      <Star className="w-2.5 h-2.5 text-amber-300 fill-amber-300" />
                      <span>{hit.avgCommunityRating}</span>
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 right-2 bg-black/85 backdrop-blur-sm border border-white/10 px-2 py-1 rounded-lg flex items-center justify-between text-[10px] text-gray-200">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-indigo-400" />
                      {hit.totalHours} {t('hours_short')}
                    </span>
                    {hit.playingNowCount > 0 && <span className="text-emerald-400 font-bold">● {hit.playingNowCount} актив.</span>}
                  </div>
                </div>
                <div className="p-3 flex flex-col flex-1">
                  <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1 mb-2" title={hit.title}>{hit.title}</h4>
                  <div className="mt-auto flex gap-1.5">
                    <button
                      onClick={() => handleAddGame(hit, 'backlog')}
                      className="flex-1 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500 text-indigo-200 hover:text-white border border-indigo-400/30 text-[10px] font-bold flex items-center justify-center gap-1 transition-all"
                    >
                      <Plus className="w-3 h-3" /> {communityTab === 'movies' ? t('st_m_backlog') : t('tab_backlog')}
                    </button>
                    <button
                      onClick={() => handleAddGame(hit, 'wishlist')}
                      className="p-1.5 rounded-xl bg-pink-500/15 hover:bg-pink-500 text-pink-300 hover:text-white border border-pink-400/30 transition-all"
                      title={t('to_wishlist')}
                    >
                      <Heart className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex items-center justify-between mb-4 px-1 flex-wrap gap-2">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>{communityTab === 'movies' ? 'Культові кінохіти та Тренди світового кіно' : t('comm_new_releases')}</span>
          </h2>
          {communityTab === 'movies' && (
            <button
              onClick={fetchTop100Movies}
              className="px-4 py-1.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg transition-all"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-300" /><span>Відкрити весь Топ-100 фільмів</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {activeReleases.map((tg, idx) => (
            <div
              key={tg.rawgId || tg.title || idx}
              className="group bg-[#0b0b10] border border-white/[0.08] hover:border-indigo-400/40 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1"
            >
              <div className="relative aspect-[3/4] bg-black overflow-hidden">
                <img src={tg.imageUrl} alt={tg.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                {tg.metacritic && (
                  <div className="absolute top-2 right-2 bg-black/85 border border-white/15 px-2 py-0.5 rounded-lg text-[10px] font-bold text-emerald-400">
                    {tg.metacritic}
                  </div>
                )}
              </div>
              <div className="p-3 flex flex-col flex-1">
                <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1 mb-0.5">{tg.title}</h4>
                <p className="text-[10px] text-gray-400 mb-3 line-clamp-1">{tg.releaseYear} • {tg.genres?.join(', ')}</p>
                <div className="mt-auto flex gap-1.5">
                  <button
                    onClick={() => handleAddGame(tg, 'backlog')}
                    className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 transition-all border ${
                      communityTab === 'movies'
                        ? 'bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border-rose-400/30'
                        : 'bg-indigo-500/20 hover:bg-indigo-500 text-indigo-200 hover:text-white border-indigo-400/30'
                    }`}
                  >
                    <Plus className="w-3 h-3" /> {communityTab === 'movies' ? t('st_m_backlog') : t('tab_backlog')}
                  </button>
                  <button
                    onClick={() => handleAddGame(tg, 'wishlist')}
                    className="p-1.5 rounded-xl bg-pink-500/15 hover:bg-pink-500 text-pink-300 hover:text-white border border-pink-400/30 transition-all"
                    title={t('to_wishlist')}
                  >
                    <Heart className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-4 px-1 flex-wrap gap-3">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-purple-400" />
            <span>{communityTab === 'movies' ? 'Публічні Кіноплейлисти' : t('comm_playlists')} ({filteredPlaylists.length})</span>
          </h2>
          <button
            onClick={() => { setPlCategory(communityTab); setIsPlaylistModalOpen(true); }}
            className={`px-4 py-2 rounded-full text-white text-xs font-bold flex items-center gap-1.5 shadow-lg transition-all hover:-translate-y-0.5 ${
              communityTab === 'movies' ? 'bg-rose-600 hover:bg-rose-500' : 'bg-indigo-500 hover:bg-indigo-600'
            }`}
          >
            <Plus className="w-4 h-4" /><span>{t('comm_create_playlist')}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {filteredPlaylists.map(pl => {
            const themeCfg = PLAYLIST_THEMES[pl.theme] || PLAYLIST_THEMES.indigo;
            const curatorName = pl.user?.username || pl.curator || 'Геймер';
            const plOwnerId = pl.user?._id || pl.user;
            const isOwner = !pl.isDefault && Boolean(profile._id && plOwnerId && String(plOwnerId) === String(profile._id));
            const likesCount = Array.isArray(pl.likes) ? pl.likes.length : 0;

            return (
              <div
                key={pl._id}
                className={`bg-gradient-to-b ${themeCfg.gradient} border ${themeCfg.border} rounded-3xl p-5 flex flex-col justify-between transition-all`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {pl.user ? (
                        renderUserAvatar(pl.user.avatar, curatorName, 'w-5 h-5', 'w-2.5 h-2.5')
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      )}
                      <span className="text-[11px] font-bold text-indigo-300 truncate">{curatorName}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {!pl.isDefault && (
                        <button
                          onClick={() => handleLikePlaylist(pl._id)}
                          className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/40 hover:bg-pink-500/20 text-[11px] text-gray-300 hover:text-pink-300 border border-white/10 transition-all"
                        >
                          <Heart className={`w-3 h-3 ${likesCount > 0 ? 'text-pink-400 fill-pink-400' : ''}`} />
                          <span>{likesCount}</span>
                        </button>
                      )}
                      {isOwner && (
                        <button
                          onClick={() => handleDeletePlaylist(pl._id)}
                          className="p-1 rounded-lg bg-black/40 hover:bg-red-500/25 text-gray-400 hover:text-red-300 border border-white/10 transition-colors"
                          title="Видалити свій плейлист"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <h3 className="text-lg font-extrabold text-white mb-1">{pl.title}</h3>
                  {pl.desc && <p className="text-xs text-gray-400 mb-4 leading-relaxed">{pl.desc}</p>}
                </div>

                <div className="space-y-2 mt-2">
                  {(pl.games || []).map((g, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2 bg-black/45 border border-white/[0.07] p-2 rounded-xl">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={g.imageUrl || 'https://via.placeholder.com/60x80/1a1a1a/ffffff?text=Cover'}
                          alt={g.title}
                          onError={(e) => {
                            if (e.target.src.includes('library_600x900.jpg')) {
                              e.target.src = e.target.src.replace('library_600x900.jpg', 'header.jpg');
                            }
                          }}
                          className="w-9 h-12 object-cover rounded-lg shrink-0 bg-black"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{g.title}</div>
                          <div className="text-[10px] text-gray-400">
                            {g.releaseYear || 2024} {g.metacritic ? `• ★ ${g.metacritic}` : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleAddGame(g, 'wishlist')}
                          className="p-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500 text-pink-300 hover:text-white transition-colors"
                          title={t('to_wishlist')}
                        >
                          <Heart className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleAddGame(g, 'backlog')}
                          className="p-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500 text-indigo-300 hover:text-white transition-colors"
                          title="Додати у колекцію"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-[#0b0b10]/90 border border-white/[0.08] rounded-3xl p-5 sm:p-6 space-y-5">
        <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
          <MessageCircle className={`w-5 h-5 ${communityTab === 'movies' ? 'text-rose-400' : 'text-indigo-400'}`} />
          <span>{communityTab === 'movies' ? 'Обговорення фільмів, питання та рекомендації' : 'Обговорення ігор та поради спільноти'}</span>
        </h2>
        <form onSubmit={handleCreateDiscussion} className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {['Рекомендація', 'Питання по сюжету', 'Пошук на вечір', 'Враження'].map(tag => (
              <button
                type="button"
                key={tag}
                onClick={() => setNewTopicTag(tag)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-all ${
                  newTopicTag === tag
                    ? communityTab === 'movies'
                      ? 'bg-rose-500/25 text-rose-200 border-rose-400/50'
                      : 'bg-indigo-500/25 text-indigo-200 border-indigo-400/50'
                    : 'bg-white/5 text-gray-400 border-white/10'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
          <input
            type="text"
            required
            maxLength={150}
            value={newTopicTitle}
            onChange={(e) => setNewTopicTitle(e.target.value)}
            placeholder={communityTab === 'movies' ? 'Тема (наприклад: Порадьте крутий трилер на вечір)...' : 'Тема обговорення...'}
            className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white focus:outline-none"
          />
          <div className="flex gap-2">
            <input
              type="text"
              required
              maxLength={2000}
              value={newTopicBody}
              onChange={(e) => setNewTopicBody(e.target.value)}
              placeholder="Напиши своє питання або рекомендацію..."
              className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white focus:outline-none"
            />
            <button
              type="submit"
              className={`px-5 py-2 rounded-xl text-white text-xs font-bold shrink-0 ${
                communityTab === 'movies' ? 'bg-rose-600 hover:bg-rose-500' : 'bg-indigo-500 hover:bg-indigo-600'
              }`}
            >
              {t('btn_publish')}
            </button>
          </div>
        </form>

        {filteredDiscussions.length > 0 && (
          <div className="space-y-3">
            {filteredDiscussions.map(disc => (
              <div key={disc._id} className="bg-black/50 border border-white/[0.08] rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-amber-300 mr-2">{disc.tag}</span>
                    <span className="text-sm sm:text-base font-bold text-white">{disc.title}</span>
                    <p className="text-xs text-gray-300 mt-1">{disc.body}</p>
                    <div className="text-[11px] text-gray-500 mt-1.5">
                      Автор: <b className="text-indigo-300">{disc.user?.username || 'Геймер'}</b>
                    </div>
                  </div>
                  <button
                    onClick={() => handleLikeDiscussion(disc._id)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 hover:bg-pink-500/20 text-xs text-gray-300 border border-white/10"
                  >
                    <Heart className={`w-3.5 h-3.5 ${disc.likes?.length > 0 ? 'text-pink-400 fill-pink-400' : ''}`} />
                    <span>{disc.likes?.length || 0}</span>
                  </button>
                </div>
                {disc.replies?.length > 0 && (
                  <div className="pl-3 border-l-2 border-white/10 space-y-1.5">
                    {disc.replies.map((r, i) => (
                      <div key={i} className="text-xs text-gray-300">
                        <b className="text-rose-300">{r.username}:</b> {r.text}
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    maxLength={1000}
                    value={replyTexts[disc._id] || ''}
                    onChange={(e) => setReplyTexts(prev => ({ ...prev, [disc._id]: e.target.value }))}
                    placeholder="Написати відповідь..."
                    className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleReplyDiscussion(disc._id)}
                    className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white"
                  >
                    {t('btn_reply')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4 px-1">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <MessageSquareQuote className="w-5 h-5 text-indigo-400" />
            <span>{communityTab === 'movies' ? 'Останні кіновідгуки спільноти' : t('comm_reviews')}</span>
          </h2>
        </div>

        {filteredFeedItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFeedItems.map(feedItem => {
              const rStyle = getRatingColorStyles(feedItem.personalRating);
              const likesCount = Array.isArray(feedItem.likes) ? feedItem.likes.length : 0;

              return (
                <div
                  key={feedItem._id}
                  className="bg-[#0b0b10] border border-white/[0.08] hover:border-white/15 rounded-2xl p-4 flex gap-4 transition-all"
                >
                  <img
                    src={feedItem.imageUrl}
                    alt={feedItem.title}
                    onError={(e) => {
                      if (e.target.src.includes('library_600x900.jpg')) {
                        e.target.src = e.target.src.replace('library_600x900.jpg', 'header.jpg');
                      }
                    }}
                    className="w-20 h-28 object-cover rounded-xl border border-white/10 shrink-0 bg-black"
                  />
                  <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm sm:text-base text-white truncate">{feedItem.title}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          {renderUserAvatar(feedItem.user?.avatar, feedItem.user?.username, 'w-5 h-5', 'w-2.5 h-2.5')}
                          <span className="text-xs font-semibold text-indigo-300 truncate">{feedItem.user?.username || 'Геймер'}</span>
                        </div>
                      </div>
                      {feedItem.personalRating && (
                        <div style={{ backgroundColor: rStyle.color }} className="px-2.5 py-1 rounded-xl text-xs font-black text-black shrink-0 shadow-md">
                          {feedItem.personalRating}
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-300 line-clamp-3 mt-1.5 leading-relaxed">
                      {feedItem.comment || 'Оцінено без текстового коментаря.'}
                    </p>
                    <div className="mt-auto pt-3 flex items-center justify-between text-[11px] text-gray-400">
                      <span className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        {communityTab === 'movies' ? 'Переглянуто' : 'Зіграно'} {feedItem.playtime || 0} {t('hours_short')}
                      </span>
                      <button
                        onClick={() => handleToggleLike(feedItem._id)}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-pink-500/20 text-gray-300 hover:text-pink-300 border border-white/10 transition-all"
                      >
                        <Heart className={`w-3.5 h-3.5 ${likesCount > 0 ? 'text-pink-400 fill-pink-400' : ''}`} />
                        <span className="font-bold">{likesCount}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#0b0b10] border border-white/[0.06] rounded-2xl p-8 text-center text-sm text-gray-400">
            Поки що немає відгуків у цій категорії. Оціни будь-який тайтл, щоб твій відгук з'явився першим!
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4 px-1">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-400" />
            <span>{t('comm_leaderboard')}</span>
          </h2>
        </div>

        {isLoadingLeaderboard ? (
          <div className="py-12 text-center text-sm text-gray-400">Завантаження рейтингу...</div>
        ) : (
          <div className="space-y-2.5">
            {(Array.isArray(leaderboard) ? leaderboard : []).map((player, index) => {
              const rank = index + 1;
              const isCurrentUser = Boolean(profile._id && player._id && String(player._id) === String(profile._id));
              const isTop1 = rank === 1;
              const isTop2 = rank === 2;
              const isTop3 = rank === 3;

              return (
                <div
                  key={player._id || index}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                    isTop1
                      ? 'bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-[#0b0b10] border-amber-400/50 shadow-lg'
                      : isCurrentUser
                      ? 'bg-indigo-500/15 border-indigo-400/40'
                      : 'bg-[#0b0b10] border-white/[0.08]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
                        isTop1
                          ? 'bg-amber-400 text-black shadow-md shadow-amber-400/30'
                          : isTop2
                          ? 'bg-gray-300 text-black'
                          : isTop3
                          ? 'bg-amber-700 text-white'
                          : 'bg-white/5 text-gray-400 border border-white/10'
                      }`}
                    >
                      {isTop1 ? <Crown className="w-4 h-4 fill-current" /> : `#${rank}`}
                    </div>

                    {renderUserAvatar(player.avatar, player.username, 'w-10 h-10', 'w-5 h-5')}

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm sm:text-base text-white truncate">{player.username}</span>
                        {isTop1 && (
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                            Топ-1 Легенда
                          </span>
                        )}
                        {isCurrentUser && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200">
                            Ти
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-gray-400 truncate">
                        {player.customTitle} • {player.totalGames} тайтлів ({player.completedGames} завершено) • {player.totalHours} {t('hours_short')}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className={`inline-block text-xs sm:text-sm font-extrabold px-3 py-1 rounded-xl border ${
                        isTop1 ? 'bg-amber-400/20 text-amber-300 border-amber-400/40' : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                      }`}
                    >
                      LVL {player.level}
                    </div>
                    <div className="text-[10px] text-gray-500 mt-1 font-mono">{player.xp} XP</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}