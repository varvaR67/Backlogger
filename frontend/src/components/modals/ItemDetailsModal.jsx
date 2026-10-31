import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Clock, Save, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import useUiStore from '../../store/useUiStore.js';
import useItemsStore from '../../store/useItemsStore.js';
import { useTranslation } from '../../i18n.js';

export default function ItemDetailsModal() {
  const { t } = useTranslation();
  const { activeModal, modalPayload, closeModal } = useUiStore();
  const { updateItem } = useItemsStore();

  const item = modalPayload;
  const isSeriesOrAnime = item?.mediaType === 'series' || item?.mediaType === 'anime';

  const [rating, setRating] = useState(0);
  const [hours, setHours] = useState(0);
  const [comment, setComment] = useState('');
  const [episode, setEpisode] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (item) {
      setRating(Number(item.personalRating || item.rating) || 0);
      setHours(Number(item.playtime || item.hours) || 0);
      setComment(item.comment || item.notes || '');
      setEpisode(Number(item.currentEpisode) || 0);
    }
  }, [item]);

  if (activeModal !== 'itemDetails' || !item) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updateData = {
        personalRating: rating > 0 ? rating : null,
        playtime: hours,
        comment,
      };
      if (isSeriesOrAnime) {
        updateData.currentEpisode = episode;
      }
      await updateItem(item._id, updateData);
      toast.success('Зміни збережено!');
      closeModal();
    } catch {
      toast.error('Не вдалося зберегти зміни');
    } finally {
      setSaving(false);
    }
  };

  const handlePlusOneEp = () => {
    const nextEp = episode + 1;
    setEpisode(nextEp);
    const addedMinutes = item.runtimeMinutes || 24;
    setHours((prev) => Math.round((prev + addedMinutes / 60) * 10) / 10);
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
          className="w-full max-w-lg bg-[#0e0e14] border border-white/15 rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
        >
          <button
            onClick={closeModal}
            className="absolute top-5 right-5 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>

          <h3 className="text-lg font-bold text-white mb-1 truncate pr-8">{item.title}</h3>
          <p className="text-xs text-gray-400 mb-5">{item.releaseYear} • {item.genres?.join(', ') || item.mediaType}</p>

          <form onSubmit={handleSave} className="space-y-4">
            {/* Rating */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-amber-400" />
                  {t('modal_rating_label')}: {rating > 0 ? `${rating}/10` : t('modal_no_rating')}
                </label>
                {rating > 0 && (
                  <button
                    type="button"
                    onClick={() => setRating(0)}
                    className="text-[10px] text-gray-400 hover:text-rose-400"
                  >
                    {t('modal_reset_rating')}
                  </button>
                )}
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            {/* Series episode tracker */}
            {isSeriesOrAnime && (
              <div className="p-3 bg-white/[0.04] rounded-xl border border-white/5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">Серія {episode}</div>
                  <div className="text-[10px] text-gray-400">Всього: {item.totalEpisodes || '—'} серій</div>
                </div>
                <button
                  type="button"
                  onClick={handlePlusOneEp}
                  className="px-3 py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 rounded-lg text-xs font-bold flex items-center gap-1 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" /> +1 серія
                </button>
              </div>
            )}

            {/* Playtime / Watchtime */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                {t('modal_calc_title')} ({t('hours_short')})
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Notes / Comment */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                {t('modal_notes')}
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t('modal_notes_ph')}
                className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Збереження...' : t('modal_save')}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

