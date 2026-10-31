import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, Palette, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import useUiStore from '../../store/useUiStore.js';
import useAuthStore from '../../store/useAuthStore.js';
import * as usersApi from '../../api/usersApi.js';

const ACCENT_COLORS = [
  { id: 'indigo', label: 'Індиго', color: '#6366f1' },
  { id: 'emerald', label: 'Смарагд', color: '#10b981' },
  { id: 'rose', label: 'Рожевий', color: '#f43f5e' },
  { id: 'amber', label: 'Золотий', color: '#f59e0b' },
  { id: 'cyan', label: 'Блакитний', color: '#06b6d4' },
];

export default function ProfileModal() {
  const { activeModal, closeModal } = useUiStore();
  const { username } = useAuthStore();

  const [tab, setTab] = useState('settings'); // 'settings' | 'achievements'
  const [accent, setAccent] = useState('indigo');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [profileData, setProfileData] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (activeModal === 'profile') {
      usersApi.getProfile().then((data) => {
        setProfileData(data);
        if (data.avatarUrl) setAvatarUrl(data.avatarUrl);
        if (data.accentColor) setAccent(data.accentColor);
      }).catch(() => {});
    }
  }, [activeModal]);

  if (activeModal !== 'profile') return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await usersApi.updateProfile({ avatarUrl, accentColor: accent });
      toast.success('Профіль оновлено!');
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Помилка збереження');
    } finally {
      setIsSaving(false);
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
          className="w-full max-w-lg bg-[#0e0e14] border border-white/15 rounded-3xl p-6 shadow-2xl relative max-h-[90vh] flex flex-col"
        >
          <button
            onClick={closeModal}
            className="absolute top-5 right-5 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-lg font-bold text-white">
              {username?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{username}</h3>
              <p className="text-xs text-indigo-300">
                Рівень {profileData?.level || 1} • {profileData?.xp || 0} XP
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-white/10 mb-4 gap-4">
            <button
              onClick={() => setTab('settings')}
              className={`pb-2 text-xs font-bold flex items-center gap-1.5 transition-colors ${
                tab === 'settings' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Palette className="w-3.5 h-3.5" /> Налаштування
            </button>
            <button
              onClick={() => setTab('achievements')}
              className={`pb-2 text-xs font-bold flex items-center gap-1.5 transition-colors ${
                tab === 'achievements' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" /> Досягнення
            </button>
          </div>

          {/* Tab Content */}
          <div className="overflow-y-auto flex-1 pr-1">
            {tab === 'settings' ? (
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Посилання на аватар (URL)
                  </label>
                  <input
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Акцентний колір
                  </label>
                  <div className="flex gap-2">
                    {ACCENT_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setAccent(c.id)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-transform ${
                          accent === c.id ? 'border-white scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: c.color }}
                      >
                        {accent === c.id && <Check className="w-4 h-4 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-md"
                  >
                    {isSaving ? 'Збереження...' : 'Зберегти зміни'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-2 py-2">
                <div className="p-3 bg-white/[0.04] rounded-xl border border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="text-xs font-bold text-white">Перший крок</div>
                      <div className="text-[10px] text-gray-400">Додати перший тайтл у колекцію</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                    Виконано
                  </span>
                </div>
                <div className="p-3 bg-white/[0.04] rounded-xl border border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="text-xs font-bold text-white">Справжній критик</div>
                      <div className="text-[10px] text-gray-400">Оцінити 5 тайтлів</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-gray-500">В процесі</span>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

