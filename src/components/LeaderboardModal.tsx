import React, { useState } from 'react';
import { Award, Flame, Globe2, Timer, Trophy, X } from 'lucide-react';
import { personalRecords } from '../game/personalRecords';
import { ALL_TRICK_IDS, TRICK_CATALOG } from '../game/magneticCombos';
import { GAME_MODES } from '../game/saveManager';
import { GameMode } from '../game/types';

interface LeaderboardModalProps {
  onClose: () => void;
}

type RecordsTab = 'modes' | 'splits' | 'sectors' | 'tricks';

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<RecordsTab>('modes');
  const records = personalRecords.getRecords();

  const totalTricksAllTime = ALL_TRICK_IDS.reduce(
    (sum, id) => sum + (records.lifetimeTricks[id] ?? 0),
    0
  );

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/85 p-4">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Trophy className="w-6 h-6 text-amber-400" />
            <div>
              <h2 className="text-xl font-display font-bold text-white">
                Hall of Fame & Pace Splits
              </h2>
              <p className="text-xs text-slate-400">
                Personal records across game modes, sector milestones, and magnetic tricks
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Hall of Fame"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-3 border-b border-slate-800 flex flex-wrap gap-2">
          {(
            [
              { id: 'modes', label: 'Mode Records', icon: Trophy },
              { id: 'splits', label: 'Pace Splits', icon: Timer },
              { id: 'sectors', label: 'Sector Clearance', icon: Globe2 },
              { id: 'tricks', label: 'Trick Mastery', icon: Flame },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 py-2.5 text-xs font-display font-bold rounded-t-lg border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? 'border-amber-400 text-amber-300 bg-slate-800/60'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'modes' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {GAME_MODES.map((m) => {
                const rec = records.modeRecords[m.mode as GameMode];
                return (
                  <div
                    key={m.mode}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-display font-bold text-white">
                          {m.name}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">{m.description}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-xs font-display font-extrabold text-amber-300">
                        Rank {rec?.bestStyleRank ?? 'C'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-800/80 text-xs">
                      <div>
                        <div className="text-slate-500">Best Distance</div>
                        <div className="font-mono-tabular font-bold text-cyan-300 text-sm">
                          {(rec?.bestDistance ?? 0).toLocaleString()} m
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">High Score</div>
                        <div className="font-mono-tabular font-bold text-amber-300 text-sm">
                          {(rec?.bestScore ?? 0).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">Runs Logged</div>
                        <div className="font-mono-tabular font-bold text-white text-sm">
                          {rec?.runsPlayed ?? 0}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'splits' && (
            <div className="space-y-3">
              <div className="text-xs text-slate-400 mb-2">
                Fastest elapsed times recorded from launch to each checkpoint:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {records.paceSplits.map((split) => {
                  const achieved = split.bestElapsedSec !== null;
                  return (
                    <div
                      key={split.distanceMeters}
                      className={`rounded-xl p-4 border ${
                        achieved
                          ? 'bg-slate-950 border-cyan-500/40'
                          : 'bg-slate-950/60 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-400">
                          {split.label}
                        </span>
                        {achieved && (
                          <Award className="w-4 h-4 text-cyan-400" />
                        )}
                      </div>
                      <div className="mt-2 text-2xl font-display font-extrabold font-mono-tabular text-white">
                        {achieved ? `${split.bestElapsedSec!.toFixed(1)}s` : '--.--'}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400 font-mono-tabular">
                        {split.bestScoreAtSplit !== null
                          ? `Best Split Score: ${split.bestScoreAtSplit.toLocaleString()}`
                          : 'Not yet reached'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'sectors' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {records.biomeRecords.map((b) => (
                <div
                  key={b.biomeIndex}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono-tabular text-cyan-400">
                      Sector {String(b.biomeIndex + 1).padStart(2, '0')}
                    </div>
                    <div className="text-sm font-display font-bold text-white truncate">
                      {b.biomeName}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 font-mono-tabular">
                      Visits: {b.visits} · Bosses Cleared: {b.bossesClearedHere}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[10px] text-slate-500">Peak Mark</div>
                    <div className="text-sm font-mono-tabular font-bold text-amber-300">
                      {b.highestDistanceInBiome.toLocaleString()} m
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'tricks' && (
            <div className="space-y-4">
              <div className="bg-slate-950 border border-amber-500/40 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-400">Highest Run Style Grade</div>
                  <div className="text-2xl font-display font-extrabold text-amber-300">
                    Rank {records.highestStyleRank} ·{' '}
                    <span className="font-mono-tabular">
                      {records.highestStylePoints.toLocaleString()} pts
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Lifetime Tricks Executed</div>
                  <div className="text-xl font-mono-tabular font-bold text-cyan-300">
                    {totalTricksAllTime.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ALL_TRICK_IDS.map((id) => {
                  const def = TRICK_CATALOG[id];
                  const count = records.lifetimeTricks[id] ?? 0;
                  return (
                    <div
                      key={id}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-display font-bold text-white">
                          {def.title}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {def.subtitle}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-mono-tabular font-bold text-cyan-300">
                          x{count}
                        </div>
                        <div className="text-[10px] text-amber-300 font-mono-tabular">
                          +{def.baseScore} base
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
