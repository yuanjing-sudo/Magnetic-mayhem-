import React, { useMemo } from 'react';
import { BarChart3, Clock, Compass, Flame, Shield, Trophy, X, Zap } from 'lucide-react';
import { GAME_MODES, saveManager } from '../game/saveManager';
import { soundEngine } from '../game/audio';
import { computeMasterySummary } from '../game/masterySystem';
import { GameMode } from '../game/types';

interface StatsModalProps {
  onClose: () => void;
}

const MODE_LABELS: Record<GameMode, string> = {
  [GameMode.STANDARD]: 'Infinite Run',
  [GameMode.TURBO_OVERDRIVE]: 'Turbo Overdrive',
  [GameMode.MAGNETIC_CHAOS_MODE]: 'Polarity Storm',
  [GameMode.HARDCORE_ONE_HP]: 'Hardcore Dipole',
};

export const StatsModal: React.FC<StatsModalProps> = ({ onClose }) => {
  const data = saveManager.getData();

  const analytics = useMemo(() => {
    const totalOwnedCosmetics =
      data.ownedSkins.length +
      data.ownedEffects.length +
      data.ownedTrails.length +
      data.ownedEnvironments.length;

    const avgDistance =
      data.totalRuns > 0 ? Math.round(data.totalDistance / data.totalRuns) : 0;

    const modeCounts = GAME_MODES.map((m) => {
      const matching = data.runHistory.filter((r) => r.mode === m.mode);
      const bestDist = matching.reduce((acc, r) => Math.max(acc, r.distance), 0);
      return {
        mode: m.mode,
        name: m.name,
        accentHex: m.accentHex,
        runs: matching.length,
        bestDist,
      };
    });

    const biomeCountMap = new Map<string, number>();
    for (const r of data.runHistory) {
      biomeCountMap.set(r.biomeReached, (biomeCountMap.get(r.biomeReached) || 0) + 1);
    }
    const topBiomes = Array.from(biomeCountMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const unlockedAchievements = data.achievements.filter((a) => a.unlocked).length;
    const mastery = computeMasterySummary(data);

    return {
      totalOwnedCosmetics,
      avgDistance,
      modeCounts,
      topBiomes,
      unlockedAchievements,
      mastery,
    };
  }, [data]);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/85 p-4">
      <div className="w-full max-w-5xl max-h-[88vh] bg-slate-900 border border-slate-700 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <h2 className="text-xl font-display font-bold text-white">
                Career Telemetry & Run History
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Lifetime magnetic survival records across all modes and sectors
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUIClick();
              onClose();
            }}
            aria-label="Close Statistics"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-6 space-y-6">
          {/* Pilot Mastery Rank Banner */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2.5 text-xs">
                <span className="font-semibold text-slate-400">Pilot Mastery Rank</span>
                <span aria-hidden="true">·</span>
                <span
                  className="font-display font-bold"
                  style={{ color: analytics.mastery.currentTier.accentHex }}
                >
                  Level {analytics.mastery.currentTier.level} — {analytics.mastery.currentTier.title}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {analytics.mastery.currentTier.perksLabel}
              </p>
              <div className="mt-3 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full transition-all duration-200"
                  style={{
                    width: `${Math.round(analytics.mastery.progressToNext * 100)}%`,
                    backgroundColor: analytics.mastery.currentTier.accentHex,
                  }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono-tabular text-slate-400">
                <span>{analytics.mastery.points.toLocaleString()} Mastery Pts</span>
                <span>
                  {analytics.mastery.nextTier
                    ? `Next: ${analytics.mastery.nextTier.title} (${analytics.mastery.nextTier.minPoints.toLocaleString()} pts)`
                    : 'Maximum Rank Reached'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 shrink-0">
              <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-center">
                <div className="text-[10px] text-slate-400">Upgrades</div>
                <div className="text-sm font-display font-bold text-sky-300 font-mono-tabular">
                  {analytics.mastery.upgradeCompletionPct}%
                </div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-center">
                <div className="text-[10px] text-slate-400">Armory</div>
                <div className="text-sm font-display font-bold text-cyan-300 font-mono-tabular">
                  {analytics.mastery.armoryCompletionPct}%
                </div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-center">
                <div className="text-[10px] text-slate-400">Awards</div>
                <div className="text-sm font-display font-bold text-amber-300 font-mono-tabular">
                  {analytics.mastery.achievementCompletionPct}%
                </div>
              </div>
            </div>
          </div>

          {/* Primary Lifetime KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>Best Distance</span>
              </div>
              <div className="text-xl font-display font-bold text-white font-mono-tabular mt-1">
                {data.bestDistance.toLocaleString()} m
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                <span>Best Score</span>
              </div>
              <div className="text-xl font-display font-bold text-cyan-300 font-mono-tabular mt-1">
                {data.bestScore.toLocaleString()}
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Compass className="w-3.5 h-3.5 text-sky-400" />
                <span>Total Distance</span>
              </div>
              <div className="text-xl font-display font-bold text-white font-mono-tabular mt-1">
                {data.totalDistance.toLocaleString()} m
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Flame className="w-3.5 h-3.5 text-orange-400" />
                <span>Average Run</span>
              </div>
              <div className="text-xl font-display font-bold text-white font-mono-tabular mt-1">
                {analytics.avgDistance.toLocaleString()} m
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                <span>Total Runs</span>
              </div>
              <div className="text-xl font-display font-bold text-emerald-300 font-mono-tabular mt-1">
                {data.totalRuns.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Secondary Combat & Magnetic Telemetry */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <div className="text-xs text-slate-400">Lifetime Coins Earned</div>
              <div className="text-lg font-display font-bold text-amber-300 font-mono-tabular mt-0.5">
                {data.totalCoinsEarned.toLocaleString()}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <div className="text-xs text-slate-400">Enemies Repelled</div>
              <div className="text-lg font-display font-bold text-red-300 font-mono-tabular mt-0.5">
                {data.totalEnemiesRepelled.toLocaleString()}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <div className="text-xs text-slate-400">Chain Reactions</div>
              <div className="text-lg font-display font-bold text-orange-300 font-mono-tabular mt-0.5">
                {data.totalChainReactions.toLocaleString()}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <div className="text-xs text-slate-400">Switches Activated</div>
              <div className="text-lg font-display font-bold text-cyan-300 font-mono-tabular mt-0.5">
                {data.totalSwitchesActivated.toLocaleString()}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <div className="text-xs text-slate-400">Bosses Defeated</div>
              <div className="text-lg font-display font-bold text-purple-300 font-mono-tabular mt-0.5">
                {data.totalBossesDefeated.toLocaleString()}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <div className="text-xs text-slate-400">Objects Collected</div>
              <div className="text-lg font-display font-bold text-white font-mono-tabular mt-0.5">
                {data.totalObjectsCollected.toLocaleString()}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <div className="text-xs text-slate-400">Peak Multiplier</div>
              <div className="text-lg font-display font-bold text-amber-300 font-mono-tabular mt-0.5">
                x{data.highestMultiplier}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <div className="text-xs text-slate-400">Achievements / Armory</div>
              <div className="text-lg font-display font-bold text-white font-mono-tabular mt-0.5">
                {analytics.unlockedAchievements}/{data.achievements.length} ·{' '}
                {analytics.totalOwnedCosmetics}
              </div>
            </div>
          </div>

          {/* Mode Breakdown & Sector Reached */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <h3 className="text-sm font-display font-bold text-white mb-3">
                Recent Runs by Game Mode
              </h3>
              <div className="space-y-2.5">
                {analytics.modeCounts.map((m) => (
                  <div
                    key={m.mode}
                    className="flex items-center justify-between text-xs bg-slate-900 border border-slate-800/80 rounded-lg px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: m.accentHex }}
                      />
                      <span className="font-semibold text-white">{m.name}</span>
                    </div>
                    <div className="font-mono-tabular text-slate-300">
                      {m.runs} runs · Best {m.bestDist.toLocaleString()} m
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <h3 className="text-sm font-display font-bold text-white mb-3">
                Most Visited Termination Sectors
              </h3>
              {analytics.topBiomes.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  Complete runs to populate sector telemetry.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {analytics.topBiomes.map(([biomeName, count]) => (
                    <div key={biomeName} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-200 font-medium">{biomeName}</span>
                        <span className="font-mono-tabular text-cyan-300">
                          {count} {count === 1 ? 'run' : 'runs'}
                        </span>
                      </div>
                      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-cyan-400"
                          style={{
                            width: `${Math.min(100, (count / Math.max(1, data.runHistory.length)) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Scrollable Run History Table */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-display font-bold text-white">
                <Clock className="w-4 h-4 text-sky-400" />
                <span>Run History (Last {data.runHistory.length} Runs)</span>
              </div>
            </div>

            {data.runHistory.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">
                No completed runs recorded yet. Launch a run to start tracking telemetry.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-4 font-semibold">Mode</th>
                      <th className="py-2.5 px-4 font-semibold">Sector Reached</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Distance</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Score</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Coins</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Repelled</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Chains</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Bosses</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {data.runHistory.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-900/60">
                        <td className="py-2.5 px-4 font-medium text-white whitespace-nowrap">
                          {MODE_LABELS[entry.mode] || entry.mode}
                        </td>
                        <td className="py-2.5 px-4 text-cyan-300 whitespace-nowrap">
                          {entry.biomeReached}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono-tabular font-semibold text-white">
                          {entry.distance.toLocaleString()} m
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono-tabular text-sky-300">
                          {entry.score.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono-tabular text-amber-300">
                          +{entry.coinsEarned}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono-tabular text-red-300">
                          {entry.enemiesRepelled}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono-tabular text-orange-300">
                          {entry.chainReactions}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono-tabular text-purple-300">
                          {entry.bossesDefeated}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
