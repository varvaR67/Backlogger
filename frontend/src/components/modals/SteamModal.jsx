// frontend/src/components/modals/SteamModal.jsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/useAuthStore.js';
import useUiStore from '../../store/useUiStore.js';

export default function SteamModal() {
  const { profile, syncSteam, unlinkSteam } = useAuthStore();
  const { closeModal } = useUiStore();

  const [steamInput, setSteamInput] = useState(
    () => localStorage.getItem('steamProfile') || ''
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [isUnlinking, setIsUnlinking] = useState(false);

  const handleSync = async (e) => {
    e.preventDefault();
    const cleaned = steamInput.trim();
    if (!cleaned) return;

    setIsSyncing(true);
    localStorage.setItem('steamProfile', cleaned);
    try {
      const data = await syncSteam(cleaned);
      toast.success(
        `Steam синхронізовано! Додано нових ігор: ${data?.importedCount || 0}`,
        { icon: '🎮' }
      );
      closeModal();
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || err.message;
      toast.error(`Помилка синхронізації${status ? ` (${status})` : ''}: ${msg}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleUnlink = async () => {
    setIsUnlinking(true);
    try {
      await unlinkSteam();
      localStorage.removeItem('steamProfile');
      localStorage.removeItem('steamSynced');
      setSteamInput('');
      toast.success('Steam акаунт успішно відʼєднано');
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || err.message;
      toast.error(`Помилка відʼєднання${status ? ` (${status})` : ''}: ${msg}`);
    } finally {
      setIsUnlinking(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={closeModal}
      className="fixed inset-0 bg-black/75 backdrop-blur-xl z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#0e0e13] border border-white/15 rounded-3xl p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-white">Синхронізація зі Steam</h3>
          <button
            type="button"
            onClick={closeModal}
            className="text-gray-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {profile.steamSynced && (
          <div className="mb-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-emerald-300">
              🟢 Steam підключено
            </span>
            <button
              type="button"
              disabled={isUnlinking}
              onClick={handleUnlink}
              className="bg-red-500/20 hover:bg-red-500/40 disabled:opacity-50 text-red-300 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors"
            >
              {isUnlinking ? 'Відʼєднуємо...' : 'Відʼєднати'}
            </button>
          </div>
        )}

        <form onSubmit={handleSync} className="space-y-4">
          <input
            type="text"
            required
            value={steamInput}
            onChange={(e) => setSteamInput(e.target.value)}
            placeholder="https://steamcommunity.com/id/твій_нік"
            className="w-full bg-black/50 border border-white/10 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSyncing}
            className="w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white font-semibold text-sm transition-colors"
          >
            {isSyncing ? 'Синхронізуємо...' : 'Оновити та синхронізувати'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}