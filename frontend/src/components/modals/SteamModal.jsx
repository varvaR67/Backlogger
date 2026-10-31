import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, X, Unlink, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import useUiStore from '../../store/useUiStore.js';
import useItemsStore from '../../store/useItemsStore.js';
import * as usersApi from '../../api/usersApi.js';
import { useTranslation } from '../../i18n.js';

export default function SteamModal() {
  const { t } = useTranslation();
  const { activeModal, closeModal } = useUiStore();
  const { fetchItems } = useItemsStore();

  const [steamInput, setSteamInput] = useState('');
  const [steamStatus, setSteamStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeModal === 'steam') {
      usersApi.getSteamStatus()
        .then((data) => setSteamStatus(data))
        .catch(() => {});
    }
  }, [activeModal]);

  if (activeModal !== 'steam') return null;

  const handleSync = async (e) => {
    e.preventDefault();
    if (!steamInput.trim()) return;
    setLoading(true);
    try {
      const res = await usersApi.syncSteam(steamInput.trim());
      toast.success(res.message || 'Steam синхронізовано!', { icon: '🎮' });
      await fetchItems();
      const updatedStatus = await usersApi.getSteamStatus();
      setSteamStatus(updatedStatus);
      setSteamInput('');
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Помилка синхронізації Steam');
    } finally {
      setLoading(false);
    }
  };

  const handleUnlink = async () => {
    if (!window.confirm('Ви впевнені, що хочете відʼєднати Steam?')) return;
    setLoading(true);
    try {
      await usersApi.unlinkSteam();
      toast.success('Steam акаунт відʼєднано');
      setSteamStatus(null);
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Помилка відʼєднання Steam');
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
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Синхронізація Steam</h3>
              <p className="text-xs text-gray-400">Автоматичний імпорт ігор та годин</p>
            </div>
          </div>

          {steamStatus?.steamId ? (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-emerald-300">Підключено до Steam</div>
                  <div className="text-xs text-gray-400">ID: {steamStatus.steamId}</div>
                </div>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                  Active
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleUnlink}
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-xl bg-red-600/20 border border-red-500/30 hover:bg-red-600/30 text-red-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                >
                  <Unlink className="w-3.5 h-3.5" /> Відʼєднати Steam
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSync} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                  Steam ID або посилання на профіль
                </label>
                <input
                  type="text"
                  required
                  placeholder="https://steamcommunity.com/id/... або 76561198..."
                  value={steamInput}
                  onChange={(e) => setSteamInput(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'Синхронізація...' : 'Синхронізувати'}
              </button>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

