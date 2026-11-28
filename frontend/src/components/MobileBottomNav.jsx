// frontend/src/components/MobileBottomNav.jsx
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gamepad2, Users, Film, User } from 'lucide-react';
import { useTranslation } from '../i18n.js';
import useUiStore from '../store/useUiStore.js';

export default function MobileBottomNav({ isCinemaView = false }) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { setCommunityTab } = useUiStore();

  const isGamesRoute = location.pathname.startsWith('/games');
  const isCommunityRoute = location.pathname.startsWith('/community');
  const isCinemaRoute = location.pathname.startsWith('/cinema');
  const isProfileRoute = location.pathname.startsWith('/profile');

  const navItems = [
    {
      id: 'games',
      label: t('nav_library'),
      icon: Gamepad2,
      active: isGamesRoute,
      activeClass: 'text-indigo-300',
      pillClass: 'bg-indigo-500/20 border-indigo-400/35',
      onClick: () => navigate('/games'),
    },
    {
      id: 'community',
      label: t('nav_community'),
      icon: Users,
      active: isCommunityRoute,
      activeClass: isCinemaView ? 'text-rose-300' : 'text-indigo-300',
      pillClass: isCinemaView
        ? 'bg-rose-500/20 border-rose-400/35'
        : 'bg-indigo-500/20 border-indigo-400/35',
      onClick: () => {
        setCommunityTab(isCinemaRoute ? 'movies' : 'games');
        navigate('/community');
      },
    },
    {
      id: 'cinema',
      label: t('nav_movies'),
      icon: Film,
      active: isCinemaRoute,
      activeClass: 'text-rose-300',
      pillClass: 'bg-rose-500/20 border-rose-400/35',
      onClick: () => navigate('/cinema'),
    },
    {
      id: 'profile',
      label: 'Профіль',
      icon: User,
      active: isProfileRoute,
      activeClass: 'text-purple-300',
      pillClass: 'bg-purple-500/20 border-purple-400/35',
      onClick: () =>
        navigate('/profile', {
          state: { tab: isCinemaView ? 'movies' : 'games' },
        }),
    },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 pointer-events-none">
      <nav className="pointer-events-auto max-w-md mx-auto bg-[#0c0c14]/92 backdrop-blur-xl border border-white/15 rounded-2xl p-1.5 shadow-2xl shadow-black/80 grid grid-cols-4 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={item.onClick}
              className={`relative flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl transition-colors ${
                item.active ? item.activeClass : 'text-gray-400 active:text-white'
              }`}
            >
              {item.active && (
                <motion.div
                  layoutId="mobileBottomNavPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  className={`absolute inset-0 rounded-xl border ${item.pillClass}`}
                />
              )}
              <Icon className="w-4 h-4 relative z-10" />
              <span className="text-[10px] font-bold leading-none truncate max-w-full relative z-10">
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </nav>
    </div>
  );
}