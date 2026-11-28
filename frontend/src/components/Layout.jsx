// frontend/src/components/Layout.jsx
import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot } from 'lucide-react';
import toast from 'react-hot-toast';
import HomeNavbar, {
  LiveSessionTimer,
  SteamPromoBanner,
} from './HomeNavbar.jsx';
import MobileBottomNav from './MobileBottomNav.jsx';
import Footer from './Footer.jsx';
import ModalManager from './modals/ModalManager.jsx';
import { useTranslation } from '../i18n.js';
import useAuthStore from '../store/useAuthStore.js';
import useItemsStore from '../store/useItemsStore.js';
import useFilterStore from '../store/useFilterStore.js';
import useUiStore from '../store/useUiStore.js';

export default function Layout() {
  const { t } = useTranslation();
  const location = useLocation();

  const { profile, fetchProfile } = useAuthStore();
  const {
    items,
    fetchItems,
    updateItem,
    activeTimerSession,
    stopTimerSession,
  } = useItemsStore();
  const { resetFilters } = useFilterStore();
  const { communityTab, showSteamPromo, setShowSteamPromo, openModal } =
    useUiStore();

  const [profileLoaded, setProfileLoaded] = useState(false);

  const isCinemaView =
    location.pathname.startsWith('/cinema') ||
    (location.pathname.startsWith('/community') && communityTab === 'movies');

  useEffect(() => {
    let active = true;

    fetchItems().catch((err) => {
      if (active) {
        toast.error(
          err.response?.data?.message || 'Не вдалося завантажити колекцію'
        );
      }
    });

    fetchProfile()
      .catch((err) => {
        console.warn('Не вдалося завантажити профіль:', err.message);
      })
      .finally(() => {
        if (active) setProfileLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [fetchItems, fetchProfile]);

  useEffect(() => {
    resetFilters();
  }, [location.pathname, resetFilters]);

  useEffect(() => {
    if (!profileLoaded || profile.steamSynced) return undefined;
    if (sessionStorage.getItem('steam_promo_shown')) return undefined;
    const timer = setTimeout(() => {
      setShowSteamPromo(true);
      sessionStorage.setItem('steam_promo_shown', '1');
    }, 12000);
    return () => clearTimeout(timer);
  }, [profileLoaded, profile.steamSynced, setShowSteamPromo]);

  const handleStopLiveSession = async (elapsedSec = 0) => {
    const session = stopTimerSession();
    if (!session) return;

    const targetItem = items.find((i) => i._id === session.itemId);
    if (!targetItem) return;

    const addedHours =
      elapsedSec >= 10
        ? Math.max(0.1, Math.round((elapsedSec / 3600) * 10) / 10)
        : 0;
    const newTotal = Math.min(
      100000,
      Math.round(((Number(targetItem.playtime) || 0) + addedHours) * 10) / 10
    );

    try {
      await updateItem(targetItem._id, {
        playtime: newTotal,
        status: 'playing',
      });
      if (addedHours > 0) {
        toast.success(`Сесію завершено! +${addedHours} год`, { icon: '⏱️' });
      } else {
        toast.success('Сесію зупинено');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося зберегти час сесії');
    }
  };

  return (
    <div className="min-h-screen bg-[#050508] text-white selection:bg-indigo-500/30 relative overflow-x-hidden font-sans flex flex-col">
      <style>{`
        :root { color-scheme: dark; }
        button, a { -webkit-tap-highlight-color: transparent; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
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
            filter: 'blur(45px)',
          }}
        />
        <div
          className="animate-orb-right absolute -top-24 -right-20 w-[620px] h-[480px] rounded-full transition-colors duration-700"
          style={{
            background: isCinemaView
              ? 'radial-gradient(circle, rgba(245, 158, 11, 0.25) 0%, rgba(217, 119, 6, 0.12) 45%, transparent 72%)'
              : 'radial-gradient(circle, rgba(16, 185, 129, 0.25) 0%, rgba(6, 182, 212, 0.12) 45%, transparent 72%)',
            filter: 'blur(50px)',
          }}
        />
      </div>

      <AnimatePresence>
        {activeTimerSession && (
          <LiveSessionTimer
            activeSession={activeTimerSession}
            onStop={handleStopLiveSession}
          />
        )}
      </AnimatePresence>

      <SteamPromoBanner
        showSteamPromo={showSteamPromo}
        steamSynced={profile.steamSynced}
        onClose={() => setShowSteamPromo(false)}
        onOpenSteam={() => {
          setShowSteamPromo(false);
          openModal('steam');
        }}
      />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-9 relative z-10 flex-1 flex flex-col">
        <HomeNavbar isCinemaView={isCinemaView} />
        <main className="flex-1 w-full">
          <Outlet />
        </main>
      </div>

      <div className="mt-14 pb-28 lg:pb-0">
        <Footer />
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.9 }}
        onClick={() => openModal('ai', { mode: isCinemaView ? 'movies' : 'games' })}
        className={`fixed bottom-[88px] right-4 lg:bottom-6 lg:right-6 z-40 p-3.5 sm:p-4 rounded-full bg-[#121218]/95 backdrop-blur-md text-white shadow-2xl border border-white/15 sm:hover:scale-105 transition-colors flex items-center gap-2 ${
          isCinemaView
            ? 'hover:bg-rose-600 active:bg-rose-600 border-rose-400/30'
            : 'hover:bg-indigo-600 active:bg-indigo-600 border-indigo-400/30'
        }`}
      >
        <Bot
          className={`w-5 h-5 ${isCinemaView ? 'text-rose-400' : 'text-indigo-400'}`}
        />
        <span className="hidden sm:inline text-xs font-bold pr-1">
          {isCinemaView ? t('nav_ai_cinema_guide') : t('nav_ai_guide')}
        </span>
      </motion.button>

      <MobileBottomNav isCinemaView={isCinemaView} />

      <ModalManager isCinemaView={isCinemaView} />
    </div>
  );
}