// frontend/src/pages/TierListPage.jsx
import { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutGrid, Gamepad2, Film, Star, ArrowLeft } from 'lucide-react';
import { useTranslation } from '../i18n.js';
import useItemsStore from '../store/useItemsStore.js';
import useUiStore from '../store/useUiStore.js';
import MediaCover from '../components/MediaCover.jsx';
import {
  isGameItem,
  isMediaItem,
  buildTierGroups,
} from '../utils/collectionUtils.js';

function splitTierLabel(label = '') {
  const match = String(label).match(/^(.*?)\s*(\([^)]+\))$/);
  if (!match) return { name: label, range: '' };
  return { name: match[1].trim(), range: match[2].trim() };
}

export default function TierListPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const { items } = useItemsStore();
  const { openModal } = useUiStore();

  const [mode, setMode] = useState(
    location.state?.mode === 'movies' ? 'movies' : 'games'
  );

  const isCinema = mode === 'movies';

  const sourceList = useMemo(
    () => items.filter(isCinema ? isMediaItem : isGameItem),
    [items, isCinema]
  );

  const tierGroups = useMemo(() => buildTierGroups(sourceList), [sourceList]);
  const totalRated = useMemo(
    () => tierGroups.reduce((acc, g) => acc + g.games.length, 0),
    [tierGroups]
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] active:scale-95 border border-white/10 text-xs font-bold text-gray-300 hover:text-white transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Назад</span>
        </button>

        <div className="inline-flex bg-[#0b0b12] p-1 rounded-full border border-white/10 gap-1">
          <button
            type="button"
            onClick={() => setMode('games')}
            className={`px-4 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition-all active:scale-95 ${
              !isCinema
                ? 'bg-indigo-500 text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>{t('nav_library')}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('movies')}
            className={`px-4 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition-all active:scale-95 ${
              isCinema
                ? 'bg-rose-600 text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>{t('nav_movies')}</span>
          </button>
        </div>
      </div>

      <header className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold mb-3">
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>{t('nav_tier')}</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-2">
          {isCinema ? 'Тір-ліст Кіновсесвіту' : 'Персональний Тір-ліст Ігор'}
        </h1>
        <p className="text-gray-400 text-xs sm:text-sm">
          Автоматично будується на основі твоїх оцінок (оцінено: {totalRated}). Натисни на будь-яку картку, щоб змінити її бал.
        </p>
      </header>

      {totalRated === 0 ? (
        <div className="bg-[#0e0e13] border border-white/10 rounded-3xl p-10 text-center space-y-3">
          <Star className="w-10 h-10 text-amber-400/70 mx-auto" />
          <h3 className="text-lg font-bold text-white">
            У цьому розділі ще немає оцінених тайтлів
          </h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            Вистав оцінку від 1 до 10 хоча б одному тайтлу у своїй колекції, і він автоматично зʼявиться у відповідному ряду тір-ліста.
          </p>
          <button
            type="button"
            onClick={() => navigate(isCinema ? '/cinema' : '/games')}
            className={`mt-2 px-5 py-2.5 rounded-full text-xs font-extrabold text-white transition-all active:scale-95 ${
              isCinema
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'bg-indigo-500 hover:bg-indigo-600'
            }`}
          >
            Перейти до колекції
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tierGroups.map((group) => {
            const { name, range } = splitTierLabel(group.label);
            return (
              <div
                key={group.tier}
                className="flex bg-[#111119] border border-white/10 rounded-2xl overflow-hidden min-h-[86px]"
              >
                <div
                  className={`w-20 sm:w-28 bg-gradient-to-br ${group.color} flex flex-col items-center justify-center shrink-0 px-1.5 py-2.5 text-center`}
                >
                  <span className="text-2xl sm:text-3xl font-black leading-none mb-1">
                    {group.tier}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-bold leading-tight">
                    {name}
                  </span>
                  {range && (
                    <span className="text-[9px] sm:text-[10px] font-extrabold whitespace-nowrap opacity-90 mt-0.5">
                      {range}
                    </span>
                  )}
                </div>
                <div className="p-2.5 sm:p-3 flex flex-wrap items-center gap-2 sm:gap-2.5 flex-1">
                  {group.games.length > 0 ? (
                    group.games.map((g) => (
                      <button
                        type="button"
                        key={g._id}
                        onClick={() => openModal('itemDetails', g)}
                        className="group flex items-center gap-2.5 bg-black/60 hover:bg-white/10 active:bg-white/15 active:scale-[0.97] border border-white/10 hover:border-white/25 pr-3 rounded-xl overflow-hidden transition-all text-left"
                      >
                        <div className="w-10 h-14 shrink-0 bg-black overflow-hidden">
                          <MediaCover
                            src={g.imageUrl}
                            alt={g.title}
                            type={isCinema ? 'movie' : 'game'}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white max-w-[130px] sm:max-w-[150px] truncate group-hover:text-indigo-200">
                            {g.title}
                          </div>
                          <div className="text-[10px] text-amber-300 font-bold flex items-center gap-1 mt-0.5">
                            <Star className="w-2.5 h-2.5 fill-amber-300" />
                            <span>{g.personalRating}/10</span>
                          </div>
                        </div>
                      </button>
                    ))
                  ) : (
                    <span className="text-xs text-gray-600 px-2">Порожньо</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}