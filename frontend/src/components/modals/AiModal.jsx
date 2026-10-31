import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import useUiStore from '../../store/useUiStore.js';
import * as aiApi from '../../api/aiApi.js';
import { useTranslation } from '../../i18n.js';

export default function AiModal() {
  const { t, lang } = useTranslation();
  const { activeModal, closeModal, activeTab } = useUiStore();
  const mode = activeTab === 'movies' ? 'movies' : 'games';

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (activeModal === 'ai' && messages.length === 0) {
      setMessages([
        {
          role: 'assistant',
          content: mode === 'movies' ? t('ai_greeting_movies') : t('ai_greeting_games'),
        },
      ]);
    }
  }, [activeModal, mode, t, messages.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (activeModal !== 'ai') return null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input.trim() };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    try {
      const data = await aiApi.chat({
        prompt: userMsg.content,
        mode,
        lang,
        history: messages.slice(-6),
      });
      setMessages([...newHistory, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Помилка ШІ-порадника');
      setMessages([...newHistory, { role: 'assistant', content: 'Вибачте, сталася помилка при зверненні до ШІ.' }]);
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
          className="w-full max-w-xl bg-[#0e0e14] border border-white/15 rounded-3xl p-5 sm:p-6 shadow-2xl relative h-[600px] max-h-[85vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-white/10 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  {mode === 'movies' ? t('nav_ai_cinema') : t('nav_ai')}
                  <Sparkles className="w-3 h-3 text-purple-400" />
                </h3>
                <p className="text-[10px] text-gray-400">{t('ai_sub')}</p>
              </div>
            </div>
            <button onClick={closeModal} className="text-gray-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages body */}
          <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white/[0.06] border border-white/10 text-gray-200'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/[0.06] border border-white/10 text-purple-300 rounded-2xl px-3.5 py-2 italic text-[11px] animate-pulse">
                  {t('ai_thinking')}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input field */}
          <form onSubmit={handleSend} className="pt-2 border-t border-white/10 flex gap-2 shrink-0">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={mode === 'movies' ? t('ai_ph_movies') : t('ai_ph_games')}
              className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold transition-all flex items-center justify-center"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

