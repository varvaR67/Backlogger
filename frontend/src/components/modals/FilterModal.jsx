// frontend/src/components/modals/FilterModal.jsx
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { useTranslation } from '../../i18n.js';
import useUiStore from '../../store/useUiStore.js';
import useFilterStore from '../../store/useFilterStore.js';
import useItemsStore from '../../store/useItemsStore.js';
import {
  isGameItem,
  isMediaItem,
  filterCollectionItems,
} from '../../utils/collectionUtils.js';

export default function FilterModal({ isCinemaView = false }) {
  const { t } = useTranslation();
  const { closeModal } = useUiStore();
  const { items } = useItemsStore();
  const {
    gameStatus,
    movieStatus,
    genre,
    year,
    mediaType,
    search,
    sortBy,
    setGenre,
    setYear,
    setMediaType,
    setSearch,
    setSortBy,
    resetFilters,
  } = useFilterStore();

  const sourceItems = useMemo(
    () => items.filter(isCinemaView ? isMediaItem : isGameItem),
    [items, isCinemaView]
  );

  const availableGenres = useMemo(() => {
    const set = new Set();
    sourceItems.forEach((item) =>
      (item.genres || []).forEach((g) => {
        if (g) set.add(g);
      })
    );
    return Array.from(set).sort();
  }, [sourceItems]);

  const filteredCount = useMemo(
    () =>
      filterCollectionItems(sourceItems, {
        statusFilter: isCinemaView ? movieStatus : gameStatus,
        search,
        mediaType,
        genre,
        year,
        sortBy,
        isGames: !isCinemaView,
      }).length,
    [sourceItems, isCinemaView, movieStatus, gameStatus, search, mediaType, genre, year, sortBy]
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={closeModal}
      className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#0e0e14] border border-white/15 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-6"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-2xl border ${
                isCinemaView
                  ? 'bg-rose-500/15 border-rose-400/30 text-rose-400'
                  : 'bg-cyan-500/15 border-cyan-400/30 text-cyan-400'
              }`}
            >
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-white">
                {isCinemaView
                  ? 'Фільтри та Сортування Кіно'
                  : 'Фільтри та Сортування Ігор'}
              </h3>
              <p className="text-xs text-gray-400">
                Налаштуй відображення своєї колекції за жанрами, роками та рейтингом
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="text-gray-400 hover:text-white p-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
            Пошук за назвою у твоїй колекції
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Введи частину назви..."
              className="w-full bg-black/60 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {isCinemaView && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
              Формат
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'Усі формати' },
                { id: 'movie', label: '🎬 Фільми' },
                { id: 'series', label: '📺 Серіали' },
                { id: 'anime', label: '✨ Аніме' },
              ].map((fItem) => (
                <button
                  key={fItem.id}
                  type="button"
                  onClick={() => setMediaType(fItem.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                    mediaType === fItem.id
                      ? 'bg-rose-500/25 text-white border-rose-400 shadow-md'
                      : 'bg-white/[0.03] text-gray-400 border-white/10 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {fItem.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
            {t('filter_sort')}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'default', label: 'За замовчуванням' },
              { id: 'hours', label: 'За годинами ↓' },
              { id: 'rating', label: 'За твоєю оцінкою ↓' },
              { id: 'metacritic', label: 'За оцінкою критиків ↓' },
              { id: 'year_new', label: 'Спочатку новіші' },
              { id: 'year_old', label: 'Спочатку старіші' },
              { id: 'title', label: 'За алфавітом (А–Я)' },
            ].map((sItem) => (
              <button
                key={sItem.id}
                type="button"
                onClick={() => setSortBy(sItem.id)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border text-left transition-all ${
                  sortBy === sItem.id
                    ? isCinemaView
                      ? 'bg-rose-500/25 text-white border-rose-400'
                      : 'bg-indigo-500/25 text-white border-indigo-400'
                    : 'bg-white/[0.03] text-gray-400 border-white/10 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {sItem.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
            {t('filter_year')}
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: t('year_all') },
              { id: '2020s', label: '2020 – 2026' },
              { id: '2010s', label: '2010 – 2019' },
              { id: '2000s', label: '2000 – 2009' },
              { id: 'classic', label: t('year_classic') },
            ].map((yItem) => (
              <button
                key={yItem.id}
                type="button"
                onClick={() => setYear(yItem.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                  year === yItem.id
                    ? isCinemaView
                      ? 'bg-rose-500/25 text-white border-rose-400'
                      : 'bg-indigo-500/25 text-white border-indigo-400'
                    : 'bg-white/[0.03] text-gray-400 border-white/10 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {yItem.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
            {t('filter_genre')}
          </label>
          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => setGenre('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                genre === 'all'
                  ? isCinemaView
                    ? 'bg-rose-500/25 text-white border-rose-400'
                    : 'bg-indigo-500/25 text-white border-indigo-400'
                  : 'bg-white/[0.03] text-gray-400 border-white/10 hover:text-white'
              }`}
            >
              {t('genre_all')}
            </button>
            {availableGenres.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenre(g)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  genre === g
                    ? isCinemaView
                      ? 'bg-rose-500/25 text-white border-rose-400'
                      : 'bg-indigo-500/25 text-white border-indigo-400'
                    : 'bg-white/[0.03] text-gray-400 border-white/10 hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-white/10 gap-3">
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-300 text-xs font-bold transition-all"
          >
            {t('filter_clear_all')}
          </button>
          <button
            type="button"
            onClick={closeModal}
            className={`px-6 py-2.5 rounded-xl text-white text-xs sm:text-sm font-extrabold shadow-lg transition-all ${
              isCinemaView
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'bg-indigo-500 hover:bg-indigo-600'
            }`}
          >
            Показати результати ({filteredCount})
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}