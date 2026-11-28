// frontend/src/pages/LandingPage.jsx
import { useState } from 'react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Gamepad2, Film, Trophy, UserPlus, LogIn,
  Bot, Award, X, Lock, User, Loader2
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore.js';
import { useTranslation } from '../i18n.js';
import Footer from '../components/Footer.jsx';

const LANDING_FEATURES = {
  uk: {
    top100: 'Топ-100',
    ctaLogin: 'Вже маю акаунт',
    featuresTitle: 'Усе необхідне в одному місці',
    featuresSub: 'Створено геймерами та кіноманами для ідеального порядку у твоїй колекції',
    cards: [
      {
        title: 'Синхронізація зі Steam',
        desc: 'Імпортуй свою бібліотеку в один клік, відстежуй награні години та запускай живий таймер ігрових сесій.',
      },
      {
        title: 'Кіно, Серіали та Аніме',
        desc: 'Рахуй переглянуті сезони й серії, оцінюй фільми за 10-бальною шкалою та відкривай добірку Топ-100 хітів.',
      },
      {
        title: 'ШІ-Порадник та Рулетка',
        desc: 'Не знаєш, що обрати на вечір? Штучний інтелект та рулетка беклогу миттєво підберуть гру або фільм.',
      },
      {
        title: 'Ранги, Тір-лісти та Ачівки',
        desc: 'Заробляй XP за кожен пройдений тайтл, будуй власні тір-лісти від S до D та змагайся у лідерборді.',
      },
    ],
  },
  en: {
    top100: 'Top-100',
    ctaLogin: 'I already have an account',
    featuresTitle: 'Everything you need in one place',
    featuresSub: 'Built for gamers and movie lovers to keep your backlog organized',
    cards: [
      {
        title: 'Steam Synchronization',
        desc: 'Import your library in one click, track playtime hours, and run a live session timer while playing.',
      },
      {
        title: 'Movies, Series & Anime',
        desc: 'Track seasons and episodes with +1 click, rate titles out of 10, and explore the curated Top-100 movies list.',
      },
      {
        title: 'AI Guide & Backlog Roulette',
        desc: 'Cannot decide what to play tonight? Let our AI advisor or backlog roulette pick the perfect title.',
      },
      {
        title: 'Ranks, Tier Lists & Achievements',
        desc: 'Earn XP for completed titles, build S-to-D tier lists, unlock badges, and climb the leaderboard.',
      },
    ],
  },
  ru: {
    top100: 'Топ-100',
    ctaLogin: 'Уже есть аккаунт',
    featuresTitle: 'Все необходимое в одном месте',
    featuresSub: 'Создано геймерами и киноманами для идеального порядка в твоей коллекции',
    cards: [
      {
        title: 'Синхронизация со Steam',
        desc: 'Импортируй библиотеку в один клик, отслеживай наигранные часы и запускай живой таймер сессий.',
      },
      {
        title: 'Кино, Сериалы и Аниме',
        desc: 'Считай просмотренные сезоны и серии, оценивай фильмы по 10-балльной шкале и изучай Топ-100 хитов.',
      },
      {
        title: 'ИИ-Советник и Рулетка',
        desc: 'Не знаешь, что выбрать на вечер? Искусственный интеллект и рулетка бэклога подберут игру или фильм.',
      },
      {
        title: 'Ранги, Тир-листы и Ачивки',
        desc: 'Зарабатывай XP за каждый пройденный тайтл, строй тир-листы от S до D и соревнуйся в лидерборде.',
      },
    ],
  },
};

const FEATURE_STYLES = [
  {
    icon: <Gamepad2 className="w-5 h-5 text-indigo-400" />,
    border: 'hover:border-indigo-500/40 active:border-indigo-500/50',
    glow: 'from-indigo-500/15 to-transparent',
  },
  {
    icon: <Film className="w-5 h-5 text-rose-400" />,
    border: 'hover:border-rose-500/40 active:border-rose-500/50',
    glow: 'from-rose-500/15 to-transparent',
  },
  {
    icon: <Bot className="w-5 h-5 text-emerald-400" />,
    border: 'hover:border-emerald-500/40 active:border-emerald-500/50',
    glow: 'from-emerald-500/15 to-transparent',
  },
  {
    icon: <Award className="w-5 h-5 text-amber-400" />,
    border: 'hover:border-amber-500/40 active:border-amber-500/50',
    glow: 'from-amber-500/15 to-transparent',
  },
];

export default function LandingPage() {
  const { login, register } = useAuthStore();
  const { t, lang, changeLanguage } = useTranslation();

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const extra = LANDING_FEATURES[lang] || LANDING_FEATURES.uk;

  const openAuthModal = (mode = 'login') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const cleanUser = usernameInput.trim();
    if (!cleanUser || !passwordInput) {
      toast.error('Заповни нікнейм та пароль');
      return;
    }

    setIsSubmitting(true);
    try {
      if (authMode === 'register') {
        const data = await register(cleanUser, passwordInput);
        toast.success(`Акаунт ${data?.username || cleanUser} створено!`, { icon: '🚀' });
      } else {
        const data = await login(cleanUser, passwordInput);
        toast.success(`З поверненням, ${data?.username || cleanUser}!`, { icon: '🚀' });
      }
      setIsAuthOpen(false);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Помилка авторизації';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050508] text-white flex flex-col justify-between selection:bg-indigo-500/30 overflow-x-hidden relative font-sans">
      <style>{`
        button, a { -webkit-tap-highlight-color: transparent; }
        @keyframes floatOrbLeft {
          0% { transform: translate3d(0px, 0px, 0) scale(1); }
          50% { transform: translate3d(200px, 50px, 0) scale(1.1); }
          100% { transform: translate3d(-60px, 25px, 0) scale(0.95); }
        }
        @keyframes floatOrbRight {
          0% { transform: translate3d(0px, 0px, 0) scale(1); }
          50% { transform: translate3d(-200px, 45px, 0) scale(1.1); }
          100% { transform: translate3d(60px, -25px, 0) scale(0.95); }
        }
        .animate-orb-left { animation: floatOrbLeft 14s ease-in-out infinite alternate; will-change: transform; }
        .animate-orb-right { animation: floatOrbRight 16s ease-in-out infinite alternate; will-change: transform; }
      `}</style>

      {/* Анімовані фонові сфери */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="animate-orb-left absolute -top-32 -left-20 w-[680px] h-[500px] rounded-full opacity-75"
          style={{
            background: 'radial-gradient(circle, rgba(99, 102, 241, 0.28) 0%, rgba(139, 92, 246, 0.12) 45%, transparent 72%)',
            filter: 'blur(50px)',
          }}
        />
        <div
          className="animate-orb-right absolute top-10 -right-24 w-[620px] h-[480px] rounded-full opacity-70"
          style={{
            background: 'radial-gradient(circle, rgba(225, 29, 72, 0.20) 0%, rgba(16, 185, 129, 0.10) 45%, transparent 72%)',
            filter: 'blur(55px)',
          }}
        />
      </div>

      {/* Шапка */}
      <header className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-2 relative z-20">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <span className="text-base sm:text-lg font-black tracking-tight text-white">
            Backlogger
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center bg-[#111118]/90 p-0.5 sm:p-1 rounded-xl border border-white/10 text-[11px] sm:text-xs font-extrabold">
            {[
              { code: 'uk', label: 'UA' },
              { code: 'en', label: 'EN' },
              { code: 'ru', label: 'RU' },
            ].map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => changeLanguage(l.code)}
                className={`px-2 sm:px-2.5 py-1 rounded-lg uppercase transition-all cursor-pointer active:scale-95 ${
                  lang === l.code ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="px-3 sm:px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition-all shadow-lg shadow-indigo-600/25 flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
          >
            <LogIn className="w-3.5 h-3.5 shrink-0" />
            <span>{t('landing_login')}</span>
          </button>
        </div>
      </header>

      {/* Основний контент */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-16 relative z-10 flex-1 flex flex-col justify-center items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-3xl mx-auto w-full"
        >
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-[11px] sm:text-xs font-bold mb-6">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span>{t('landing_tagline')}</span>
          </div>

          <h1 className="text-4xl sm:text-7xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/60 mb-4">
            BACKLOGGER
          </h1>

          <h2 className="text-xl sm:text-2xl font-bold text-indigo-200/90 mb-4">
            {t('landing_subtitle')}
          </h2>

          <p className="text-gray-400 text-sm sm:text-base mb-8 leading-relaxed max-w-2xl mx-auto">
            {t('landing_desc')}
          </p>

          {/* Статистика */}
          <div className="w-full sm:w-auto inline-grid grid-cols-3 gap-3 sm:gap-10 bg-[#111118]/90 backdrop-blur-md border border-white/10 rounded-3xl px-4 sm:px-10 py-4 mb-9 shadow-2xl items-stretch">
            <div className="flex flex-col items-center justify-between gap-1.5">
              <div className="text-[11px] text-gray-400 leading-tight">{t('landing_stat1')}</div>
              <div className="text-base sm:text-2xl font-black text-white flex items-center justify-center gap-1.5 whitespace-nowrap">
                <Gamepad2 className="w-4 h-4 text-indigo-400 shrink-0" /> 500k+
              </div>
            </div>
            <div className="flex flex-col items-center justify-between gap-1.5">
              <div className="text-[11px] text-gray-400 leading-tight">{t('landing_stat2')}</div>
              <div className="text-base sm:text-2xl font-black text-white flex items-center justify-center gap-1.5 whitespace-nowrap">
                <Film className="w-4 h-4 text-rose-400 shrink-0" /> 850k+
              </div>
            </div>
            <div className="flex flex-col items-center justify-between gap-1.5">
              <div className="text-[11px] text-gray-400 leading-tight">{t('landing_stat3')}</div>
              <div className="text-base sm:text-2xl font-black text-white flex items-center justify-center gap-1.5 whitespace-nowrap">
                <Trophy className="w-4 h-4 text-amber-400 shrink-0" /> {extra.top100}
              </div>
            </div>
          </div>

          {/* Кнопки дії */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-16">
            <button
              type="button"
              onClick={() => openAuthModal('register')}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:opacity-95 text-white font-extrabold text-sm sm:text-base shadow-2xl shadow-indigo-500/30 flex items-center justify-center gap-2 transition-all sm:hover:scale-105 active:scale-[0.97] cursor-pointer"
            >
              <UserPlus className="w-5 h-5" />
              <span>{t('landing_btn_reg')}</span>
            </button>

            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="w-full sm:w-auto px-6 py-4 rounded-full bg-white/[0.04] hover:bg-white/[0.09] active:bg-white/[0.12] border border-white/15 text-gray-200 hover:text-white font-bold text-sm transition-all cursor-pointer active:scale-[0.97]"
            >
              {extra.ctaLogin}
            </button>
          </div>
        </motion.div>

        {/* Секція можливостей проєкту */}
        <div className="w-full max-w-5xl mx-auto text-left">
          <div className="text-center mb-8">
            <h3 className="text-lg sm:text-2xl font-extrabold text-white mb-1.5">{extra.featuresTitle}</h3>
            <p className="text-xs sm:text-sm text-gray-400">{extra.featuresSub}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {extra.cards.map((card, idx) => {
              const style = FEATURE_STYLES[idx];
              return (
                <div
                  key={card.title}
                  onClick={() => openAuthModal('register')}
                  className={`group cursor-pointer bg-[#0b0b11]/90 backdrop-blur-md border border-white/[0.08] ${style.border} rounded-2xl p-5 transition-all duration-200 sm:hover:-translate-y-1 active:scale-[0.97] relative overflow-hidden`}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${style.glow} opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity pointer-events-none`} />
                  <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center mb-3.5 relative z-10">
                    {style.icon}
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1.5 relative z-10">{card.title}</h4>
                  <p className="text-xs text-gray-400 leading-relaxed relative z-10">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />

      {/* Модальне вікно Входу та Реєстрації */}
      <AnimatePresence>
        {isAuthOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAuthOpen(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#0e0e16] border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl p-6 sm:p-7 shadow-2xl relative"
            >
              <button
                type="button"
                onClick={() => setIsAuthOpen(false)}
                className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 active:scale-90 text-gray-400 hover:text-white transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white leading-tight">
                    {authMode === 'login' ? t('auth_login_title') : t('auth_reg_title')}
                  </h3>
                  <p className="text-xs text-gray-400">
                    {authMode === 'login' ? t('auth_login_sub') : t('auth_reg_sub')}
                  </p>
                </div>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4 mt-5">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5">
                    {t('auth_name')}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                    <input
                      type="text"
                      required
                      autoFocus
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder={t('auth_name')}
                      className="w-full bg-black/60 border border-white/10 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5">
                    {t('auth_pass')}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                    <input
                      type="password"
                      required
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••"
                      className="w-full bg-black/60 border border-white/10 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 active:scale-[0.98] disabled:opacity-50 text-white font-extrabold text-sm shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : authMode === 'login' ? (
                    <LogIn className="w-4 h-4" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                  <span>{authMode === 'login' ? t('auth_btn_login') : t('auth_btn_reg')}</span>
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-white/10 text-center">
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300 active:scale-95 transition-all cursor-pointer"
                >
                  {authMode === 'login' ? t('auth_switch_to_reg') : t('auth_switch_to_login')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}