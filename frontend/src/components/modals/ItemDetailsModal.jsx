// frontend/src/components/modals/ItemDetailsModal.jsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from '../../i18n.js';
import useUiStore from '../../store/useUiStore.js';
import useItemsStore from '../../store/useItemsStore.js';
import { getRatingColorStyles } from '../../constants/homeData.js';
import { getSteamLinks, isGameItem } from '../../utils/collectionUtils.js';
import MediaCover from '../MediaCover.jsx';

function ItemDetailsForm({ selectedItem, closeModal, updateItem }) {
  const { t } = useTranslation();

  const [ratingInput, setRatingInput] = useState(selectedItem.personalRating || null);
  const [playtimeInput, setPlaytimeInput] = useState(selectedItem.playtime || 0);
  const [commentInput, setCommentInput] = useState(selectedItem.comment || '');
  const [seasonInput, setSeasonInput] = useState(selectedItem.currentSeason || 1);
  const [episodeInput, setEpisodeInput] = useState(selectedItem.currentEpisode || 0);
  const [totalEpisodesInput, setTotalEpisodesInput] = useState(
    selectedItem.totalEpisodes || ''
  );
  const [isSaving, setIsSaving] = useState(false);

  const sliderStyle = getRatingColorStyles(ratingInput);
  const isGame = isGameItem(selectedItem);
  const isSeriesOrAnime =
    selectedItem.mediaType === 'series' || selectedItem.mediaType === 'anime';
  const steamLinks = isGame ? getSteamLinks(selectedItem) : null;

  const handleAddSessionHours = (hoursToAdd) => {
    const val = Number(hoursToAdd);
    if (!val || val <= 0) return;
    const updated = Math.round(((Number(playtimeInput) || 0) + val) * 10) / 10;
    setPlaytimeInput(updated);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const finalPlaytime = Math.min(
      100000,
      Math.max(0, Math.round((Number(playtimeInput) || 0) * 10) / 10)
    );

    try {
      await updateItem(selectedItem._id, {
        personalRating: ratingInput ? Number(ratingInput) : null,
        playtime: finalPlaytime,
        comment: commentInput,
        currentSeason: Number(seasonInput) || 1,
        currentEpisode: Number(episodeInput) || 0,
        totalEpisodes: totalEpisodesInput ? Number(totalEpisodesInput) : null,
      });
      toast.success('Зміни збережено!');
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося зберегти зміни');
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
      className="fixed inset-0 bg-black/75 backdrop-blur-xl z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto bg-[#0e0e13] border border-white/15 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 mb-5 pb-4 border-b border-white/10">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-24 sm:w-20 sm:h-28 rounded-2xl border border-white/15 shadow-lg shrink-0 bg-black overflow-hidden">
              <MediaCover
                src={selectedItem.imageUrl}
                alt={selectedItem.title}
                type={isGame ? 'game' : 'movie'}
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-2xl font-extrabold text-white truncate">
                {selectedItem.title}
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                {selectedItem.releaseYear ? `${selectedItem.releaseYear} • ` : ''}
                {(selectedItem.genres || []).join(', ') || (isGame ? 'Гра' : 'Кіно')}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2.5">
                {selectedItem.metacritic && (
                  <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-extrabold">
                    ★ {selectedItem.metacritic}
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 text-xs font-semibold">
                  {selectedItem.playtime || 0} {t('hours_short')}
                </span>
                {steamLinks && (
                  <a
                    href={steamLinks.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-0.5 rounded-lg bg-blue-500/15 border border-blue-400/30 text-blue-300 hover:text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{t('open_steam_store')}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="text-gray-400 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="bg-white/[0.02] border border-white/[0.08] rounded-2xl p-4 text-center">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-gray-400">
                {t('modal_rating_label')}
              </span>
              {ratingInput && (
                <button
                  type="button"
                  onClick={() => setRatingInput(null)}
                  className="text-[11px] text-gray-400 hover:text-red-300 transition-colors"
                >
                  {t('modal_reset_rating')}
                </button>
              )}
            </div>
            <div
              style={{
                color: sliderStyle.color,
                textShadow: sliderStyle.textShadow,
              }}
              className="text-4xl font-black mb-2"
            >
              {ratingInput ? `${ratingInput} / 10` : '—'}
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="0.5"
              value={ratingInput || 5}
              onChange={(e) => setRatingInput(parseFloat(e.target.value))}
              style={{
                accentColor: sliderStyle.accentHex,
                background:
                  'linear-gradient(to right, #ef4444 0%, #f59e0b 50%, #10b981 100%)',
              }}
              className="w-full h-2.5 rounded-full appearance-none cursor-pointer"
            />
          </div>

          {isSeriesOrAnime && (
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-gray-400">Сезон</label>
                <input
                  type="number"
                  min="1"
                  value={seasonInput}
                  onChange={(e) => setSeasonInput(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-400">Серія</label>
                <input
                  type="number"
                  min="0"
                  value={episodeInput}
                  onChange={(e) => setEpisodeInput(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-400">Всього серій</label>
                <input
                  type="number"
                  min="1"
                  value={totalEpisodesInput}
                  onChange={(e) => setTotalEpisodesInput(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs text-gray-400">
              {t('modal_calc_title')} ({playtimeInput} {t('hours_short')})
            </label>
            <div className="flex flex-wrap gap-1.5 my-2">
              {[0.5, 1, 2, 3, 5].map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => handleAddSessionHours(h)}
                  className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-indigo-500/30 border border-white/10 text-xs font-semibold text-gray-200"
                >
                  +{h} {t('hours_short')}
                </button>
              ))}
            </div>
            <input
              type="number"
              step="0.1"
              min="0"
              max="100000"
              value={playtimeInput}
              onChange={(e) => setPlaytimeInput(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>

          <textarea
            rows="3"
            maxLength={2000}
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
            placeholder={t('modal_notes_ph')}
            className="w-full bg-black/50 border border-white/10 rounded-2xl p-3 text-sm text-white focus:outline-none focus:border-indigo-500/60"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white"
            >
              {t('modal_cancel')}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white"
            >
              {t('modal_save')}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function ItemDetailsModal() {
  const { modalPayload: selectedItem, closeModal } = useUiStore();
  const { updateItem } = useItemsStore();

  if (!selectedItem) return null;

  return (
    <ItemDetailsForm
      key={selectedItem._id}
      selectedItem={selectedItem}
      closeModal={closeModal}
      updateItem={updateItem}
    />
  );
}