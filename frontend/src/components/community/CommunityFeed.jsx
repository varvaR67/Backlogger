import React, { useEffect } from 'react';
import { Star, MessageSquareQuote, Flame } from 'lucide-react';
import ImagePlaceholder from '../ImagePlaceholder.jsx';
import useCommunityStore from '../../store/useCommunityStore.js';
import { useTranslation } from '../../i18n.js';

export default function CommunityFeed() {
  const { t } = useTranslation();
  const { feed, fetchFeed } = useCommunityStore();

  useEffect(() => {
    if (feed.length === 0) {
      fetchFeed();
    }
  }, [feed.length, fetchFeed]);

  return (
    <div className="bg-[#0b0b12] border border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-xl">
      <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-white/10">
        <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
          <Flame className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white">{t('comm_reviews')}</h3>
          <p className="text-[11px] text-gray-400">Живі враження та рецензії користувачів</p>
        </div>
      </div>

      {feed.length === 0 ? (
        <div className="text-center py-8 text-xs text-gray-500">
          {t('empty_feed_title') || 'Стрічка відгуків поки порожня'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {feed.map((review, idx) => (
            <div
              key={review._id || idx}
              className="p-3.5 bg-white/[0.03] hover:bg-white/[0.05] border border-white/5 rounded-2xl flex gap-3 transition-colors"
            >
              {/* Cover thumbnail */}
              <div className="w-12 h-16 rounded-lg overflow-hidden shrink-0 bg-black/40 border border-white/10">
                {review.imageUrl ? (
                  <img
                    src={review.imageUrl}
                    alt={review.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImagePlaceholder
                    width={48}
                    height={64}
                    text=""
                    className="w-full h-full rounded-none"
                  />
                )}
              </div>

              {/* Review content */}
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[11px] font-bold text-indigo-300 truncate">
                      {review.user?.username || review.username || 'Геймер'}
                    </span>
                    {(review.personalRating || review.rating) && (
                      <div className="flex items-center gap-1 text-[11px] font-bold text-amber-300">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{review.personalRating || review.rating}/10</span>
                      </div>
                    )}
                  </div>
                  <h4 className="text-xs font-bold text-white truncate mb-1">
                    {review.title}
                  </h4>
                  <p className="text-[11px] text-gray-300 line-clamp-2 leading-relaxed">
                    {review.comment || review.notes || 'Без текстового коментаря'}
                  </p>
                </div>

                <div className="text-[10px] text-gray-500 pt-1">
                  {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Нещодавно'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

