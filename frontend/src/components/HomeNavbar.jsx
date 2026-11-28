// frontend/src/components/HomeNavbar.jsx
import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Gamepad2,
  Users,
  Film,
  SlidersHorizontal,
  Bot,
  LayoutGrid,
  RefreshCw,
  LogOut,
  Menu,
  X,
  Square,
  Globe,
} from 'lucide-react';
import { useTranslation } from '../i18n.js';
import useAuthStore from '../store/useAuthStore.js';
import useItemsStore from '../store/useItemsStore.js';
import useFilterStore from '../store/useFilterStore.js';
import useUiStore from '../store/useUiStore.js';
import { ACCENT_THEMES } from '../constants/homeData.js';
import { isGameItem, computeGameStats } from '../utils/collectionUtils.js';
import { renderUserAvatar } from '../utils/renderUserAvatar.jsx';

export function LiveSessionTimer({ activeSession, onStop }) {
  const { t } = useTranslation();
  const [fallbackStart] = useState(() => Date.now());
  const startMs = activeSession?.startedAt || activeSession?.startTime || fallbackStart;

  const [elapsedSeconds, setElapsedSeconds] = useState(() =>
    activeSession ? Math.max(0, Math.floor((Date.now() - startMs) / 1000)) : 0
  );

  useEffect(() => {
    if (!activeSession) return undefined;
    const interval = setInterval(() => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeSession, startMs]);

  if (!activeSession) return null;

  const formatTimer = (sec) =>
    [Math.floor(sec / 3600), Math.floor((sec % 3600) / 60), sec % 60]
      .map((v) => String(v).padStart(2, '0'))
      .join(':');

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      className="fixed bottom-[88px] lg:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] bg-[#11121c]/95 backdrop-blur-xl border border-indigo-400/50 rounded-full px-4 sm:px-5 py-2.5 shadow-2xl shadow-indigo-500/25 flex items-center gap-3 sm:gap-4"
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
        <span className="text-xs font-bold text-white max-w-[110px] sm:max-w-[240px] truncate">
          {activeSession.title}
        </span>
      </div>
      <span className="font-mono text-xs sm:text-sm font-black text-indigo-300 bg-black/50 px-2.5 sm:px-3 py-1 rounded-full border border-white/10 shrink-0">
        {formatTimer(elapsedSeconds)}
      </span>
      <button
        type="button"
        onClick={() => onStop(elapsedSeconds)}
        className="px-3 sm:px-3.5 py-1.5 rounded-full bg-red-500 hover:bg-red-600 active:scale-95 text-white text-xs font-extrabold flex items-center gap-1.5 transition-all shrink-0"
      >
        <Square className="w-3 h-3 fill-current" />
        <span>{t('btn_stop')}</span>
      </button>
    </motion.div>
  );
}

export function SteamPromoBanner({ showSteamPromo, steamSynced, onClose, onOpenSteam }) {
  return (
    <AnimatePresence>
      {showSteamPromo && !steamSynced && (
        <motion.div
          initial={{ opacity: 0, x: -40, y: 20 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: -40 }}
          className="fixed bottom-[88px] left-4 right-4 lg:right-auto lg:bottom-6 lg:left-6 z-50 lg:max-w-sm bg-[#11121c]/95 backdrop-blur-xl border border-indigo-400/50 rounded-3xl p-4 shadow-2xl shadow-indigo-500/20 flex items-start gap-3.5"
        >
          <div className="p-2.5 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 shrink-0 mt-0.5">
            <RefreshCw className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-300">
                Рекомендація
              </span>
              <button type="button" onClick={onClose} className="text-gray-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-200 mt-1 leading-relaxed">
              Привʼяжи свій акаунт <b>Steam</b>, щоб за пару секунд імпортувати всі свої ігри та награні години автоматично!
            </p>
            <button
              type="button"
              onClick={onOpenSteam}
              className="mt-2.5 px-4 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 active:scale-95 text-white text-xs font-bold transition-all"
            >
              Синхронізувати Steam →
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function HomeNavbar({ isCinemaView = false }) {
  const { t, lang, changeLanguage } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const { username, profile, logout } = useAuthStore();
  const { items } = useItemsStore();
  const { genre, year, mediaType, search, sortBy } = useFilterStore();
  const { setCommunityTab, openModal } = useUiStore();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const gameItems = useMemo(() => items.filter(isGameItem), [items]);
  const stats = useMemo(() => computeGameStats(gameItems, items), [gameItems, items]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (genre !== 'all') count += 1;
    if (year !== 'all') count += 1;
    if (mediaType !== 'all') count += 1;
    if (sortBy !== 'default') count += 1;
    if (search.trim() !== '') count += 1;
    return count;
  }, [genre, year, mediaType, sortBy, search]);

  const activeAccent =
    ACCENT_THEMES.find((item) => item.id === profile.accentColor) || ACCENT_THEMES[0];

  const isGamesRoute = location.pathname.startsWith('/games');
  const isCinemaRoute = location.pathname.startsWith('/cinema');
  const isCommunityRoute = location.pathname.startsWith('/community');
  const isTierRoute = location.pathname.startsWith('/tier-list');
  const isProfileRoute = location.pathname.startsWith('/profile');

  const handleOpenCommunity = () => {
    setCommunityTab(isCinemaRoute ? 'movies' : 'games');
    navigate('/community');
    setIsMobileMenuOpen(false);
  };

  const handleOpenProfile = () => {
    navigate('/profile', { state: { tab: isCinemaView ? 'movies' : 'games' } });
    setIsMobileMenuOpen(false);
  };

  const handleOpenTierList = () => {
    navigate('/tier-list', { state: { mode: isCinemaView ? 'movies' : 'games' } });
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderAvatar = (sizeClass = 'w-7 h-7', iconClass = 'w-3.5 h-3.5') =>
    renderUserAvatar(profile.avatar, username, sizeClass, iconClass);

  return (
    <>
      <nav className="flex items-center justify-between mb-6 sm:mb-12 gap-3">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/games')}
            className="group flex items-center gap-3 text-left active:scale-95 transition-transform"
          >
            <div
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-lg border border-white/20 transition-all ${
                isCinemaView
                  ? 'from-rose-500 to-amber-600'
                  : 'from-indigo-500 to-purple-600'
              }`}
            >
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <span className="text-lg sm:text-xl font-bold tracking-tight text-white">
              Backlogger
            </span>
          </button>

          <div className="hidden lg:flex items-center bg-[#0b0b12]/90 backdrop-blur-md p-1.5 rounded-full border border-white/10 ml-2 gap-1">
            <button
              type="button"
              onClick={() => navigate('/games')}
              className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
                isGamesRoute
                  ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-400/40 shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>{t('nav_library')}</span>
            </button>
            <button
              type="button"
              onClick={handleOpenCommunity}
              className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
                isCommunityRoute
                  ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-400/40 shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{t('nav_community')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/cinema')}
              className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
                isCinemaRoute
                  ? 'bg-rose-500/25 text-rose-200 border border-rose-400/40 shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Film className="w-3.5 h-3.5 text-rose-400" />
              <span>{t('nav_movies')}</span>
            </button>
          </div>
        </div>

        <div className="hidden md:flex items-start justify-end gap-2.5 ml-auto shrink-0">
          {(isGamesRoute || isCinemaRoute) && (
            <button
              type="button"
              onClick={() => openModal('filter')}
              className={`group flex items-center gap-2 bg-[#0b0b12]/90 border px-4 py-2.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] active:scale-95 ${
                activeFiltersCount > 0
                  ? isCinemaView
                    ? 'border-rose-400/60 text-rose-200 bg-rose-500/15'
                    : 'border-indigo-400/60 text-indigo-200 bg-indigo-500/15'
                  : 'border-white/10 text-gray-200 hover:border-cyan-400/45 hover:text-cyan-200 hover:bg-cyan-500/10'
              }`}
            >
              <SlidersHorizontal
                className={`w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-90 ${
                  isCinemaView ? 'text-rose-400' : 'text-cyan-400'
                }`}
              />
              <span>{t('nav_filters')}</span>
              {activeFiltersCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                    isCinemaView ? 'bg-rose-500 text-white' : 'bg-indigo-500 text-white'
                  }`}
                >
                  {activeFiltersCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => openModal('ai', { mode: isCinemaView ? 'movies' : 'games' })}
            className={`group flex items-center gap-2 bg-[#0b0b12]/90 border border-white/10 px-4 py-2.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] active:scale-95 ${
              isCinemaView
                ? 'text-rose-300 hover:text-rose-100 hover:border-rose-400/45 hover:bg-rose-500/15'
                : 'text-purple-300 hover:text-purple-100 hover:border-purple-400/45 hover:bg-purple-500/15'
            }`}
          >
            <Bot className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
            <span>{isCinemaView ? t('nav_ai_cinema') : t('nav_ai')}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenTierList}
            className={`group flex items-center gap-2 border px-4 py-2.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] active:scale-95 ${
              isTierRoute
                ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                : 'bg-[#0b0b12]/90 hover:bg-amber-500/15 text-amber-200 border-white/10 hover:border-amber-400/45'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-6 transition-transform" />
            <span>{t('nav_tier')}</span>
          </button>

          <button
            type="button"
            onClick={() => openModal('steam')}
            className={`group flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] active:scale-95 border ${
              profile.steamSynced
                ? 'bg-[#0b0b12]/90 hover:bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-[#0b0b12]/90 hover:bg-indigo-500/15 text-indigo-300 border-white/10'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
            <span>{profile.steamSynced ? t('nav_steam') : t('nav_steam_sync')}</span>
          </button>

          <div className="flex flex-col items-end gap-1.5">
            <div
              className={`flex items-center gap-3 bg-[#0b0b12]/90 p-1.5 pl-2.5 pr-4 rounded-full border transition-all hover:border-white/30 ${
                isProfileRoute ? 'border-white/40 bg-white/[0.06]' : activeAccent.ring
              }`}
            >
              <button
                type="button"
                onClick={handleOpenProfile}
                className="flex items-center gap-2 text-left"
              >
                {renderAvatar('w-7 h-7', 'w-3.5 h-3.5')}
                <span className="text-sm font-bold text-white">
                  {username || 'Геймер'}
                </span>
                <span
                  className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${activeAccent.badge}`}
                >
                  LVL {stats.level}
                </span>
              </button>
              <div className="w-px h-4 bg-white/10" />
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs text-gray-400 hover:text-red-400"
                title={t('nav_logout')}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center bg-[#0b0b12]/90 p-0.5 px-1 rounded-full border border-white/10 shadow-sm mr-1">
              {[
                { code: 'uk', label: 'UA' },
                { code: 'en', label: 'EN' },
                { code: 'ru', label: 'RU' },
              ].map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => changeLanguage(l.code)}
                  className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold transition-all ${
                    lang === l.code
                      ? 'bg-indigo-500 text-white'
                      : 'text-gray-500 hover:text-white'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.93 }}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden flex items-center gap-2 bg-[#0b0b12] border border-white/10 pl-2 pr-3 py-1.5 rounded-2xl text-gray-200 active:border-white/30"
        >
          {renderAvatar('w-6 h-6', 'w-3 h-3')}
          <span className="text-xs font-bold text-white max-w-[90px] truncate">{username}</span>
          {activeFiltersCount > 0 && !isMobileMenuOpen && (
            <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
          )}
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </motion.button>
      </nav>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -12, height: 0 }}
            className="md:hidden overflow-hidden mb-6"
          >
            <div className="bg-[#0b0b12]/95 backdrop-blur-xl border border-white/15 rounded-3xl p-4 space-y-3 shadow-2xl">
              <div className="grid grid-cols-2 gap-2">
                {(isGamesRoute || isCinemaRoute) && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openModal('filter');
                    }}
                    className={`py-2.5 px-3 rounded-2xl text-xs font-semibold border flex items-center justify-center gap-1.5 active:scale-95 transition-transform ${
                      activeFiltersCount > 0
                        ? 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40'
                        : 'bg-white/5 text-cyan-300 border-white/10'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>{t('nav_filters')}</span>
                    {activeFiltersCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-indigo-500 text-white text-[10px] font-black">
                        {activeFiltersCount}
                      </span>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleOpenTierList}
                  className={`py-2.5 px-3 rounded-2xl text-xs font-semibold border flex items-center justify-center gap-1.5 active:scale-95 transition-transform ${
                    isTierRoute
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                      : 'bg-white/5 text-amber-200 border-white/10'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t('nav_tier')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    openModal('steam');
                  }}
                  className="py-2.5 px-3 rounded-2xl text-xs font-semibold bg-white/5 text-emerald-300 border border-white/10 flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{profile.steamSynced ? t('nav_steam') : 'Steam'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    openModal('ai', { mode: isCinemaView ? 'movies' : 'games' });
                  }}
                  className="py-2.5 px-3 rounded-2xl text-xs font-semibold bg-white/5 text-purple-300 border border-white/10 flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>{isCinemaView ? t('nav_ai_cinema') : t('nav_ai')}</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                <div className="flex items-center gap-1.5 bg-black/50 p-1 rounded-full border border-white/10">
                  <Globe className="w-3.5 h-3.5 text-gray-400 ml-1.5" />
                  {[
                    { code: 'uk', label: 'UA' },
                    { code: 'en', label: 'EN' },
                    { code: 'ru', label: 'RU' },
                  ].map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => changeLanguage(l.code)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold transition-all active:scale-95 ${
                        lang === l.code
                          ? 'bg-indigo-500 text-white'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3.5 py-2 rounded-2xl text-xs font-bold bg-red-500/10 text-red-300 border border-red-500/20 flex items-center gap-1.5 active:scale-95 transition-transform"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t('nav_logout')}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}