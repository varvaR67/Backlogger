// frontend/src/pages/LandingPage.jsx
import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Gamepad2, Film, Trophy, UserPlus, LogIn,
  Heart, Bot, Flame, Award, X, Lock, User, Loader2
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore.js';
import { useTranslation } from '../i18n.js';

const LANDING_TEXTS = {
  ua: {
    loginBtn: 'Увійти',
    tagline: 'Універсальний трекер Ігор, Кіно, Серіалів та Аніме',
    subtitle: 'Твій персональний всесвіт розваг',
    desc: 'Забудь про паперові списки та таблиці. Відстежуй кожну годину у відеоіграх зі Steam, веди облік переглянутих фільмів і серій, відкривай ачівки та ділися враженнями зі спільнотою.',
    stat1: 'Ігор в каталозі',
    stat2: 'Фільмів та серіалів',
    stat3: 'Топ-каталог кіно',
    top100: 'Топ-100',
    ctaReg: 'Спробувати зараз — Зареєструватися',
    ctaLogin: 'Вже маю акаунт',
    featuresTitle: 'Усе необхідне в одному місці',
    featuresSub: 'Створено геймерами та кіноманами для ідеального порядку у твоїй колекції',
    f1Title: 'Синхронізація зі Steam',
    f1Desc: 'Імпортуй свою бібліотеку в один клік, відстежуй награні години та запускай живий таймер ігрових сесій.',
    f2Title: 'Кіно, Серіали та Аніме',
    f2Desc: 'Рахуй переглянуті сезони й серії, оцінюй фільми за 10-бальною шкалою та відкривай готову добірку Топ-100 хітів.',
    f3Title: 'ШІ-Порадник та Рулетка',
    f3Desc: 'Не знаєш, що обрати на вечір? Штучний інтелект та рулетка беклогу миттєво підберуть гру або фільм під твій настрій.',
    f4Title: 'Ранги, Тір-лісти та Ачівки',
    f4Desc: 'Заробляй XP за кожен пройдений тайтл, будуй власні тір-лісти від S до D та змагайся у лідерборді спільноти.',
    footerCreated: 'З гордістю створено в Україні',
    supportBtn: 'Підтримати проєкт',
    terms: 'Угода користувача',
    privacy: 'Політика конфіденційності',
    modalLoginTitle: 'З поверненням!',
    modalRegTitle: 'Створити акаунт',
    modalLoginSub: 'Увійди у свій ігровий та кіновсесвіт',
    modalRegSub: 'Приєднуйся до Backlogger за кілька секунд',
    usernameLabel: 'Нікнейм',
    usernamePlaceholder: 'Введи свій нікнейм...',
    passwordLabel: 'Пароль',
    passwordPlaceholder: 'Мінімум 6 символів...',
    submitLogin: 'Увійти в акаунт',
    submitReg: 'Зареєструватися',
    switchToReg: 'Ще немає акаунту? Зареєструватися',
    switchToLogin: 'Вже є акаунт? Увійти'
  },
  en: {
    loginBtn: 'Sign In',
    tagline: 'Ultimate Tracker for Games, Movies, Series & Anime',
    subtitle: 'Your personal entertainment universe',
    desc: 'Forget spreadsheets and notes. Track every hour played on Steam, log watched movies and episodes, unlock achievements, and share reviews with the community.',
    stat1: 'Games in catalog',
    stat2: 'Movies & Series',
    stat3: 'Cinema catalog',
    top100: 'Top-100',
    ctaReg: 'Get Started — Create Account',
    ctaLogin: 'I already have an account',
    featuresTitle: 'Everything you need in one place',
    featuresSub: 'Built for gamers and movie lovers to keep your backlog organized',
    f1Title: 'Steam Synchronization',
    f1Desc: 'Import your library in one click, track playtime hours, and run a live session timer while playing.',
    f2Title: 'Movies, Series & Anime',
    f2Desc: 'Track seasons and episodes with +1 click, rate titles out of 10, and explore the curated Top-100 movies list.',
    f3Title: 'AI Guide & Backlog Roulette',
    f3Desc: 'Cannot decide what to play tonight? Let our AI advisor or backlog roulette pick the perfect title for your mood.',
    f4Title: 'Ranks, Tier Lists & Achievements',
    f4Desc: 'Earn XP for completed titles, build S-to-D tier lists, unlock badges, and climb the community leaderboard.',
    footerCreated: 'Proudly created in Ukraine',
    supportBtn: 'Support project',
    terms: 'Terms of Use',
    privacy: 'Privacy Policy',
    modalLoginTitle: 'Welcome Back!',
    modalRegTitle: 'Create Account',
    modalLoginSub: 'Sign in to your entertainment universe',
    modalRegSub: 'Join Backlogger in just a few seconds',
    usernameLabel: 'Username',
    usernamePlaceholder: 'Enter your username...',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 6 characters...',
    submitLogin: 'Sign In',
    submitReg: 'Create Account',
    switchToReg: "Don't have an account? Sign Up",
    switchToLogin: 'Already have an account? Sign In'
  },
  ru: {
    loginBtn: 'Войти',
    tagline: 'Универсальный трекер Игр, Кино, Сериалов и Аниме',
    subtitle: 'Твоя персональная вселенная развлечений',
    desc: 'Забудь о таблицах и заметках. Отслеживай каждый час в играх из Steam, веди учет просмотренных фильмов и серий, открывай ачивки и делись впечатлениями.',
    stat1: 'Игр в каталоге',
    stat2: 'Фильмов и сериалов',
    stat3: 'Топ-каталог кино',
    top100: 'Топ-100',
    ctaReg: 'Попробовать сейчас — Зарегистрироваться',
    ctaLogin: 'Уже есть аккаунт',
    featuresTitle: 'Все необходимое в одном месте',
    featuresSub: 'Создано геймерами и киноманами для идеального порядка в твоей коллекции',
    f1Title: 'Синхронизация со Steam',
    f1Desc: 'Импортируй библиотеку в один клик, отслеживай наигранные часы и запускай живой таймер сессий.',
    f2Title: 'Кино, Сериалы и Аниме',
    f2Desc: 'Считай просмотренные сезоны и серии, оценивай фильмы по 10-балльной шкале и изучай подборку Топ-100 хитов.',
    f3Title: 'ИИ-Советник и Рулетка',
    f3Desc: 'Не знаешь, что выбрать на вечер? Искусственный интеллект и рулетка бэклога подберут игру или фильм под настроение.',
    f4Title: 'Ранги, Тир-листы и Ачивки',
    f4Desc: 'Зарабатывай XP за каждый пройденный тайтл, строй тир-листы от S до D и соревнуйся в лидерборде сообщества.',
    footerCreated: 'С гордостью создано в Украине',
    supportBtn: 'Поддержать проект',
    terms: 'Пользовательское соглашение',
    privacy: 'Политика конфиденциальности',
    modalLoginTitle: 'С возвращением!',
    modalRegTitle: 'Создать аккаунт',
    modalLoginSub: 'Войди в свою игровую и киновселенную',
    modalRegSub: 'Присоединяйся к Backlogger за пару секунд',
    usernameLabel: 'Никнейм',
    usernamePlaceholder: 'Введи свой никнейм...',
    passwordLabel: 'Пароль',
    passwordPlaceholder: 'Минимум 6 символов...',
    submitLogin: 'Войти в аккаунт',
    submitReg: 'Зарегистрироваться',
    switchToReg: 'Еще нет аккаунта? Зарегистрироваться',
    switchToLogin: 'Уже есть аккаунт? Войти'
  }
};

export default function LandingPage() {
  const authStore = useAuthStore();
  const i18n = useTranslation();

  const initialLang = (() => {
    const raw = i18n?.lang || i18n?.language || localStorage.getItem('lang') || 'ua';
    return raw === 'uk' ? 'ua' : (LANDING_TEXTS[raw] ? raw : 'ua');
  })();

  const [currentLang, setCurrentLang] = useState(initialLang);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const txt = LANDING_TEXTS[currentLang] || LANDING_TEXTS.ua;

  const handleLanguageChange = (code) => {
    setCurrentLang(code);
    localStorage.setItem('lang', code);
    if (typeof i18n?.setLang === 'function') {
      i18n.setLang(code);
    } else if (typeof i18n?.changeLanguage === 'function') {
      i18n.changeLanguage(code);
    }
  };

  const openAuthModal = (mode = 'login') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const cleanUser = usernameInput.trim();
    if (!cleanUser || !passwordInput) {
      return toast.error('Заповни нікнейм та пароль');
    }

    setIsSubmitting(true);
    try {
      if (authMode === 'register' && typeof authStore?.register === 'function') {
        const data = await authStore.register(cleanUser, passwordInput);
        toast.success(`Акаунт ${data?.username || cleanUser} створено!`, { icon: '🚀' });
      } else if (authMode === 'login' && typeof authStore?.login === 'function') {
        const data = await authStore.login(cleanUser, passwordInput);
        toast.success(`З поверненням, ${data?.username || cleanUser}!`, { icon: '🚀' });
      } else {
        const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
        const res = await axios.post(endpoint, { username: cleanUser, password: passwordInput });
        authStore?.setAuth?.(res.data.token, res.data.username || cleanUser);
      }
      setIsAuthOpen(false);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Помилка авторизації';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSupportProject = () => {
    const jarUrl = 'https://send.monobank.ua/jar/6DBycstjdj';
    window.open(jarUrl, '_blank', 'noopener,noreferrer');
  };

  const features = [
    {
      icon: <Gamepad2 className="w-5 h-5 text-indigo-400" />,
      title: txt.f1Title,
      desc: txt.f1Desc,
      border: 'hover:border-indigo-500/40',
      glow: 'from-indigo-500/10 to-transparent'
    },
    {
      icon: <Film className="w-5 h-5 text-rose-400" />,
      title: txt.f2Title,
      desc: txt.f2Desc,
      border: 'hover:border-rose-500/40',
      glow: 'from-rose-500/10 to-transparent'
    },
    {
      icon: <Bot className="w-5 h-5 text-emerald-400" />,
      title: txt.f3Title,
      desc: txt.f3Desc,
      border: 'hover:border-emerald-500/40',
      glow: 'from-emerald-500/10 to-transparent'
    },
    {
      icon: <Award className="w-5 h-5 text-amber-400" />,
      title: txt.f4Title,
      desc: txt.f4Desc,
      border: 'hover:border-amber-500/40',
      glow: 'from-amber-500/10 to-transparent'
    }
  ];

  return (
    <div className="min-h-screen bg-[#050508] text-white flex flex-col justify-between selection:bg-indigo-500/30 overflow-x-hidden relative font-sans">
      <style>{`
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
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between relative z-20">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-black tracking-tight text-white">Backlogger</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-[#111118]/90 p-1 rounded-xl border border-white/10 text-xs font-extrabold">
            {[
              { id: 'ua', label: 'UA' },
              { id: 'en', label: 'EN' },
              { id: 'ru', label: 'RU' }
            ].map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => handleLanguageChange(l.id)}
                className={`px-2.5 py-1 rounded-lg uppercase transition-all cursor-pointer ${
                  currentLang === l.id ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition-all shadow-lg shadow-indigo-600/25 flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{txt.loginBtn}</span>
          </button>
        </div>
      </header>

      {/* Основний контент */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-16 relative z-10 flex-1 flex flex-col justify-center items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-xs font-bold mb-6">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>{txt.tagline}</span>
          </div>

          <h1 className="text-4xl sm:text-7xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/60 mb-4">
            BACKLOGGER
          </h1>

          <h2 className="text-xl sm:text-2xl font-bold text-indigo-200/90 mb-4">
            {txt.subtitle}
          </h2>

          <p className="text-gray-400 text-sm sm:text-base mb-8 leading-relaxed max-w-2xl mx-auto">
            {txt.desc}
          </p>

          {/* Статистика */}
          <div className="inline-grid grid-cols-3 gap-5 sm:gap-10 bg-[#111118]/90 backdrop-blur-md border border-white/10 rounded-3xl px-5 sm:px-10 py-4 mb-9 shadow-2xl">
            <div>
              <div className="text-[11px] text-gray-400 mb-1">{txt.stat1}</div>
              <div className="text-base sm:text-2xl font-black text-white flex items-center justify-center gap-1.5">
                <Gamepad2 className="w-4 h-4 text-indigo-400 shrink-0" /> 500k+
              </div>
            </div>
            <div>
              <div className="text-[11px] text-gray-400 mb-1">{txt.stat2}</div>
              <div className="text-base sm:text-2xl font-black text-white flex items-center justify-center gap-1.5">
                <Film className="w-4 h-4 text-rose-400 shrink-0" /> 850k+
              </div>
            </div>
            <div>
              <div className="text-[11px] text-gray-400 mb-1">{txt.stat3}</div>
              <div className="text-base sm:text-2xl font-black text-white flex items-center justify-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400 shrink-0" /> {txt.top100}
              </div>
            </div>
          </div>

          {/* Кнопки дії */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-16">
            <button
              type="button"
              onClick={() => openAuthModal('register')}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:opacity-95 text-white font-extrabold text-sm sm:text-base shadow-2xl shadow-indigo-500/30 flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <UserPlus className="w-5 h-5" />
              <span>{txt.ctaReg}</span>
            </button>

            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="w-full sm:w-auto px-6 py-4 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/15 text-gray-200 hover:text-white font-bold text-sm transition-all cursor-pointer active:scale-95"
            >
              {txt.ctaLogin}
            </button>
          </div>
        </motion.div>

        {/* Секція можливостей проєкту */}
        <div className="w-full max-w-5xl mx-auto text-left">
          <div className="text-center mb-8">
            <h3 className="text-lg sm:text-2xl font-extrabold text-white mb-1.5">{txt.featuresTitle}</h3>
            <p className="text-xs sm:text-sm text-gray-400">{txt.featuresSub}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((f, idx) => (
              <div
                key={idx}
                onClick={() => openAuthModal('register')}
                className={`group cursor-pointer bg-[#0b0b11]/90 backdrop-blur-md border border-white/[0.08] ${f.border} rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${f.glow} opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none`} />
                <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center mb-3.5 relative z-10">
                  {f.icon}
                </div>
                <h4 className="text-sm font-bold text-white mb-1.5 relative z-10">{f.title}</h4>
                <p className="text-xs text-gray-400 leading-relaxed relative z-10">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Футер із кнопкою Monobank */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 relative z-10 border-t border-white/[0.07] text-xs text-gray-400 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>© {new Date().getFullYear()} Backlogger — {txt.footerCreated} 🇺🇦</span>

        <button
          type="button"
          onClick={handleSupportProject}
          className="group flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/[0.03] hover:bg-pink-500/15 border border-white/10 hover:border-pink-500/35 text-gray-300 hover:text-pink-300 transition-all active:scale-95 cursor-pointer"
        >
          <Heart className="w-3.5 h-3.5 text-pink-400 group-hover:fill-pink-400 transition-colors" />
          <span className="font-bold">{txt.supportBtn}</span>
        </button>

        <div className="flex gap-4 text-gray-500">
          <span className="hover:text-gray-300 cursor-pointer">{txt.terms}</span>
          <span className="hover:text-gray-300 cursor-pointer">{txt.privacy}</span>
        </div>
      </footer>

      {/* Модальне вікно Входу та Реєстрації */}
      <AnimatePresence>
        {isAuthOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAuthOpen(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#0e0e16] border border-white/15 rounded-3xl p-6 sm:p-7 shadow-2xl relative"
            >
              <button
                type="button"
                onClick={() => setIsAuthOpen(false)}
                className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white leading-tight">
                    {authMode === 'login' ? txt.modalLoginTitle : txt.modalRegTitle}
                  </h3>
                  <p className="text-xs text-gray-400">
                    {authMode === 'login' ? txt.modalLoginSub : txt.modalRegSub}
                  </p>
                </div>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4 mt-5">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5">
                    {txt.usernameLabel}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      autoFocus
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder={txt.usernamePlaceholder}
                      className="w-full bg-black/60 border border-white/10 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5">
                    {txt.passwordLabel}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder={txt.passwordPlaceholder}
                      className="w-full bg-black/60 border border-white/10 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-extrabold text-sm shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : authMode === 'login' ? (
                    <LogIn className="w-4 h-4" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                  <span>{authMode === 'login' ? txt.submitLogin : txt.submitReg}</span>
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-white/10 text-center">
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                >
                  {authMode === 'login' ? txt.switchToReg : txt.switchToLogin}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}