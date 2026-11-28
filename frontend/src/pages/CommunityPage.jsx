// frontend/src/pages/CommunityPage.jsx
import { useState, useEffect, useMemo } from 'react';
import {
  Gamepad2, Film, Flame, Users, Star, Clock, Plus, Heart,
  Sparkles, Trophy, Layers, Trash2, MessageCircle,
  MessageSquareQuote, Check, Crown,
} from 'lucide-react';
import LiveSearch from '../components/LiveSearch.jsx';
import MediaCover from '../components/MediaCover.jsx';
import { renderUserAvatar } from '../utils/renderUserAvatar.jsx';
import { useTranslation } from '../i18n.js';
import useCommunityStore from '../store/useCommunityStore.js';
import useAuthStore from '../store/useAuthStore.js';
import useUiStore from '../store/useUiStore.js';
import {
  DEFAULT_PLAYLISTS,
  DEFAULT_CINEMA_TRENDS,
  PLAYLIST_THEMES,
  getRatingColorStyles,
} from '../constants/homeData.js';
import { addItemToLibrary } from '../utils/collectionUtils.js';

export default function CommunityPage() {
  const { t } = useTranslation();
  const { profile } = useAuthStore();
  const { communityTab, setCommunityTab, openModal } = useUiStore();
  const {
    feed,
    communityHits,
    cinemaHits,
    newReleases,
    playlists,
    discussions,
    leaderboard,
    isLoadingLeaderboard,
    fetchFeed,
    toggleFeedLike,
    fetchTrending,
    fetchPlaylists,
    likePlaylist,
    fetchDiscussions,
    createDiscussion,
    replyDiscussion,
    likeDiscussion,
    fetchLeaderboard,
  } = useCommunityStore();

  const [newTopicTag, setNewTopicTag] = useState('Рекомендація');
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicBody, setNewTopicBody] = useState('');
  const [replyTexts, setReplyTexts] = useState({});
  const [isPublishingTopic, setIsPublishingTopic] = useState(false);

  useEffect(() => {
    fetchFeed();
    fetchTrending();
    fetchPlaylists();
    fetchDiscussions();
    fetchLeaderboard();
  }, [fetchFeed, fetchTrending, fetchPlaylists, fetchDiscussions, fetchLeaderboard]);

  const isMovies = communityTab === 'movies';
  const activeHits = isMovies ? cinemaHits : communityHits;
  const activeReleases = isMovies ? DEFAULT_CINEMA_TRENDS : newReleases;

  const filteredPlaylists = useMemo(
    () => [...playlists, ...DEFAULT_PLAYLISTS].filter((p) => (p.category || 'games') === communityTab),
    [playlists, communityTab]
  );

  const filteredDiscussions = useMemo(
    () => discussions.filter((d) => (d.category || 'movies') === communityTab),
    [discussions, communityTab]
  );

  const filteredFeedItems = useMemo(
    () =>
      feed.filter((f) =>
        isMovies ? f.mediaType && f.mediaType !== 'game' : !f.mediaType || f.mediaType === 'game'
      ),
    [feed, isMovies]
  );

  const handleAddItem = async (itemData, requestedStatus) => {
    const created = await addItemToLibrary(itemData, requestedStatus, {
      defaultMediaType: isMovies ? 'movie' : 'game',
    });
    if (created) {
      fetchFeed();
      fetchTrending();
      fetchLeaderboard();
    }
  };

  const handleCreateDiscussion = async (e) => {
    e.preventDefault();
    if (!newTopicTitle.trim() || !newTopicBody.trim() || isPublishingTopic) return;
    setIsPublishingTopic(true);
    try {
      await createDiscussion({
        title: newTopicTitle.trim(),
        body: newTopicBody.trim(),
        tag: newTopicTag,
        category: communityTab,
      });
      setNewTopicTitle('');
      setNewTopicBody('');
    } catch (err) {
      console.error('Помилка створення обговорення:', err);
    } finally {
      setIsPublishingTopic(false);
    }
  };

  const handleReply = async (discId) => {
    const text = (replyTexts[discId] || '').trim();
    if (!text) return;
    const updated = await replyDiscussion(discId, text);
    if (updated) {
      setReplyTexts((prev) => ({ ...prev, [discId]: '' }));
    }
  };

  const handleRequestDeletePlaylist = (pl) => {
    openModal('deleteConfirm', {
      id: pl._id,
      title: pl.title,
      entity: 'playlist',
    });
  };

  return (
    <div className="space-y-12">
      <header className="text-center max-w-2xl mx-auto px-2">
        <div className="inline-flex items-center bg-[#0b0b12] p-1.5 rounded-full border border-white/10 mb-5 gap-1">
          <button
            type="button"
            onClick={() => setCommunityTab('games')}
            className={`px-4 sm:px-5 py-2 rounded-full text-xs font-extrabold flex items-center gap-2 transition-all active:scale-95 ${
              !isMovies ? 'bg-indigo-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>Спільнота Ігор</span>
          </button>
          <button
            type="button"
            onClick={() => setCommunityTab('movies')}
            className={`px-4 sm:px-5 py-2 rounded-full text-xs font-extrabold flex items-center gap-2 transition-all active:scale-95 ${
              isMovies ? 'bg-rose-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Film className="w-4 h-4" />
            <span>Спільнота Кіно</span>
          </button>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-2">
          {isMovies ? 'Спільнота Кіноманів' : t('comm_title')}
        </h1>
        <p className="text-gray-400 text-xs sm:text-base">
          {isMovies
            ? 'Жива аналітика переглядів, світові кінохіти, авторські кіноплейлисти, обговорення та Зал слави'
            : t('comm_sub')}
        </p>
      </header>

      <LiveSearch onAddGame={handleAddItem} mode={isMovies ? 'movies' : 'games'} />

      {activeHits.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4 px-1 flex-wrap gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <Flame className={`w-5 h-5 ${isMovies ? 'text-rose-400' : 'text-emerald-400'}`} />
              <span>{isMovies ? 'Вибір кіноспільноти' : t('comm_live_analytics')}</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {activeHits.map((hit, idx) => (
              <div
                key={hit._id || hit.title || idx}
                className="group bg-[#0b0b10] border border-white/[0.08] hover:border-emerald-400/50 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 sm:hover:-translate-y-1 shadow-lg"
              >
                <div className="relative aspect-[3/4] bg-black overflow-hidden">
                  <MediaCover
                    src={hit.imageUrl}
                    alt={hit.title}
                    type={isMovies ? 'movie' : 'game'}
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
                    {hit.playingNowCount > 0 && (
                      <span className="text-emerald-400 font-bold">● {hit.playingNowCount} актив.</span>
                    )}
                  </div>
                </div>
                <div className="p-3 flex flex-col flex-1">
                  <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1 mb-2" title={hit.title}>
                    {hit.title}
                  </h4>
                  <div className="mt-auto flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAddItem(hit, 'backlog')}
                      className="flex-1 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500 active:bg-indigo-500 active:scale-95 text-indigo-200 hover:text-white border border-indigo-400/30 text-[10px] font-bold flex items-center justify-center gap-1 transition-all"
                    >
                      <Plus className="w-3 h-3" /> {isMovies ? t('st_m_backlog') : t('tab_backlog')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddItem(hit, 'wishlist')}
                      className="p-1.5 rounded-xl bg-pink-500/15 hover:bg-pink-500 active:bg-pink-500 active:scale-90 text-pink-300 hover:text-white border border-pink-400/30 transition-all"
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
            <span>{isMovies ? 'Культові кінохіти та Тренди світового кіно' : t('comm_new_releases')}</span>
          </h2>
          {isMovies && (
            <button
              type="button"
              onClick={() => openModal('top100')}
              className="px-4 py-1.5 rounded-full bg-rose-600 hover:bg-rose-500 active:scale-95 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg transition-all"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-300" />
              <span>Відкрити весь Топ-100 фільмів</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {activeReleases.map((tg, idx) => (
            <div
              key={tg.rawgId || tg.title || idx}
              className="group bg-[#0b0b10] border border-white/[0.08] hover:border-indigo-400/40 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 sm:hover:-translate-y-1"
            >
              <div className="relative aspect-[3/4] bg-black overflow-hidden">
                <MediaCover
                  src={tg.imageUrl}
                  alt={tg.title}
                  type={isMovies ? 'movie' : 'game'}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {tg.metacritic && (
                  <div className="absolute top-2 right-2 bg-black/85 border border-white/15 px-2 py-0.5 rounded-lg text-[10px] font-bold text-emerald-400">
                    {tg.metacritic}
                  </div>
                )}
              </div>
              <div className="p-3 flex flex-col flex-1">
                <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1 mb-0.5">{tg.title}</h4>
                <p className="text-[10px] text-gray-400 mb-3 line-clamp-1">
                  {tg.releaseYear} • {tg.genres?.join(', ')}
                </p>
                <div className="mt-auto flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAddItem(tg, 'backlog')}
                    className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 transition-all active:scale-95 border ${
                      isMovies
                        ? 'bg-rose-500/20 hover:bg-rose-500 active:bg-rose-500 text-rose-200 hover:text-white border-rose-400/30'
                        : 'bg-indigo-500/20 hover:bg-indigo-500 active:bg-indigo-500 text-indigo-200 hover:text-white border-indigo-400/30'
                    }`}
                  >
                    <Plus className="w-3 h-3" /> {isMovies ? t('st_m_backlog') : t('tab_backlog')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddItem(tg, 'wishlist')}
                    className="p-1.5 rounded-xl bg-pink-500/15 hover:bg-pink-500 active:bg-pink-500 active:scale-90 text-pink-300 hover:text-white border border-pink-400/30 transition-all"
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
            <span>
              {isMovies ? 'Публічні Кіноплейлисти' : t('comm_playlists')} ({filteredPlaylists.length})
            </span>
          </h2>
          <button
            type="button"
            onClick={() => openModal('playlist', { category: communityTab })}
            className={`px-4 py-2 rounded-full text-white text-xs font-bold flex items-center gap-1.5 shadow-lg transition-all sm:hover:-translate-y-0.5 active:scale-95 ${
              isMovies ? 'bg-rose-600 hover:bg-rose-500' : 'bg-indigo-500 hover:bg-indigo-600'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{t('comm_create_playlist')}</span>
          </button>
        </div>

        {filteredPlaylists.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {filteredPlaylists.map((pl) => {
              const themeCfg = PLAYLIST_THEMES[pl.theme] || PLAYLIST_THEMES.indigo;
              const curatorName = pl.user?.username || pl.curator || 'Геймер';
              const plOwnerId = pl.user?._id || pl.user;
              const isOwner =
                !pl.isDefault &&
                Boolean(profile._id && plOwnerId && String(plOwnerId) === String(profile._id));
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
                            type="button"
                            onClick={() => likePlaylist(pl._id)}
                            className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/40 hover:bg-pink-500/20 active:scale-90 text-[11px] text-gray-300 hover:text-pink-300 border border-white/10 transition-all"
                          >
                            <Heart className={`w-3 h-3 ${likesCount > 0 ? 'text-pink-400 fill-pink-400' : ''}`} />
                            <span>{likesCount}</span>
                          </button>
                        )}
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => handleRequestDeletePlaylist(pl)}
                            className="p-1 rounded-lg bg-black/40 hover:bg-red-500/25 active:scale-90 text-gray-400 hover:text-red-300 border border-white/10 transition-all"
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
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 bg-black/45 border border-white/[0.07] p-2 rounded-xl"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-12 rounded-lg shrink-0 bg-black overflow-hidden">
                            <MediaCover src={g.imageUrl} alt={g.title} type={isMovies ? 'movie' : 'game'} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{g.title}</div>
                            <div className="text-[10px] text-gray-400">
                              {g.releaseYear || 2024} {g.metacritic ? `• ★ ${g.metacritic}` : ''}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleAddItem(g, 'wishlist')}
                            className="p-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500 active:scale-90 text-pink-300 hover:text-white transition-all"
                            title={t('to_wishlist')}
                          >
                            <Heart className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddItem(g, 'backlog')}
                            className="p-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500 active:scale-90 text-indigo-300 hover:text-white transition-all"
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
        ) : (
          <div className="bg-[#0b0b10] border border-white/[0.06] rounded-2xl p-8 text-center">
            <p className="text-sm font-bold text-gray-300 mb-1">{t('empty_playlists_title')}</p>
            <p className="text-xs text-gray-500">{t('empty_playlists_desc')}</p>
          </div>
        )}
      </section>

      <section className="bg-[#0b0b10]/90 border border-white/[0.08] rounded-3xl p-4 sm:p-6 space-y-5">
        <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
          <MessageCircle className={`w-5 h-5 shrink-0 ${isMovies ? 'text-rose-400' : 'text-indigo-400'}`} />
          <span>
            {isMovies ? 'Обговорення фільмів, питання та рекомендації' : 'Обговорення ігор та поради спільноти'}
          </span>
        </h2>

        <form onSubmit={handleCreateDiscussion} className="bg-black/40 border border-white/10 rounded-2xl p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {['Рекомендація', 'Питання по сюжету', 'Пошук на вечір', 'Враження'].map((tag) => (
              <button
                type="button"
                key={tag}
                onClick={() => setNewTopicTag(tag)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-all active:scale-95 ${
                  newTopicTag === tag
                    ? isMovies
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
            placeholder={isMovies ? 'Тема (наприклад: Порадьте крутий трилер на вечір)...' : 'Тема обговорення...'}
            className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500/50"
          />
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              required
              maxLength={2000}
              value={newTopicBody}
              onChange={(e) => setNewTopicBody(e.target.value)}
              placeholder="Напиши своє питання або рекомендацію..."
              className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500/50"
            />
            <button
              type="submit"
              disabled={isPublishingTopic}
              className={`w-full sm:w-auto px-5 py-2.5 sm:py-2 rounded-xl text-white text-xs font-bold shrink-0 disabled:opacity-50 active:scale-[0.97] transition-all ${
                isMovies ? 'bg-rose-600 hover:bg-rose-500' : 'bg-indigo-500 hover:bg-indigo-600'
              }`}
            >
              {t('btn_publish')}
            </button>
          </div>
        </form>

        {filteredDiscussions.length > 0 ? (
          <div className="space-y-3">
            {filteredDiscussions.map((disc) => (
              <div key={disc._id} className="bg-black/50 border border-white/[0.08] rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-amber-300 mr-2">
                      {disc.tag}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-white">{disc.title}</span>
                    <p className="text-xs text-gray-300 mt-1">{disc.body}</p>
                    <div className="text-[11px] text-gray-500 mt-1.5">
                      Автор: <b className="text-indigo-300">{disc.user?.username || 'Геймер'}</b>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => likeDiscussion(disc._id)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 hover:bg-pink-500/20 active:scale-90 text-xs text-gray-300 border border-white/10 transition-all shrink-0"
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
                    onChange={(e) => setReplyTexts((prev) => ({ ...prev, [disc._id]: e.target.value }))}
                    placeholder="Написати відповідь..."
                    className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleReply(disc._id)}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-xs font-bold text-white transition-all shrink-0"
                  >
                    {t('btn_reply')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center">
            <p className="text-sm font-bold text-gray-300 mb-1">{t('empty_discussions_title')}</p>
            <p className="text-xs text-gray-500">{t('empty_discussions_desc')}</p>
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4 px-1">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <MessageSquareQuote className="w-5 h-5 text-indigo-400" />
            <span>{isMovies ? 'Останні кіновідгуки спільноти' : t('comm_reviews')}</span>
          </h2>
        </div>

        {filteredFeedItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFeedItems.map((feedItem) => {
              const rStyle = getRatingColorStyles(feedItem.personalRating);
              const likesCount = Array.isArray(feedItem.likes) ? feedItem.likes.length : 0;

              return (
                <div
                  key={feedItem._id}
                  className="bg-[#0b0b10] border border-white/[0.08] hover:border-white/15 rounded-2xl p-4 flex gap-4 transition-all"
                >
                  <div className="w-20 h-28 rounded-xl border border-white/10 shrink-0 bg-black overflow-hidden">
                    <MediaCover src={feedItem.imageUrl} alt={feedItem.title} type={isMovies ? 'movie' : 'game'} />
                  </div>
                  <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm sm:text-base text-white truncate">{feedItem.title}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          {renderUserAvatar(feedItem.user?.avatar, feedItem.user?.username, 'w-5 h-5', 'w-2.5 h-2.5')}
                          <span className="text-xs font-semibold text-indigo-300 truncate">
                            {feedItem.user?.username || 'Геймер'}
                          </span>
                        </div>
                      </div>
                      {feedItem.personalRating && (
                        <div
                          style={{ backgroundColor: rStyle.color }}
                          className="px-2.5 py-1 rounded-xl text-xs font-black text-black shrink-0 shadow-md"
                        >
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
                        {isMovies ? 'Переглянуто' : 'Зіграно'} {feedItem.playtime || 0} {t('hours_short')}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleFeedLike(feedItem._id)}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-pink-500/20 active:scale-90 text-gray-300 hover:text-pink-300 border border-white/10 transition-all"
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
          <div className="bg-[#0b0b10] border border-white/[0.06] rounded-2xl p-8 text-center">
            <p className="text-sm font-bold text-gray-300 mb-1">{t('empty_feed_title')}</p>
            <p className="text-xs text-gray-500">{t('empty_feed_desc')}</p>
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
          <div className="space-y-2.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 rounded-2xl bg-[#0b0b10] border border-white/[0.06] animate-pulse" />
            ))}
          </div>
        ) : leaderboard.length > 0 ? (
          <div className="space-y-2.5">
            {leaderboard.map((player, index) => {
              const rank = index + 1;
              const isCurrentUser = Boolean(
                profile._id && player._id && String(player._id) === String(profile._id)
              );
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
                        isTop1
                          ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                          : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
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
        ) : (
          <div className="bg-[#0b0b10] border border-white/[0.06] rounded-2xl p-8 text-center">
            <p className="text-sm font-bold text-gray-300 mb-1">{t('empty_leaderboard_title')}</p>
            <p className="text-xs text-gray-500">{t('empty_leaderboard_desc')}</p>
          </div>
        )}
      </section>
    </div>
  );
}