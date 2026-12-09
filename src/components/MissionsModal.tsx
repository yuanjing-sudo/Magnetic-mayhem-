import React, { useState } from 'react';
import { Award, CheckCircle2, Coins, KeyRound, Target, X } from 'lucide-react';
import { saveManager } from '../game/saveManager';
import { SaveData } from '../game/types';

interface MissionsModalProps {
  initialTab?: 'missions' | 'achievements';
  onClose: () => void;
  onDataChanged: () => void;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({
  initialTab = 'missions',
  onClose,
  onDataChanged,
}) => {
  const [tab, setTab] = useState(initialTab);
  const [data, setData] = useState<SaveData>(() => ({ ...saveManager.getData() }));

  const refresh = () => {
    setData({ ...saveManager.getData() });
    onDataChanged();
  };

  const dailyMissions = data.missions.filter((m) => m.isDaily);
  const careerMissions = data.missions.filter((m) => !m.isDaily);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="w-full max-w-3xl max-h-[86vh] bg-slate-900 border border-slate-700 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTab('missions')}
              className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                tab === 'missions'
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Target className="w-4 h-4" />
              <span>Missions</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('achievements')}
              className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                tab === 'achievements'
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Achievements</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-6 space-y-6">
          {tab === 'missions' ? (
            <>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-display font-bold text-white">
                    Daily Missions
                  </h3>
                  <span className="text-xs text-slate-400 font-mono-tabular">
                    Resets daily · {data.lastDailyDate}
                  </span>
                </div>
                <div className="space-y-3">
                  {dailyMissions.map((m) => {
                    const done = m.progress >= m.target;
                    const pct = Math.min(100, (m.progress / m.target) * 100);
                    return (
                      <div
                        key={m.id}
                        className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-semibold text-white">{m.title}</span>
                            <span className="font-mono-tabular text-xs text-slate-300">
                              {m.progress.toLocaleString()} / {m.target.toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">{m.description}</p>
                          <div className="mt-2.5 h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-cyan-400"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-xs font-mono-tabular text-amber-300 flex items-center gap-2">
                            <span className="flex items-center gap-1">
                              <Coins className="w-3.5 h-3.5" />
                              {m.rewardCoins}
                            </span>
                            <span className="flex items-center gap-1 text-cyan-300">
                              <KeyRound className="w-3.5 h-3.5" />
                              {m.rewardKeys}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={!done || m.claimed}
                            onClick={() => {
                              if (saveManager.claimMission(m.id)) refresh();
                            }}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                              m.claimed
                                ? 'bg-slate-800 text-slate-500 cursor-default'
                                : done
                                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {m.claimed ? 'Claimed' : done ? 'Claim' : 'In Progress'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-base font-display font-bold text-white mb-3">
                  Career Missions
                </h3>
                <div className="space-y-3">
                  {careerMissions.map((m) => {
                    const done = m.progress >= m.target;
                    const pct = Math.min(100, (m.progress / m.target) * 100);
                    return (
                      <div
                        key={m.id}
                        className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-semibold text-white">{m.title}</span>
                            <span className="font-mono-tabular text-xs text-slate-300">
                              {m.progress.toLocaleString()} / {m.target.toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">{m.description}</p>
                          <div className="mt-2.5 h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-sky-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-xs font-mono-tabular text-amber-300 flex items-center gap-2">
                            <span className="flex items-center gap-1">
                              <Coins className="w-3.5 h-3.5" />
                              {m.rewardCoins}
                            </span>
                            <span className="flex items-center gap-1 text-cyan-300">
                              <KeyRound className="w-3.5 h-3.5" />
                              {m.rewardKeys}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={!done || m.claimed}
                            onClick={() => {
                              if (saveManager.claimMission(m.id)) refresh();
                            }}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                              m.claimed
                                ? 'bg-slate-800 text-slate-500 cursor-default'
                                : done
                                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {m.claimed ? 'Claimed' : done ? 'Claim' : 'In Progress'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.achievements.map((a) => {
                const pct = Math.min(100, (a.progress / a.target) * 100);
                return (
                  <div
                    key={a.id}
                    className={`bg-slate-950 border rounded-xl p-4 ${
                      a.unlocked ? 'border-amber-500/70' : 'border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-white text-sm">
                        {a.title}
                      </span>
                      {a.unlocked ? (
                        <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                      ) : (
                        <span className="font-mono-tabular text-xs text-slate-400">
                          {a.progress.toLocaleString()} / {a.target.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{a.description}</p>
                    <div className="mt-3 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${a.unlocked ? 'bg-amber-400' : 'bg-slate-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        {a.unlocked ? 'Unlocked & Rewarded' : 'Reward'}
                      </span>
                      <span className="font-mono-tabular text-amber-300 flex items-center gap-2">
                        <span>+{a.rewardCoins} Coins</span>
                        <span className="text-cyan-300">+{a.rewardKeys} Keys</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
