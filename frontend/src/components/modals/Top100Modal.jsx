// frontend/src/components/modals/Top100Modal.jsx
import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Plus, X, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from '../../i18n.js';
import useUiStore from '../../store/useUiStore.js';
import useCommunityStore from '../../store/useCommunityStore.js';
import useItemsStore from '../../store/useItemsStore.js';
import { isMediaItem, addItemToLibrary } from '../../utils/collectionUtils.js';
import MediaCover from '../MediaCover.jsx';
import SkeletonGrid from '../SkeletonGrid.jsx';

export default function Top100Modal() {
  const { t } = useTranslation();
  const { closeModal } = useUiStore();
  const { topMovies, isLoadingTopMovies, fetchTopMovies } = useCommunityStore();
  const { items, addItem } = useItemsStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [isBulkImporting, setIsBulkImporting] = useState(false);

  useEffect(() => {
    fetchTopMovies();
  }, [fetchTopMovies]);

  const movieItems = useMemo(() => items.filter(isMediaItem), [items]);

  const visibleMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return topMovies.filter((m) => !q || m.title.toLowerCase().includes(q));
  }, [topMovies, searchQuery]);

  const handleBulkImport = async () => {
    const toAdd = topMovies
      .filter(
        (m) =>
          !movieItems.some(
            (existing) => existing.title.toLowerCase() === m.title.toLowerCase()
          )
      )
      .slice(0, 10);

    if (toAdd.length === 0) {
      toast.error('Ці фільми вже у твоїй колекції!');
      return;
    }

    setIsBulkImporting(true);
    toast.loading(`Додаємо ${toAdd.length} культових фільмів...`, { id: 'bulk' });

    try {
      const results = await Promise.allSettled(
        toAdd.map((m) =>
          addItem({
            title: m.title,
            mediaType: 'movie',
            imageUrl: m.imageUrl,
            releaseYear: m.releaseYear,
            metacritic: m.metacritic,
            genres: m.genres,
            runtimeMinutes: m.runtimeMinutes || 130,
            status: 'backlog',
          })
        )
      );

      const addedCount = results.filter((r) => r.status === 'fulfilled').length;
      if (addedCount > 0) {
        toast.success(`Додано ${addedCount} з ${toAdd.length} хітів у Заплановане!`, {
          id: 'bulk',
          icon: '🎬',
        });
      } else {
        toast.error('Не вдалося імпортувати фільми', { id: 'bulk' });
      }
    } catch {
      toast.error('Помилка імпорту', { id: 'bulk' });
    } finally {
      setIsBulkImporting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={closeModal}
      className="fixed inset-0 bg-black/85 backdrop-blur-xl z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-[#0e0e14] border border-white/15 rounded-3xl p-5 sm:p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-white/10">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <Trophy className="w-6 h-6 text-amber-400" />
              <span>Плейлист: Топ-100 найпопулярніших фільмів</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Додавай світові кінохіти до своєї колекції в один клік без ручного пошуку
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isBulkImporting || isLoadingTopMovies}
              onClick={handleBulkImport}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Додати одразу 10 хітів у План</span>
            </button>
            <button
              type="button"
              onClick={closeModal}
              className="p-2 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="my-3 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Швидкий пошук серед 100 найкращих фільмів..."
            className="w-full bg-black/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-rose-500"
          />
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          {isLoadingTopMovies ? (
            <SkeletonGrid count={10} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {visibleMovies.map((movie, idx) => {
                const alreadyAdded = movieItems.some(
                  (i) => i.title.toLowerCase() === movie.title.toLowerCase()
                );
                return (
                  <div
                    key={movie.rawgId || idx}
                    className="bg-[#12121a] border border-white/10 rounded-2xl overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[3/4] bg-black">
                      <MediaCover
                        src={movie.imageUrl}
                        alt={movie.title}
                        type="movie"
                      />
                      <div className="absolute top-2 left-2 bg-black/85 px-2 py-0.5 rounded-lg text-[10px] font-black text-amber-300">
                        #{idx + 1}
                      </div>
                      {movie.metacritic && (
                        <div className="absolute top-2 right-2 bg-black/85 px-2 py-0.5 rounded-lg text-[10px] font-bold text-emerald-400">
                          ★ {movie.metacritic}
                        </div>
                      )}
                    </div>
                    <div className="p-2.5 flex flex-col flex-1">
                      <h4
                        className="text-xs font-bold text-white line-clamp-1"
                        title={movie.title}
                      >
                        {movie.title}
                      </h4>
                      <p className="text-[10px] text-gray-400 mb-2">
                        {movie.releaseYear} • {movie.genres?.join(', ')}
                      </p>
                      {alreadyAdded ? (
                        <div className="mt-auto py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-[10px] font-bold text-center">
                          ✓ У колекції
                        </div>
                      ) : (
                        <div className="mt-auto flex gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              addItemToLibrary(movie, 'backlog', {
                                defaultMediaType: 'movie',
                              })
                            }
                            className="flex-1 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white text-[10px] font-bold transition-all"
                          >
                            + {t('st_m_backlog')}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              addItemToLibrary(movie, 'completed', {
                                defaultMediaType: 'movie',
                              })
                            }
                            className="px-2 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white text-[10px] font-bold transition-all"
                            title="Вже бачив"
                          >
                            ✓
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}