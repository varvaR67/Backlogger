import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, X, Plus } from 'lucide-react';
import useUiStore from '../../store/useUiStore.js';
import useCommunityStore from '../../store/useCommunityStore.js';
import { useTranslation } from '../../i18n.js';

const THEMES = [
  { id: 'indigo', label: 'Індиго', color: '#6366f1' },
  { id: 'rose', label: 'Багряний', color: '#f43f5e' },
  { id: 'emerald', label: 'Смарагд', color: '#10b981' },
  { id: 'amber', label: 'Золотий', color: '#f59e0b' },
];

export default function CreatePlaylistModal() {
  const { t } = useTranslation();
  const { activeModal, closeModal, activeTab } = useUiStore();
  const { createPlaylist } = useCommunityStore();

  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState(activeTab === 'movies' ? 'movies' : 'games');
  const [theme, setTheme] = useState('indigo');
  const [loading, setLoading] = useState(false);

  if (activeModal !== 'createPlaylist') return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      await createPlaylist({
        title: title.trim(),
        desc: desc.trim(),
        category,
        theme,
      });
      setTitle('');
      setDesc('');
      closeModal();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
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
          className="w-full max-w-md bg-[#0e0e14] border border-white/15 rounded-3xl p-6 shadow-2xl relative"
        >
          <button
            onClick={closeModal}
            className="absolute top-5 right-5 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{t('comm_create_playlist')}</h3>
              <p className="text-xs text-gray-400">Створи авторську підбірку для спільноти</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Назва плейлиста
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="напр. Найкращі RPG або Кіно на вечір..."
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Опис підбірки
              </label>
              <textarea
                rows={2}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Коротко розкажи, чому ці тайтли варті уваги..."
                className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">Категорія</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="games">Ігри</option>
                  <option value="movies">Кіно</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">Тема</label>
                <div className="flex gap-2 pt-1">
                  {THEMES.map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => setTheme(th.id)}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        theme === th.id ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: th.color }}
                      title={th.label}
                    />
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg transition-all"
            >
              <Plus className="w-4 h-4" />
              {loading ? 'Створення...' : t('btn_publish')}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

