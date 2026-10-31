import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Gamepad2, Film, Users, SlidersHorizontal,
  Bot, RefreshCw, LogOut, Menu, X, User
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore.js';
import useUiStore from '../store/useUiStore.js';
import { useTranslation } from '../i18n.js';

export default function Navbar() {
  const { t, lang, changeLanguage } = useTranslation();
  const { token, username, logout } = useAuthStore();
  const { activeTab, setActiveTab, openModal } = useUiStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isCinema = activeTab === 'movies';

  return (
    <nav className="flex items-center justify-between mb-8 sm:mb-12 gap-3 relative z-30">
      {/* Brand logo */}
      <button
        onClick={() => setActiveTab('library')}
        className="group flex items-center gap-3 text-left focus:outline-none"
      >
        <div
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-lg border border-white/20 transition-all ${
            isCinema ? 'from-rose-500 to-amber-600' : 'from-indigo-500 to-purple-600'
          }`}
        >
          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        </div>
        <span className="text-lg sm:text-xl font-bold tracking-tight text-white">Backlogger</span>
      </button>

      {/* Main navigation pills */}
      <div className="hidden lg:flex items-center bg-[#0b0b12]/90 backdrop-blur-md p-1.5 rounded-full border border-white/10 gap-1">
        <button
          onClick={() => setActiveTab('library')}
          className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
            activeTab === 'library'
              ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-400/40 shadow-sm'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Gamepad2 className="w-3.5 h-3.5" />
          <span>{t('nav_library')}</span>
        </button>
        <button
          onClick={() => setActiveTab('movies')}
          className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
            activeTab === 'movies'
              ? 'bg-rose-500/25 text-rose-200 border border-rose-400/40 shadow-sm'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Film className="w-3.5 h-3.5 text-rose-400" />
          <span>{t('nav_movies')}</span>
        </button>
        <button
          onClick={() => setActiveTab('community')}
          className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
            activeTab === 'community'
              ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-400/40 shadow-sm'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{t('nav_community')}</span>
        </button>
      </div>

      {/* Actions & Profile */}
      <div className="hidden md:flex items-center gap-2.5 ml-auto">
        <button
          onClick={() => openModal('filter')}
          className="flex items-center gap-2 bg-[#0b0b12]/90 border border-white/10 px-3.5 py-2 rounded-full text-xs font-semibold text-gray-300 hover:text-white hover:border-white/25 transition-all"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
          <span>{t('nav_filters')}</span>
        </button>

        <button
          onClick={() => openModal('ai')}
          className="flex items-center gap-2 bg-[#0b0b12]/90 border border-white/10 px-3.5 py-2 rounded-full text-xs font-semibold text-purple-300 hover:border-purple-400/40 transition-all"
        >
          <Bot className="w-3.5 h-3.5" />
          <span>{isCinema ? t('nav_ai_cinema') : t('nav_ai')}</span>
        </button>

        <button
          onClick={() => openModal('steam')}
          className="flex items-center gap-2 bg-[#0b0b12]/90 border border-white/10 px-3.5 py-2 rounded-full text-xs font-semibold text-emerald-300 hover:border-emerald-400/40 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{t('nav_steam')}</span>
        </button>

        {/* User profile / Logout */}
        {token ? (
          <div className="flex items-center gap-2 bg-[#0b0b12]/90 px-3 py-1.5 rounded-full border border-white/10">
            <button
              onClick={() => openModal('profile')}
              className="flex items-center gap-2 text-xs font-bold text-white hover:text-indigo-300 transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white">
                <User className="w-3.5 h-3.5" />
              </div>
              <span className="max-w-[100px] truncate">{username || 'User'}</span>
            </button>
            <div className="w-px h-3.5 bg-white/15" />
            <button
              onClick={logout}
              className="text-gray-400 hover:text-red-400 transition-colors"
              title={t('nav_logout')}
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => openModal('auth')}
            className="px-4 py-2 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all"
          >
            {t('landing_login')}
          </button>
        )}

        {/* Language selector */}
        <div className="flex items-center bg-[#0b0b12]/90 p-0.5 rounded-full border border-white/10 text-[9px] font-extrabold">
          {['uk', 'en', 'ru'].map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => changeLanguage(code)}
              className={`px-2 py-0.5 rounded-full transition-all ${
                lang === code ? 'bg-indigo-500 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile menu button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="md:hidden p-2 rounded-xl bg-[#0b0b12] border border-white/10 text-gray-300"
      >
        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-[#0e0e14] border border-white/15 rounded-2xl p-4 md:hidden shadow-2xl flex flex-col gap-2"
          >
            <div className="grid grid-cols-3 gap-1.5 pb-3 border-b border-white/10">
              <button
                onClick={() => { setActiveTab('library'); setMobileMenuOpen(false); }}
                className={`py-2 rounded-xl text-xs font-bold ${activeTab === 'library' ? 'bg-indigo-600 text-white' : 'bg-white/5 text-gray-300'}`}
              >
                {t('nav_library')}
              </button>
              <button
                onClick={() => { setActiveTab('movies'); setMobileMenuOpen(false); }}
                className={`py-2 rounded-xl text-xs font-bold ${activeTab === 'movies' ? 'bg-rose-600 text-white' : 'bg-white/5 text-gray-300'}`}
              >
                {t('nav_movies')}
              </button>
              <button
                onClick={() => { setActiveTab('community'); setMobileMenuOpen(false); }}
                className={`py-2 rounded-xl text-xs font-bold ${activeTab === 'community' ? 'bg-indigo-600 text-white' : 'bg-white/5 text-gray-300'}`}
              >
                {t('nav_community')}
              </button>
            </div>
            <button
              onClick={() => { openModal('filter'); setMobileMenuOpen(false); }}
              className="py-2 text-left text-xs font-semibold text-gray-300 hover:text-white"
            >
              {t('nav_filters')}
            </button>
            <button
              onClick={() => { openModal('ai'); setMobileMenuOpen(false); }}
              className="py-2 text-left text-xs font-semibold text-purple-300 hover:text-white"
            >
              {isCinema ? t('nav_ai_cinema') : t('nav_ai')}
            </button>
            <button
              onClick={() => { openModal('steam'); setMobileMenuOpen(false); }}
              className="py-2 text-left text-xs font-semibold text-emerald-300 hover:text-white"
            >
              {t('nav_steam')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

