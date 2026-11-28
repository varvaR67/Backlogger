// frontend/src/pages/ProfilePage.jsx
import { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Globe,
  Gamepad2,
  Film,
  Check,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useTranslation } from '../i18n.js';
import useAuthStore from '../store/useAuthStore.js';
import useItemsStore from '../store/useItemsStore.js';
import { renderUserAvatar } from '../utils/renderUserAvatar.jsx';
import {
  AVATAR_PRESETS,
  ACCENT_THEMES,
  TITLE_PRESETS,
  isSafeAvatarUrl,
  buildGameAchievements,
  buildMovieAchievements,
} from '../constants/homeData.js';
import {
  isGameItem,
  isMediaItem,
  computeGameStats,
  computeMovieStats,
} from '../utils/collectionUtils.js';

export default function ProfilePage() {
  const { t, lang, changeLanguage } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const { username, profile, updateProfile } = useAuthStore();
  const { items } = useItemsStore();

  const [achTab, setAchTab] = useState(
    location.state?.tab === 'movies' ? 'movies' : 'games'
  );
  const [showAllAch, setShowAllAch] = useState(false);
  const [draft, setDraft] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const avatar = draft.avatar ?? (profile.avatar || 'cyber');
  const customAvatarUrl =
    draft.customAvatarUrl ??
    (isSafeAvatarUrl(profile.avatar) ? profile.avatar : '');
  const customTitle =
    draft.customTitle ?? (profile.customTitle || 'Дослідник всесвітів');
  const favoriteGameId = draft.favoriteGameId ?? (profile.favoriteGameId || '');
  const accentColor = draft.accentColor ?? (profile.accentColor || 'indigo');

  const gameItems = useMemo(() => items.filter(isGameItem), [items]);
  const movieItems = useMemo(() => items.filter(isMediaItem), [items]);

  const stats = useMemo(
    () => computeGameStats(gameItems, items),
    [gameItems, items]
  );
  const movieStats = useMemo(
    () => computeMovieStats(movieItems),
    [movieItems]
  );

  const achievements = useMemo(
    () => buildGameAchievements(stats, profile.steamSynced),
    [stats, profile.steamSynced]
  );
  const movieAchievements = useMemo(
    () => buildMovieAchievements(movieStats),
    [movieStats]
  );

  const unlockedCount = useMemo(
    () => achievements.filter((a) => a.unlocked).length,
    [achievements]
  );
  const unlockedMovieCount = useMemo(
    () => movieAchievements.filter((a) => a.unlocked).length,
    [movieAchievements]
  );

  const activeAchievementsList =
    achTab === 'movies' ? movieAchievements : achievements;

  const activeAccent =
    ACCENT_THEMES.find((item) => item.id === accentColor) || ACCENT_THEMES[0];
  const favoriteGame = items.find((i) => i._id === favoriteGameId);

  const previewAvatar = isSafeAvatarUrl(customAvatarUrl.trim())
    ? customAvatarUrl.trim()
    : avatar;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const trimmedCustom = customAvatarUrl.trim();
    if (trimmedCustom && !isSafeAvatarUrl(trimmedCustom)) {
      toast.error(
        'Дозволені лише безпечні HTTPS-посилання (Steam, Gravatar, Imgur, GitHub)'
      );
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        avatar: trimmedCustom || avatar,
        customTitle: customTitle.trim() || 'Дослідник всесвітів',
        favoriteGameId,
        accentColor,
      });
      setDraft({});
      toast.success('Профіль оновлено!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося оновити профіль');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] active:scale-95 border border-white/10 text-xs font-bold text-gray-300 hover:text-white transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Назад</span>
        </button>
        <span className="text-xs text-gray-500 font-semibold">
          Загальний досвід: {stats.xp} XP
        </span>
      </div>

      <div className="bg-[#0e0e13] border border-white/15 rounded-3xl shadow-2xl overflow-hidden">
        <div
          className={`relative h-48 sm:h-52 overflow-hidden bg-gradient-to-br ${activeAccent.glow}`}
        >
          {favoriteGame?.imageUrl && (
            <img
              src={favoriteGame.imageUrl}
              alt={favoriteGame.title}
              className="w-full h-full object-cover opacity-35 blur-[2px] scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e13] via-[#0e0e13]/60 to-transparent" />

          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              {renderUserAvatar(
                previewAvatar,
                username || 'Геймер',
                'w-16 h-16 sm:w-20 sm:h-20',
                'w-8 h-8 sm:w-10 sm:h-10'
              )}
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                    {username || 'Геймер'}
                  </h1>
                  <span
                    className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${activeAccent.ring} ${activeAccent.badge}`}
                  >
                    РІВЕНЬ {stats.level}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-indigo-300 font-medium mt-0.5">
                  {customTitle}
                </p>
              </div>
            </div>

            <div className="w-full sm:w-52 bg-black/60 p-3 rounded-2xl border border-white/10">
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-gray-400 font-semibold">Досвід (XP)</span>
                <span className="text-white font-bold">
                  {stats.currentLevelXp} / 200 XP
                </span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  style={{ width: `${stats.xpProgress}%` }}
                  className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 rounded-full"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-7">
          <div className="flex items-center justify-between flex-wrap gap-3 bg-white/[0.03] border border-white/10 rounded-2xl p-3.5">
            <div className="flex items-center gap-2.5">
              <Globe className="w-4 h-4 text-indigo-400" />
              <span className="text-xs sm:text-sm font-bold text-gray-200">
                Мова інтерфейсу / Language
              </span>
            </div>
            <div className="w-full sm:w-auto grid grid-cols-3 sm:flex items-center bg-black/60 p-1 rounded-2xl sm:rounded-full border border-white/10 gap-1">
              {[
                { code: 'uk', label: 'UA Українська' },
                { code: 'en', label: 'EN English' },
                { code: 'ru', label: 'RU Русский' },
              ].map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => changeLanguage(l.code)}
                  className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-xl sm:rounded-full text-[11px] font-extrabold transition-all active:scale-95 ${
                    lang === l.code
                      ? 'bg-indigo-500 text-white shadow-sm'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              <div className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex bg-black/60 p-1 rounded-2xl border border-white/10 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setAchTab('games');
                    setShowAllAch(false);
                  }}
                  className={`px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                    achTab === 'games'
                      ? 'bg-indigo-500 text-white shadow-sm'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Ачівки Ігор ({unlockedCount}/{achievements.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAchTab('movies');
                    setShowAllAch(false);
                  }}
                  className={`px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                    achTab === 'movies'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Film className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Ачівки Кіно ({unlockedMovieCount}/{movieAchievements.length})
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:max-h-[320px] sm:overflow-y-auto sm:pr-1">
              {activeAchievementsList.map((ach, idx) => (
                <div
                  key={ach.id}
                  className={`p-3 rounded-2xl border items-center gap-3 ${
                    !showAllAch && idx >= 6 ? 'hidden sm:flex' : 'flex'
                  } ${
                    ach.unlocked
                      ? achTab === 'movies'
                        ? 'bg-[#1a1115] border-rose-400/40'
                        : 'bg-[#151520] border-indigo-400/35'
                      : 'bg-white/[0.02] border-white/[0.06] opacity-55'
                  }`}
                >
                  <div
                    className={`p-2.5 rounded-xl shrink-0 ${
                      ach.unlocked
                        ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                        : 'bg-white/5 text-gray-500'
                    }`}
                  >
                    <ach.icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">
                        {ach.title}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                          ach.unlocked
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-white/5 text-gray-500'
                        }`}
                      >
                        {ach.unlocked ? 'Відкрито' : ach.progress}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 truncate mt-0.5">
                      {ach.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {activeAchievementsList.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllAch((prev) => !prev)}
                className="sm:hidden w-full mt-3 py-2.5 rounded-2xl bg-white/[0.04] active:bg-white/[0.09] active:scale-[0.98] border border-white/10 text-xs font-bold text-gray-200 flex items-center justify-center gap-1.5 transition-all"
              >
                {showAllAch ? (
                  <>
                    <ChevronUp className="w-4 h-4" />
                    <span>Згорнути ачівки</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    <span>Показати всі ачівки ({activeAchievementsList.length})</span>
                  </>
                )}
              </button>
            )}
          </div>

          <form
            onSubmit={handleSaveProfile}
            className="space-y-4 pt-5 border-t border-white/10"
          >
            <div className="text-xs font-bold uppercase tracking-wider text-gray-300">
              Кастомізація акаунта
            </div>

            <div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-2.5">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    type="button"
                    key={preset.id}
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        customAvatarUrl: '',
                        avatar: preset.id,
                      }))
                    }
                    className={`p-2.5 rounded-2xl border flex flex-col items-center gap-1 transition-all active:scale-95 ${
                      avatar === preset.id && !customAvatarUrl
                        ? 'bg-white/15 border-white/40 scale-[1.03]'
                        : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full bg-gradient-to-tr ${preset.gradient} flex items-center justify-center`}
                    >
                      <preset.icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-[9px] text-gray-300 truncate w-full text-center">
                      {preset.label.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={customAvatarUrl}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    customAvatarUrl: e.target.value,
                  }))
                }
                placeholder="Або встав безпечне HTTPS-посилання (Steam, Imgur, GitHub, Gravatar)..."
                className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500/60"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] text-gray-400 mb-1.5">
                  Твій титул
                </label>
                <input
                  type="text"
                  maxLength={32}
                  value={customTitle}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      customTitle: e.target.value,
                    }))
                  }
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500/60 mb-2"
                />
                <div className="flex flex-wrap gap-1.5">
                  {TITLE_PRESETS.map((tItem) => (
                    <button
                      type="button"
                      key={tItem}
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, customTitle: tItem }))
                      }
                      className="text-[10px] bg-white/5 hover:bg-white/10 active:scale-95 text-gray-300 px-2.5 py-1 rounded-lg border border-white/5 transition-all"
                    >
                      {tItem}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1.5">
                  Улюблений тайтл на банері
                </label>
                <select
                  value={favoriteGameId}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      favoriteGameId: e.target.value,
                    }))
                  }
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500/60"
                >
                  <option value="">Без банера</option>
                  {items.map((g) => (
                    <option key={g._id} value={g._id}>
                      {g.title}
                    </option>
                  ))}
                </select>

                <label className="block text-[11px] text-gray-400 mt-3 mb-1.5">
                  Колір акценту
                </label>
                <div className="flex flex-wrap gap-2">
                  {ACCENT_THEMES.map((theme) => (
                    <button
                      type="button"
                      key={theme.id}
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, accentColor: theme.id }))
                      }
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold border transition-all active:scale-95 ${
                        accentColor === theme.id
                          ? `${theme.badge} ${theme.ring}`
                          : 'bg-white/5 text-gray-400 border-white/10'
                      }`}
                    >
                      {theme.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="w-full sm:w-auto justify-center px-6 py-3 sm:py-2.5 rounded-xl text-xs font-bold bg-indigo-500 hover:bg-indigo-600 active:scale-[0.97] disabled:opacity-50 text-white flex items-center gap-1.5 transition-all"
              >
                <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                <span>{isSaving ? 'Збереження...' : t('modal_save')}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}