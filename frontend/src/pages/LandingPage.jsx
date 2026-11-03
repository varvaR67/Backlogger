import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Gamepad2, Film, Trophy, UserPlus, LogIn, RefreshCw } from 'lucide-react';
import useUiStore from '../store/useUiStore.js';
import { useTranslation } from '../i18n.js';

export default function LandingPage() {

  const { openModal } = useUiStore();
  const { lang, setLang, t } = useTranslation();

  return (
    <div className="min-h-screen bg-[#050508] text-white flex flex-col justify-between selection:bg-indigo-500/30 overflow-x-hidden">
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute -top-32 -left-20 w-[680px] h-[500px] rounded-full opacity-70"
          style={{
            background: 'radial-gradient(circle, rgba(124, 58, 237, 0.25) 0%, rgba(79, 70, 229, 0.1) 45%, transparent 72%)',
            filter: 'blur(50px)',
          }}
        />
        <div
          className="absolute top-20 -right-24 w-[620px] h-[480px] rounded-full opacity-65"
          style={{
            background: 'radial-gradient(circle, rgba(225, 29, 72, 0.18) 0%, rgba(16, 185, 129, 0.08) 45%, transparent 72%)',
            filter: 'blur(55px)',
          }}
        />
      </div>

      {/* Header */}
<header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
  <div className="flex items-center gap-2.5">
    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
      <Sparkles className="w-5 h-5 text-white" />
    </div>
    <span className="text-lg font-black text-white">Backlogger</span>
  </div>

  <div className="flex items-center gap-3">
    <div className="flex items-center bg-[#111118] p-1 rounded-xl border border-white/10 text-xs font-extrabold">
      {['uk', 'en', 'ru'].map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={`px-2.5 py-1 rounded-lg uppercase transition-all ${
            lang === l ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          {l}
        </button>
      ))}
    </div>

    <button
      onClick={() => openModal('auth')}
      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition-all"
    >
      Увійти
    </button>
  </div>
</header>

      {/* Hero */}
      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-8 pb-16 relative z-10 flex-1 flex flex-col justify-center items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-xs font-bold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('landing_tagline')}</span>
          </div>

          <h1 className="text-4xl sm:text-7xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/60 mb-4">
            BACKLOGGER
          </h1>

          <h2 className="text-xl sm:text-2xl font-bold text-indigo-200/90 mb-4">
            {t('landing_subtitle')}
          </h2>

          <p className="text-gray-400 text-sm sm:text-base mb-8 leading-relaxed">
            {t('landing_desc')}
          </p>

          {/* Stats Bar */}
          <div className="inline-grid grid-cols-3 gap-6 sm:gap-10 bg-[#111118]/90 backdrop-blur-md border border-white/10 rounded-3xl px-6 sm:px-10 py-4 mb-9 shadow-2xl">
            <div>
              <div className="text-[11px] text-gray-400 mb-1">{t('landing_stat1')}</div>
              <div className="text-lg sm:text-2xl font-black text-white flex items-center justify-center gap-1.5">
                <Gamepad2 className="w-4 h-4 text-indigo-400" /> 500k+
              </div>
            </div>
            <div>
              <div className="text-[11px] text-gray-400 mb-1">{t('landing_stat2')}</div>
              <div className="text-lg sm:text-2xl font-black text-white flex items-center justify-center gap-1.5">
                <Film className="w-4 h-4 text-rose-400" /> 850k+
              </div>
            </div>
            <div>
              <div className="text-[11px] text-gray-400 mb-1">{t('landing_stat3')}</div>
              <div className="text-lg sm:text-2xl font-black text-white flex items-center justify-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" /> Топ-100
              </div>
            </div>
          </div>

          {/* Action button */}
          <div>
            <button
              onClick={() => openModal('auth')}
              className="px-8 py-4 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:opacity-95 text-white font-extrabold text-sm sm:text-base shadow-2xl shadow-indigo-500/30 flex items-center gap-2 mx-auto transition-all hover:scale-105 active:scale-95"
            >
              <UserPlus className="w-5 h-5" />
              <span>{t('landing_btn_reg')}</span>
            </button>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 relative z-10 border-t border-white/[0.07] text-xs text-gray-400 flex flex-col sm:flex-row items-center justify-between gap-3">
        <span>© {new Date().getFullYear()} Backlogger — {t('footer_created')} 🇺🇦</span>
        <div className="flex gap-4">
          <span>{t('landing_terms')}</span>
          <span>{t('landing_privacy')}</span>
        </div>
      </footer>
    </div>
  );
}

