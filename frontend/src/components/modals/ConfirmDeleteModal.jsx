import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import useUiStore from '../../store/useUiStore.js';
import useItemsStore from '../../store/useItemsStore.js';
import useCommunityStore from '../../store/useCommunityStore.js';
import { useTranslation } from '../../i18n.js';

export default function ConfirmDeleteModal() {
  const { t } = useTranslation();
  const { activeModal, modalPayload, closeModal } = useUiStore();
  const { deleteItem } = useItemsStore();
  const { deletePlaylist } = useCommunityStore();
  const [loading, setLoading] = useState(false);

  if (activeModal !== 'confirmDelete' || !modalPayload) return null;

  const { type, id, title } = modalPayload; // type: 'item' | 'playlist'
  const isPlaylist = type === 'playlist';

  const handleConfirm = async () => {
    setLoading(true);
    try {
      if (isPlaylist) {
        await deletePlaylist(id);
      } else {
        await deleteItem(id);
        toast.success(`«${title || 'Тайтл'}» видалено`);
      }
      closeModal();
    } catch {
      toast.error('Помилка при видаленні');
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
          className="w-full max-w-sm bg-[#0e0e14] border border-white/15 rounded-3xl p-6 shadow-2xl relative"
        >
          <button
            onClick={closeModal}
            className="absolute top-5 right-5 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-12 h-12 rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400 mb-4 mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <h3 className="text-lg font-bold text-white text-center mb-2">
            {isPlaylist ? t('modal_delete_playlist_title') : t('modal_delete_title')}
          </h3>

          <p className="text-xs text-gray-400 text-center mb-4 leading-relaxed">
            {isPlaylist ? t('modal_delete_playlist_desc') : t('modal_delete_desc')}
          </p>

          {title && (
            <div className="p-2.5 bg-white/[0.04] border border-white/10 rounded-xl mb-5 text-center text-xs font-semibold text-gray-200 truncate">
              {title}
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={closeModal}
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 text-gray-300 text-xs font-bold transition-all"
            >
              {t('modal_cancel') || 'Скасувати'}
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-red-600/30 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {loading ? 'Видалення...' : (t('modal_delete_confirm') || 'Видалити')}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

