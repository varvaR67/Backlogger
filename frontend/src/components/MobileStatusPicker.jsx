// frontend/src/components/MobileStatusPicker.jsx
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Check, X } from 'lucide-react';

const STATUS_THEMES = {
  backlog: {
    dot: 'bg-sky-400',
    pill: 'bg-sky-500/12 text-sky-200 border-sky-400/30',
    rowActive: 'bg-sky-500/15 border-sky-400/45 text-white',
  },
  playing: {
    dot: 'bg-indigo-400',
    pill: 'bg-indigo-500/15 text-indigo-200 border-indigo-400/35',
    rowActive: 'bg-indigo-500/20 border-indigo-400/45 text-white',
  },
  paused: {
    dot: 'bg-amber-400',
    pill: 'bg-amber-500/12 text-amber-200 border-amber-400/30',
    rowActive: 'bg-amber-500/15 border-amber-400/45 text-white',
  },
  completed: {
    dot: 'bg-emerald-400',
    pill: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
    rowActive: 'bg-emerald-500/15 border-emerald-400/45 text-white',
  },
  dropped: {
    dot: 'bg-red-400',
    pill: 'bg-red-500/15 text-red-200 border-red-400/35',
    rowActive: 'bg-red-500/15 border-red-400/45 text-white',
  },
  wishlist: {
    dot: 'bg-pink-400',
    pill: 'bg-pink-500/15 text-pink-200 border-pink-400/35',
    rowActive: 'bg-pink-500/15 border-pink-400/45 text-white',
  },
};

export default function MobileStatusPicker({
  currentStatus,
  options,
  onSelect,
  itemTitle,
  isCinema = false,
  wishlistLabel = 'Вішліст',
}) {
  const [isOpen, setIsOpen] = useState(false);

  const activeTheme =
    STATUS_THEMES[currentStatus] ||
    (isCinema
      ? {
          dot: 'bg-rose-400',
          pill: 'bg-rose-500/15 text-rose-100 border-rose-400/35',
          rowActive: 'bg-rose-500/20 border-rose-400/45 text-white',
        }
      : STATUS_THEMES.playing);

  const currentOption = options.find((opt) => opt.id === currentStatus);
  const currentLabel =
    currentOption?.fullLabel ||
    (currentStatus === 'wishlist' ? wishlistLabel : options[0]?.fullLabel || '');

  const handleChoose = (e, statusId) => {
    e.stopPropagation();
    setIsOpen(false);
    if (statusId !== currentStatus) {
      onSelect(statusId);
    }
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="mt-auto sm:hidden"
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(true);
        }}
        className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[11px] font-bold border transition-all active:scale-[0.96] ${activeTheme.pill}`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className={`w-2 h-2 rounded-full shrink-0 ${activeTheme.dot}`} />
          <span className="truncate">{currentLabel}</span>
        </span>
        <ChevronDown className="w-3.5 h-3.5 opacity-75 shrink-0" />
      </button>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                }}
                className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-md flex items-end justify-center"
              >
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md bg-[#0e0e16] border-t border-x border-white/15 rounded-t-3xl px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
                >
                  <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-3.5" />

                  <div className="flex items-center justify-between gap-3 mb-3.5 px-1">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-gray-400">
                        Змінити статус
                      </p>
                      <h4 className="text-sm font-extrabold text-white truncate">
                        {itemTitle}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsOpen(false);
                      }}
                      className="p-2 rounded-xl bg-white/5 text-gray-400 active:scale-90 active:text-white transition-all shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    {options.map((st) => {
                      const isSelected = currentStatus === st.id;
                      const stTheme = STATUS_THEMES[st.id] || STATUS_THEMES.playing;

                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={(e) => handleChoose(e, st.id)}
                          className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-sm font-bold transition-all active:scale-[0.98] ${
                            isSelected
                              ? stTheme.rowActive
                              : 'bg-white/[0.03] border-white/[0.07] text-gray-300 active:bg-white/[0.07]'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${stTheme.dot} ${
                                isSelected ? 'ring-4 ring-white/10' : 'opacity-80'
                              }`}
                            />
                            <span>{st.fullLabel}</span>
                          </span>
                          {isSelected && (
                            <Check className="w-4 h-4 text-white shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}