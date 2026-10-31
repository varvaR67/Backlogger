import React, { useState } from 'react';
import { Star, Clock, Trash2, Heart } from 'lucide-react';
import ImagePlaceholder from './ImagePlaceholder.jsx';
import useItemsStore, { ITEM_STATUSES } from '../store/useItemsStore.js';
import useUiStore from '../store/useUiStore.js';
import { useTranslation } from '../i18n.js';

export default function MediaCard({ item }) {
  const { t } = useTranslation();
  const { updateItem, toggleLike } = useItemsStore();
  const { openModal } = useUiStore();
  const [imageError, setImageError] = useState(false);

  const isSeriesOrAnime = item.mediaType === 'series' || item.mediaType === 'anime';
  const itemType = item.mediaType || item.type || 'game';

  const typeBadge = {
    anime: { label: t('type_anime') || 'ANIME', cls: 'bg-purple-500/90 text-white' },
    series: { label: t('type_series') || 'SERIES', cls: 'bg-amber-500/90 text-black font-black' },
    movie: { label: t('type_movie') || 'MOVIE', cls: 'bg-rose-500/90 text-white' },
    game: { label: 'GAME', cls: 'bg-indigo-500/90 text-white' },
  }[itemType] || { label: itemType.toUpperCase(), cls: 'bg-gray-700 text-white' };

  const handleStatusChange = async (e) => {
    e.stopPropagation();
    const newStatus = e.target.value;
    try {
      await updateItem(item._id, { status: newStatus });
    } catch {
      // Handled in store
    }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    openModal('confirmDelete', { id: item._id, title: item.title, type: 'item' });
  };

  const handleLike = async (e) => {
    e.stopPropagation();
    await toggleLike(item._id);
  };

  const rating = item.personalRating || item.rating;

  return (
    <div
      onClick={() => openModal('itemDetails', item)}
      className="group cursor-pointer bg-[#0b0b10] border border-white/[0.08] hover:border-indigo-400/40 rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 shadow-lg flex flex-col relative"
    >
      {/* Cover Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#121218]">
        {item.imageUrl && !imageError ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <ImagePlaceholder
            width="100%"
            height="100%"
            text={item.title}
            type={itemType === 'game' ? 'game' : 'movie'}
            className="w-full h-full rounded-none border-none"
          />
        )}

        {/* Top Badges */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1 items-end z-20">
          <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-lg shadow-md ${typeBadge.cls}`}>
            {typeBadge.label}
          </span>
          {rating && (
            <div className="bg-[#09090d]/95 border border-amber-400/50 px-1.5 py-0.5 rounded-lg flex items-center gap-1 shadow-md">
              <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
              <span className="text-[10px] font-bold text-amber-300">{rating}/10</span>
            </div>
          )}
        </div>

        {/* Delete button */}
        <div className="absolute top-2.5 left-2.5 z-20">
          <button
            onClick={handleDelete}
            aria-label="Delete item"
            className="opacity-80 sm:opacity-0 group-hover:opacity-100 bg-[#09090d]/90 hover:bg-red-500 text-gray-300 hover:text-white p-1.5 rounded-xl border border-white/10 transition-all shadow-md"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Playtime info badge */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[10px] z-20 pointer-events-none">
          <span className="flex items-center gap-1 bg-[#09090d]/90 text-white font-semibold px-2 py-0.5 rounded-md border border-white/15">
            <Clock className="w-3 h-3 text-indigo-400" />
            {item.playtime || item.hours || 0} {t('hours_short')}
          </span>
          {isSeriesOrAnime && item.currentEpisode != null && (
            <span className="bg-[#09090d]/90 text-amber-300 font-bold px-2 py-0.5 rounded-md border border-white/15">
              Ep. {item.currentEpisode}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-3 flex flex-col justify-between flex-1 gap-2 bg-[#0b0b12]">
        <div>
          <h4 className="text-xs sm:text-sm font-bold text-white truncate" title={item.title}>
            {item.title}
          </h4>
          <p className="text-[11px] text-gray-400 truncate">
            {item.releaseYear ? `${item.releaseYear} • ` : ''}
            {(item.genres || []).join(', ') || itemType}
          </p>
        </div>

        {/* Status Dropdown & Like Button */}
        <div className="flex items-center justify-between gap-1 pt-1 border-t border-white/5">
          <select
            value={item.status || 'backlog'}
            onChange={handleStatusChange}
            onClick={(e) => e.stopPropagation()}
            aria-label="Change status"
            className="bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-[11px] font-semibold text-gray-200 focus:outline-none focus:border-indigo-500 cursor-pointer max-w-[120px]"
          >
            {ITEM_STATUSES.map((st) => (
              <option key={st} value={st} className="bg-[#121218] text-white">
                {t(`tab_${st}`) || st}
              </option>
            ))}
          </select>

          <button
            onClick={handleLike}
            aria-label="Like item"
            className={`p-1.5 rounded-lg transition-colors ${
              (item.likes || []).length > 0 ? 'text-rose-500' : 'text-gray-400 hover:text-rose-400'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${((item.likes || []).length > 0) ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
}

