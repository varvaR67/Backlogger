import React, { useEffect } from 'react';
import { Trophy, Medal, Crown, Shield } from 'lucide-react';
import useCommunityStore from '../../store/useCommunityStore.js';
import { useTranslation } from '../../i18n.js';

export default function LeaderboardList() {
  const { t } = useTranslation();
  const { leaderboard, fetchLeaderboard } = useCommunityStore();

  useEffect(() => {
    if (leaderboard.length === 0) {
      fetchLeaderboard();
    }
  }, [leaderboard.length, fetchLeaderboard]);

  const getRankBadge = (index) => {
    if (index === 0) {
      return (
        <div className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center">
          <Crown className="w-4 h-4" />
        </div>
      );
    }
    if (index === 1) {
      return (
        <div className="w-7 h-7 rounded-full bg-slate-300/20 text-slate-200 border border-slate-300/40 flex items-center justify-center">
          <Medal className="w-4 h-4" />
        </div>
      );
    }
    if (index === 2) {
      return (
        <div className="w-7 h-7 rounded-full bg-amber-700/20 text-amber-600 border border-amber-700/40 flex items-center justify-center">
          <Medal className="w-4 h-4" />
        </div>
      );
    }
    return (
      <div className="w-7 h-7 rounded-full bg-white/[0.04] text-gray-400 flex items-center justify-center text-xs font-bold">
        #{index + 1}
      </div>
    );
  };

  return (
    <div className="bg-[#0b0b12] border border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-xl">
      <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-white/10">
        <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <Trophy className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white">{t('comm_leaderboard')}</h3>
          <p className="text-[11px] text-gray-400">Глобальний рейтинг за заробленим XP</p>
        </div>
      </div>

      {leaderboard.length === 0 ? (
        <div className="text-center py-8 text-xs text-gray-500">
          {t('empty_leaderboard_title') || 'Рейтинг гравців ще не сформовано'}
        </div>
      ) : (
        <div className="space-y-2">
          {leaderboard.map((user, idx) => (
            <div
              key={user.userId || idx}
              className="p-3 bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 rounded-2xl flex items-center justify-between transition-colors"
            >
              <div className="flex items-center gap-3">
                {getRankBadge(idx)}
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    {user.username || 'Гравець'}
                    <span className="text-[9px] font-black bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-500/30">
                      LVL {user.level || 1}
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-400">
                    {user.completedCount || 0} пройдено • {user.totalHours || 0} {t('hours_short')}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-black text-amber-300">{user.xp || 0} XP</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

