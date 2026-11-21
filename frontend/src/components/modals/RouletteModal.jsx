// frontend/src/components/modals/RouletteModal.jsx
import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Dices, X } from 'lucide-react';
import useUiStore from '../../store/useUiStore.js';
import useItemsStore from '../../store/useItemsStore.js';
import {
  isGameItem,
  isMediaItem,
  updateItemStatusWithFeedback,
} from '../../utils/collectionUtils.js';
import MediaCover from '../MediaCover.jsx';

export default function RouletteModal({ isCinemaView = false }) {
  const { closeModal, modalPayload } = useUiStore();
  const { items } = useItemsStore();
  const useCinema = modalPayload?.isCinemaView ?? isCinemaView;

  const pool = useMemo(
    () =>
      items.filter(
        (item) =>
          (useCinema ? isMediaItem(item) : isGameItem(item)) &&
          item.status === 'backlog'
      ),
    [items, useCinema]
  );

  const [pickedItem, setPickedItem] = useState(null);
  const [isSpinning, setIsSpinning] = useState(() => pool.length > 0);
  const [spinTick, setSpinTick] = useState(0);

  useEffect(() => {
    if (pool.length === 0) return undefined;

    let counter = 0;
    const intervalId = setInterval(() => {
      const randomItem = pool[Math.floor(Math.random() * pool.length)];
      setPickedItem(randomItem);
      counter += 1;
      if (counter >= 15) {
        clearInterval(intervalId);
        setIsSpinning(false);
      }
    }, 85);

    return () => clearInterval(intervalId);
  }, [pool, spinTick]);

  const handleRespin = () => {
    if (pool.length === 0) return;
    setIsSpinning(true);
    setSpinTick((prev) => prev + 1);
  };

  const handleStartItem = async () => {
    if (!pickedItem) return;
    await updateItemStatusWithFeedback(pickedItem._id, 'playing', pickedItem.title);
    closeModal();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => !isSpinning && closeModal()}
      className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#0e0e13] border border-white/15 rounded-3xl p-6 text-center shadow-2xl relative"
      >
        {!isSpinning && (
          <button
            type="button"
            onClick={closeModal}
            className="absolute top-4 right-4 text-gray-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {pool.length === 0 ? (
          <div className="py-8 space-y-3">
            <Dices className="w-10 h-10 text-gray-500 mx-auto" />
            <h3 className="text-lg font-bold text-white">
              Список запланованого порожній
            </h3>
            <p className="text-xs text-gray-400">
              Додай хоча б один тайтл у {useCinema ? 'Заплановане' : 'Беклог'}, щоб запустити рулетку.
            </p>
          </div>
        ) : (
          <>
            <div className="relative w-44 aspect-[3/4] mx-auto rounded-2xl overflow-hidden mb-4 bg-black border border-white/10">
              <MediaCover
                src={pickedItem?.imageUrl}
                alt={pickedItem?.title || ''}
                type={useCinema ? 'movie' : 'game'}
              />
            </div>

            <h3 className="text-xl font-extrabold text-white mb-4">
              {pickedItem?.title || 'Обираємо...'}
            </h3>

            {!isSpinning && pickedItem && (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleRespin}
                  className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-sm text-gray-300 font-semibold transition-colors"
                >
                  Ще раз
                </button>
                <button
                  type="button"
                  onClick={handleStartItem}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors ${
                    useCinema
                      ? 'bg-rose-600 hover:bg-rose-500'
                      : 'bg-indigo-500 hover:bg-indigo-600'
                  }`}
                >
                  Почати
                </button>
              </div>
            )}
          </>
        )}
      </motion.div>
    </motion.div>
  );
}