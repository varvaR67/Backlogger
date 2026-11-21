// frontend/src/components/modals/ConfirmDeleteModal.jsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from '../../i18n.js';
import useUiStore from '../../store/useUiStore.js';
import useItemsStore from '../../store/useItemsStore.js';
import useCommunityStore from '../../store/useCommunityStore.js';

export default function ConfirmDeleteModal() {
  const { t } = useTranslation();
  const { modalPayload, closeModal } = useUiStore();
  const { deleteItem } = useItemsStore();
  const { deletePlaylist } = useCommunityStore();
  const [isDeleting, setIsDeleting] = useState(false);

  if (!modalPayload?.id) return null;

  const isPlaylist = modalPayload.entity === 'playlist';
  const titleText = isPlaylist
    ? t('modal_delete_playlist_title')
    : t('modal_delete_title');
  const descText = isPlaylist
    ? t('modal_delete_playlist_desc')
    : t('modal_delete_desc');

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      if (isPlaylist) {
        await deletePlaylist(modalPayload.id);
      } else {
        await deleteItem(modalPayload.id);
        toast.success(`"${modalPayload.title || 'Запис'}" видалено з колекції`, {
          icon: '🗑️',
        });
      }
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Не вдалося видалити запис');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => !isDeleting && closeModal()}
      className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#0e0e14] border border-red-500/25 rounded-3xl p-6 shadow-2xl relative"
      >
        <button
          type="button"
          disabled={isDeleting}
          onClick={closeModal}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1.5 rounded-xl hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3.5 mb-5">
          <div className="p-3 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-400 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0 pr-5">
            <h3 className="text-lg font-extrabold text-white">{titleText}</h3>
            {modalPayload.title && (
              <p className="text-xs font-bold text-red-300 mt-1 truncate">
                «{modalPayload.title}»
              </p>
            )}
            <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
              {descText}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={isDeleting}
            onClick={closeModal}
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-gray-300 hover:text-white transition-colors"
          >
            {t('modal_delete_cancel')}
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={handleConfirm}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-xs font-extrabold text-white flex items-center gap-1.5 shadow-lg shadow-red-600/25 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t('modal_delete_confirm')}</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}