import React, { useEffect } from 'react';
import { Layers, Heart, Trash2, Plus, Film, Gamepad2 } from 'lucide-react';
import useCommunityStore from '../../store/useCommunityStore.js';
import useAuthStore from '../../store/useAuthStore.js';
import useUiStore from '../../store/useUiStore.js';
import { useTranslation } from '../../i18n.js';

const THEME_STYLES = {
  indigo: 'from-indigo-950/60 via-[#111118] to-[#0b0b10] border-indigo-500/30',
  rose: 'from-rose-950/60 via-[#141014] to-[#0b0b10] border-rose-500/30',
  emerald: 'from-emerald-950/60 via-[#0f1614] to-[#0b0b10] border-emerald-500/30',
  amber: 'from-amber-950/60 via-[#16130e] to-[#0b0b10] border-amber-500/30',
};

export default function PublicPlaylists() {
  const { t } = useTranslation();
  const { username } = useAuthStore();
  const { openModal } = useUiStore();
  const { playlists, fetchPlaylists, likePlaylist } = useCommunityStore();

  useEffect(() => {
    if (playlists.length === 0) {
      fetchPlaylists();
    }
  }, [playlists.length, fetchPlaylists]);

  const handleDelete = (p) => {
    openModal('confirmDelete', { id: p._id, title: p.title, type: 'playlist' });
  };

  return (
    <div className="bg-[#0b0b12] border border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-xl">
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">{t('comm_playlists')}</h3>
            <p className="text-[11px] text-gray-400">Авторські добірки від спільноти Backlogger</p>
          </div>
        </div>

        <button
          onClick={() => openModal('createPlaylist')}
          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t('comm_create_playlist')}</span>
        </button>
      </div>

      {playlists.length === 0 ? (
        <div className="text-center py-8 text-xs text-gray-500">
          {t('empty_playlists_title') || 'Плейлистів поки немає'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {playlists.map((p) => {
            const style = THEME_STYLES[p.theme] || THEME_STYLES.indigo;
            const isOwner = p.curator === username || p.author?.username === username;

            return (
              <div
                key={p._id}
                className={`bg-gradient-to-br ${style} border rounded-2xl p-4 flex flex-col justify-between transition-all hover:-translate-y-0.5 shadow-lg relative`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
                      {p.category === 'movies' ? <Film className="w-3 h-3 text-rose-400" /> : <Gamepad2 className="w-3 h-3 text-indigo-400" />}
                      {p.curator || p.author?.username || 'Спільнота'}
                    </span>

                    <div className="flex items-center gap-1">
                      {isOwner && (
                        <button
                          onClick={() => handleDelete(p)}
                          className="p-1 text-gray-500 hover:text-red-400 transition-colors"
                          title="Видалити"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => likePlaylist(p._id)}
                        className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-rose-400 transition-colors ml-1"
                      >
                        <Heart className="w-3.5 h-3.5 text-rose-400" />
                        <span>{(p.likes || []).length}</span>
                      </button>
                    </div>
                  </div>

                  <h4 className="text-sm font-bold text-white mb-1.5">{p.title}</h4>
                  <p className="text-xs text-gray-300 line-clamp-2 leading-relaxed mb-3">{p.desc}</p>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-gray-400">
                  <span>{(p.games || p.items || []).length} тайтлів у добірці</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

