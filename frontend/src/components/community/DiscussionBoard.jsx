import React, { useState, useEffect } from 'react';
import { MessageSquare, Heart, Send, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import useCommunityStore from '../../store/useCommunityStore.js';
import useAuthStore from '../../store/useAuthStore.js';
import { useTranslation } from '../../i18n.js';

export default function DiscussionBoard() {
  const { t } = useTranslation();
  const { token } = useAuthStore();
  const { discussions, fetchDiscussions, createDiscussion, replyDiscussion, likeDiscussion } = useCommunityStore();

  const [expandedId, setExpandedId] = useState(null);
  const [replyText, setReplyText] = useState({});
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (discussions.length === 0) {
      fetchDiscussions();
    }
  }, [discussions.length, fetchDiscussions]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    await createDiscussion({ title: newTitle.trim(), content: newContent.trim() });
    setNewTitle('');
    setNewContent('');
    setShowForm(false);
  };

  const handleReply = async (discId) => {
    const text = replyText[discId]?.trim();
    if (!text) return;
    await replyDiscussion(discId, text);
    setReplyText((prev) => ({ ...prev, [discId]: '' }));
  };

  return (
    <div className="bg-[#0b0b12] border border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-xl">
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Обговорення</h3>
            <p className="text-[11px] text-gray-400">Ділися думками та враженнями зі спільнотою</p>
          </div>
        </div>
        {token && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Створити тему</span>
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mb-5 p-4 bg-white/[0.03] border border-white/10 rounded-2xl space-y-3">
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Тема обговорення..."
            className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
          <textarea
            rows={2}
            required
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Твоє повідомлення..."
            className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all"
          >
            {t('btn_publish')}
          </button>
        </form>
      )}

      {discussions.length === 0 ? (
        <div className="text-center py-8 text-xs text-gray-500">
          {t('empty_discussions_title') || 'Обговорень поки немає'}
        </div>
      ) : (
        <div className="space-y-3">
          {discussions.map((d) => (
            <div key={d._id} className="p-4 bg-white/[0.03] border border-white/5 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-indigo-300">{d.author?.username || 'Користувач'}</span>
                <span className="text-[10px] text-gray-500">{new Date(d.createdAt).toLocaleDateString()}</span>
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-white">{d.title}</h4>
              <p className="text-xs text-gray-300 leading-relaxed">{d.content}</p>

              <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs text-gray-400">
                <button
                  onClick={() => likeDiscussion(d._id)}
                  className="flex items-center gap-1.5 hover:text-rose-400 transition-colors"
                >
                  <Heart className="w-3.5 h-3.5 text-rose-400" />
                  <span>{(d.likes || []).length}</span>
                </button>
                <button
                  onClick={() => setExpandedId(expandedId === d._id ? null : d._id)}
                  className="flex items-center gap-1 hover:text-white transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{(d.replies || []).length} коментарів</span>
                  {expandedId === d._id ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {expandedId === d._id && (
                <div className="pt-3 border-t border-white/10 space-y-2">
                  {(d.replies || []).map((r, i) => (
                    <div key={i} className="p-2.5 bg-black/40 rounded-xl text-xs">
                      <div className="font-bold text-indigo-300 text-[10px] mb-0.5">{r.author?.username || 'Гість'}</div>
                      <div className="text-gray-200">{r.text}</div>
                    </div>
                  ))}
                  {token && (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={replyText[d._id] || ''}
                        onChange={(e) => setReplyText({ ...replyText, [d._id]: e.target.value })}
                        placeholder="Напиши відповідь..."
                        className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        onClick={() => handleReply(d._id)}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all"
                      >
                        <Send className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

