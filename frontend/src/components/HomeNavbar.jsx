// frontend/src/components/HomeNavbar.jsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Gamepad2, Users, Film, SlidersHorizontal, Bot,
  LayoutGrid, RefreshCw, LogOut, Menu, X, Square
} from 'lucide-react';
import { useTranslation } from '../i18n';
import { AVATAR_PRESETS, isSafeAvatarUrl } from '../constants/homeData';

export function renderUserAvatar(avatarVal, nameVal, sizeClass = 'w-7 h-7', iconClass = 'w-3.5 h-3.5') {
  if (isSafeAvatarUrl(avatarVal)) {
    return (
      <img
        src={avatarVal}
        alt={nameVal}
        referrerPolicy="no-referrer"
        className={`${sizeClass} rounded-full object-cover border border-white/20 shrink-0`}
      />
    );
  }
  const preset = AVATAR_PRESETS.find(p => p.id === avatarVal) || AVATAR_PRESETS[0];
  const IconComp = preset.icon;
  return (
    <div className={`${sizeClass} rounded-full bg-gradient-to-tr ${preset.gradient} flex items-center justify-center border border-white/25 shadow-sm shrink-0`}>
      <IconComp className={`${iconClass} text-white`} />
    </div>
  );
}

export function LiveSessionTimer({ activeSession, onStop }) {
  const { t } = useTranslation();
  const [elapsedSeconds, setElapsedSeconds] = useState(() =>
    activeSession ? Math.max(0, Math.floor((Date.now() - activeSession.startTime) / 1000)) : 0
  );

  useEffect(() => {
    if (!activeSession) return;
    setElapsedSeconds(Math.max(0, Math.floor((Date.now() - activeSession.startTime) / 1000)));
    const interval = setInterval(() => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - activeSession.startTime) / 1000)));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeSession]);

  if (!activeSession) return null;

  const formatTimer = (sec) =>
    [Math.floor(sec / 3600), Math.floor((sec % 3600) / 60), sec % 60]
      .map(v => String(v).padStart(2, '0'))
      .join(':');

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#11121c]/95 backdrop-blur-xl border border-indigo-400/50 rounded-full px-5 py-2.5 shadow-2xl shadow-indigo-500/25 flex items-center gap-4"
    >
      <div className="flex items-center gap-2.5">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
        <span className="text-xs font-bold text-white max-w-[160px] sm:max-w-[240px] truncate">
          {activeSession.title}
        </span>
      </div>
      <span className="font-mono text-sm font-black text-indigo-300 bg-black/50 px-3 py-1 rounded-full border border-white/10">
        {formatTimer(elapsedSeconds)}
      </span>
      <button
        type="button"
        onClick={() => onStop(elapsedSeconds)}
        className="px-3.5 py-1.5 rounded-full bg-red-500 hover:bg-red-600 text-white text-xs font-extrabold flex items-center gap-1.5 transition-all"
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
          className="fixed bottom-6 left-6 z-50 max-w-sm bg-[#11121c]/95 backdrop-blur-xl border border-indigo-400/50 rounded-3xl p-4 shadow-2xl shadow-indigo-500/20 flex items-start gap-3.5"
        >
          <div className="p-2.5 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 shrink-0 mt-0.5">
            <RefreshCw className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-300">Рекомендація</span>
              <button onClick={onClose} className="text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-gray-200 mt-1 leading-relaxed">
              Прив'яжи свій акаунт <b>Steam</b>, щоб за пару секунд імпортувати всі свої ігри та награні години автоматично!
            </p>
            <button
              onClick={onOpenSteam}
              className="mt-2.5 px-4 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold transition-all"
            >
              Синхронізувати Steam →
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function HomeNavbar({
  activeView,
  setActiveView,
  setCommunityTab,
  isCinemaView,
  activeFiltersCount,
  setIsFilterModalOpen,
  setIsAiOpen,
  setIsTierListOpen,
  setIsSteamModalOpen,
  profile,
  activeAccent,
  openProfileWithTab,
  username,
  stats,
  onLogout
}) {
  const { t, lang, changeLanguage, setLang } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLanguageSwitch = (code) => {
    if (typeof changeLanguage === 'function') changeLanguage(code);
    else if (typeof setLang === 'function') setLang(code);
  };

  const renderAvatar = (sizeClass = 'w-7 h-7', iconClass = 'w-3.5 h-3.5') =>
    renderUserAvatar(profile.avatar, username, sizeClass, iconClass);

  return (
    <>
      <nav className="flex items-start sm:items-center justify-between mb-8 sm:mb-12 gap-3">
        <div className="flex items-center gap-3 shrink-0">
          <button onClick={() => setActiveView('library')} className="group flex items-center gap-3 text-left">
            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-lg border border-white/20 transition-all ${isCinemaView ? 'from-rose-500 to-amber-600' : 'from-indigo-500 to-purple-600'}`}>
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <span className="text-lg sm:text-xl font-bold tracking-tight text-white">Backlogger</span>
          </button>

          <div className="hidden lg:flex items-center bg-[#0b0b12]/90 backdrop-blur-md p-1.5 rounded-full border border-white/10 ml-2 gap-1">
            <button
              onClick={() => setActiveView('library')}
              className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${activeView === 'library' ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-400/40 shadow-sm' : 'text-gray-400 hover:text-white'}`}
            >
              <Gamepad2 className="w-3.5 h-3.5" /><span>{t('nav_library')}</span>
            </button>
            <button
              onClick={() => { setCommunityTab(activeView === 'movies' ? 'movies' : 'games'); setActiveView('community'); }}
              className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${activeView === 'community' ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-400/40 shadow-sm' : 'text-gray-400 hover:text-white'}`}
            >
              <Users className="w-3.5 h-3.5" /><span>{t('nav_community')}</span>
            </button>
            <button
              onClick={() => setActiveView('movies')}
              className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${activeView === 'movies' ? 'bg-rose-500/25 text-rose-200 border border-rose-400/40 shadow-sm' : 'text-gray-400 hover:text-white'}`}
            >
              <Film className="w-3.5 h-3.5 text-rose-400" /><span>{t('nav_movies')}</span>
            </button>
          </div>
        </div>

        <div className="hidden md:flex items-start justify-end gap-2.5 ml-auto shrink-0">
          <button
            onClick={() => setIsFilterModalOpen(true)}
            className={`group flex items-center gap-2 bg-[#0b0b12]/90 border px-4 py-2.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] ${
              activeFiltersCount > 0
                ? isCinemaView
                  ? 'border-rose-400/60 text-rose-200 bg-rose-500/15'
                  : 'border-indigo-400/60 text-indigo-200 bg-indigo-500/15'
                : 'border-white/10 text-gray-200 hover:border-cyan-400/45 hover:text-cyan-200 hover:bg-cyan-500/10'
            }`}
          >
            <SlidersHorizontal className={`w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-90 ${isCinemaView ? 'text-rose-400' : 'text-cyan-400'}`} />
            <span>{t('nav_filters')}</span>
            {activeFiltersCount > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${isCinemaView ? 'bg-rose-500 text-white' : 'bg-indigo-500 text-white'}`}>
                {activeFiltersCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setIsAiOpen(true)}
            className={`group flex items-center gap-2 bg-[#0b0b12]/90 border border-white/10 px-4 py-2.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] ${
              isCinemaView
                ? 'text-rose-300 hover:text-rose-100 hover:border-rose-400/45 hover:bg-rose-500/15'
                : 'text-purple-300 hover:text-purple-100 hover:border-purple-400/45 hover:bg-purple-500/15'
            }`}
          >
            <Bot className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
            <span>{isCinemaView ? t('nav_ai_cinema') : t('nav_ai')}</span>
          </button>

          <button
            onClick={() => setIsTierListOpen(true)}
            className="group flex items-center gap-2 bg-[#0b0b12]/90 hover:bg-amber-500/15 text-amber-200 border border-white/10 hover:border-amber-400/45 px-4 py-2.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03]"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-6 transition-transform" />
            <span>{t('nav_tier')}</span>
          </button>

          <button
            onClick={() => setIsSteamModalOpen(true)}
            className={`group flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] border ${
              profile.steamSynced
                ? 'bg-[#0b0b12]/90 hover:bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-[#0b0b12]/90 hover:bg-indigo-500/15 text-indigo-300 border-white/10'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
            <span>{profile.steamSynced ? t('nav_steam') : t('nav_steam_sync')}</span>
          </button>

          <div className="flex flex-col items-end gap-1.5">
            <div className={`flex items-center gap-3 bg-[#0b0b12]/90 p-1.5 pl-2.5 pr-4 rounded-full border ${activeAccent.ring} transition-all hover:border-white/30`}>
              <button onClick={() => openProfileWithTab()} className="flex items-center gap-2 text-left">
                {renderAvatar('w-7 h-7', 'w-3.5 h-3.5')}
                <span className="text-sm font-bold text-white">{username || 'Геймер'}</span>
                <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${activeAccent.badge}`}>LVL {stats.level}</span>
              </button>
              <div className="w-px h-4 bg-white/10" />
              <button onClick={onLogout} className="text-xs text-gray-400 hover:text-red-400" title={t('nav_logout')}>
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center bg-[#0b0b12]/90 p-0.5 px-1 rounded-full border border-white/10 shadow-sm mr-1">
              {[
                { code: 'uk', label: 'UA' },
                { code: 'en', label: 'EN' },
                { code: 'ru', label: 'RU' }
              ].map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => handleLanguageSwitch(l.code)}
                  className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold transition-all ${
                    lang === l.code ? 'bg-indigo-500 text-white' : 'text-gray-500 hover:text-white'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden flex items-center gap-2 bg-[#0b0b12] border border-white/10 pl-2 pr-3 py-1.5 rounded-2xl text-gray-200"
        >
          {renderAvatar('w-6 h-6', 'w-3 h-3')}
          <span className="text-xs font-bold text-white">{username}</span>
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -16, height: 0 }}
            className="md:hidden overflow-hidden mb-6"
          >
            <div className="bg-[#0b0b12] border border-white/15 rounded-3xl p-4 space-y-3 shadow-2xl">
              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => { setActiveView('library'); setIsMobileMenuOpen(false); }} className={`py-2.5 px-2 rounded-2xl text-[11px] font-semibold border ${activeView === 'library' ? 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40' : 'bg-white/5 text-white border-white/10'}`}>{t('nav_library')}</button>
                <button onClick={() => { setActiveView('community'); setIsMobileMenuOpen(false); }} className={`py-2.5 px-2 rounded-2xl text-[11px] font-semibold border ${activeView === 'community' ? 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40' : 'bg-white/5 text-white border-white/10'}`}>{t('nav_community')}</button>
                <button onClick={() => { setActiveView('movies'); setIsMobileMenuOpen(false); }} className={`py-2.5 px-2 rounded-2xl text-[11px] font-semibold border ${activeView === 'movies' ? 'bg-rose-500/25 text-rose-200 border-rose-400/40' : 'bg-white/5 text-rose-200 border-white/10'}`}>{t('nav_movies')}</button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => { setIsMobileMenuOpen(false); setIsFilterModalOpen(true); }} className="py-2.5 px-2 rounded-2xl text-[11px] font-semibold bg-white/5 text-cyan-300 border border-white/10 flex items-center justify-center gap-1"><SlidersHorizontal className="w-3.5 h-3.5" /><span>{t('nav_filters')}</span></button>
                <button onClick={() => { setIsMobileMenuOpen(false); setIsTierListOpen(true); }} className="py-2.5 px-2 rounded-2xl text-[11px] font-semibold bg-white/5 text-amber-200 border border-white/10 flex items-center justify-center gap-1"><LayoutGrid className="w-3.5 h-3.5 text-amber-400" /><span>{t('nav_tier')}</span></button>
                <button onClick={() => { setIsMobileMenuOpen(false); setIsSteamModalOpen(true); }} className="py-2.5 px-2 rounded-2xl text-[11px] font-semibold bg-white/5 text-emerald-300 border border-white/10 flex items-center justify-center gap-1"><RefreshCw className="w-3.5 h-3.5" /><span>Steam</span></button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => { setIsMobileMenuOpen(false); openProfileWithTab(); }} className="py-2.5 px-2 rounded-2xl text-[11px] font-semibold bg-white/5 text-indigo-300 border border-white/10">Профіль і Ачівки</button>
                <button onClick={() => { setIsMobileMenuOpen(false); setIsAiOpen(true); }} className="py-2.5 px-2 rounded-2xl text-[11px] font-semibold bg-white/5 text-purple-300 border border-white/10">{isCinemaView ? t('nav_ai_cinema') : t('nav_ai')}</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}