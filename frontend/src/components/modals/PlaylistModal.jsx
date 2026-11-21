// frontend/src/components/modals/PlaylistModal.jsx
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { X, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from '../../i18n.js';
import useUiStore from '../../store/useUiStore.js';
import useItemsStore from '../../store/useItemsStore.js';
import useCommunityStore from '../../store/useCommunityStore.js';
import { PLAYLIST_THEMES } from '../../constants/homeData.js';
import { isGameItem, isMediaItem } from '../../utils/collectionUtils.js';

export default function PlaylistModal() {
  const { t } = useTranslation();
  const { closeModal, modalPayload, communityTab } = useUiStore();
  const { items } = useItemsStore();
  const { createPlaylist } = useCommunityStore();

  const category = modalPayload?.category || communityTab || 'games';

  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [theme, setTheme] = useState(category === 'movies' ? 'rose' : 'indigo');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGames, setSelectedGames] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  const libraryPicker = useMemo(() => {
    const source = items.filter(category === 'movies' ? isMediaItem : isGameItem);
    const q = searchQuery.trim().toLowerCase();
    return source.filter((i) => !q || i.title.toLowerCase().includes(q)).slice(0, 30);
  }, [items, category, searchQuery]);

  const toggleSelect = (item) => {
    const exists = selectedGames.some((g) => g.title === item.title);
    if (exists) {
      setSelectedGames((prev) => prev.filter((g) => g.title !== item.title));
      return;
    }
    if (selectedGames.length >= 8) {
      toast.error('Максимум 8 тайтлів');
      return;
    }
    setSelectedGames((prev) => [
      ...prev,
      {
        title: item.title,
        mediaType: item.mediaType || 'game',
        imageUrl: item.imageUrl,
        releaseYear: item.releaseYear || 2024,
        metacritic: item.metacritic || 85,
        genres: item.genres || [],
      },
    ]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || selectedGames.length === 0) {
      toast.error('Вкажи назву та обери хоча б один тайтл!');
      return;
    }

    setIsSaving(true);
    try {
      await createPlaylist({
        title: title.trim(),
        desc: desc.trim(),
        theme,
        category,
        games: selectedGames,
      });
      closeModal();
    } catch {
      // Повідомлення про помилку вже показує useCommunityStore
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={closeModal}
      className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#0e0e14] border border-white/15 rounded-3xl p-5 sm:p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-extrabold text-white">
            {t('comm_create_playlist')}
          </h3>
          <button
            type="button"
            onClick={closeModal}
            className="text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Назва плейлиста..."
            className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            maxLength={500}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Короткий опис..."
            className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
          />

          <div className="flex gap-2 flex-wrap">
            {Object.entries(PLAYLIST_THEMES).map(([key, cfg]) => (
              <button
                type="button"
                key={key}
                onClick={() => setTheme(key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                  theme === key
                    ? 'bg-indigo-500/25 text-white border-indigo-400'
                    : 'bg-white/5 text-gray-400 border-white/10'
                }`}
              >
                {cfg.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px] text-gray-400">
            <span>Обери тайтли зі своєї колекції</span>
            <span className="font-bold text-indigo-300">
              Обрано: {selectedGames.length} / 8
            </span>
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Пошук у твоїй колекції..."
            className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
          />

          <div className="max-h-52 overflow-y-auto space-y-1.5 border border-white/10 rounded-2xl p-2 bg-black/30">
            {libraryPicker.length > 0 ? (
              libraryPicker.map((g) => {
                const isSelected = selectedGames.some((x) => x.title === g.title);
                return (
                  <button
                    type="button"
                    key={g._id}
                    onClick={() => toggleSelect(g)}
                    className={`w-full flex items-center justify-between p-2 rounded-xl border text-left transition-colors ${
                      isSelected
                        ? 'bg-indigo-500/25 border-indigo-400/50 text-white'
                        : 'border-white/5 text-gray-300 hover:bg-white/5'
                    }`}
                  >
                    <span className="text-xs font-bold truncate">{g.title}</span>
                    {isSelected && <Check className="w-4 h-4 text-indigo-400 shrink-0" />}
                  </button>
                );
              })
            ) : (
              <div className="py-6 text-center text-xs text-gray-500">
                Нічого не знайдено у твоїй колекції
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-400 hover:text-white"
            >
              {t('modal_cancel')}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white"
            >
              {t('btn_publish')}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}