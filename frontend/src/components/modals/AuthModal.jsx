import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, LogIn, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/useAuthStore.js';
import useUiStore from '../../store/useUiStore.js';
import { useTranslation } from '../../i18n.js';

export default function AuthModal() {
  const { t } = useTranslation();
  const { activeModal, closeModal } = useUiStore();
  const { login, register, isLoading } = useAuthStore();

  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: '', password: '' });

  if (activeModal !== 'auth') return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isLogin) {
        await login(formData.username, formData.password);
        toast.success(`Вітаємо, ${formData.username}!`, { icon: '🚀' });
      } else {
        await register(formData.username, formData.password);
        toast.success('Акаунт успішно створено!', { icon: '🎉' });
      }
      setFormData({ username: '', password: '' });
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Помилка авторизації');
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
          className="w-full max-w-md bg-[#0e0e14] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl relative"
        >
          <button
            onClick={closeModal}
            className="absolute top-5 right-5 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-white">
                {isLogin ? t('auth_login_title') : t('auth_reg_title')}
              </h3>
              <p className="text-xs text-gray-400">
                {isLogin ? t('auth_login_sub') : t('auth_reg_sub')}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                {t('auth_name')}
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={32}
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                {t('auth_pass')}
              </label>
              <input
                type="password"
                required
                minLength={6}
                maxLength={72}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                t('auth_loading')
              ) : isLogin ? (
                <>
                  <LogIn className="w-4 h-4" /> {t('auth_btn_login')}
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" /> {t('auth_btn_reg')}
                </>
              )}
            </button>
          </form>

          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-xs text-indigo-300 hover:text-white transition-colors"
            >
              {isLogin ? t('auth_switch_to_reg') : t('auth_switch_to_login')}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

