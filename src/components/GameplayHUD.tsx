import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Coins,
  Heart,
  KeyRound,
  Magnet,
  Pause,
  Shield,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { GameMode, HUDState, Polarity, SpecialEventType } from '../game/types';

interface GameplayHUDProps {
  hud: HUDState;
  sfxEnabled: boolean;
  showTouchControls: boolean;
  onSwitchPolarity: () => void;
  onEnergyBurst: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onJump: () => void;
  onSlide: () => void;
  onPause: () => void;
  onToggleAudio: () => void;
}

const MODE_TAG: Record<GameMode, string> = {
  [GameMode.STANDARD]: 'Infinite Run',
  [GameMode.TURBO_OVERDRIVE]: 'Turbo Overdrive',
  [GameMode.MAGNETIC_CHAOS_MODE]: 'Polarity Storm',
  [GameMode.HARDCORE_ONE_HP]: 'Hardcore 1 HP',
};

export const GameplayHUD: React.FC<GameplayHUDProps> = ({
  hud,
  sfxEnabled,
  showTouchControls,
  onSwitchPolarity,
  onEnergyBurst,
  onMoveLeft,
  onMoveRight,
  onJump,
  onSlide,
  onPause,
  onToggleAudio,
}) => {
  const isAttract = hud.polarity === Polarity.ATTRACT;
  const burstReady = hud.energyCharge >= 100;

  return (
    <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 md:p-6">
      {/* Polarity Switch Vignette */}
      {hud.polarityFlashTime > 0 && (
        <div
          className="fixed inset-0 pointer-events-none transition-opacity duration-150"
          style={{
            opacity: Math.min(0.45, hud.polarityFlashTime * 1.8),
            boxShadow: isAttract
              ? 'inset 0 0 90px rgba(56, 189, 248, 0.75)'
              : 'inset 0 0 90px rgba(239, 68, 68, 0.75)',
          }}
        />
      )}

      {/* Top Row */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left: Distance, Biome, Cycle, Flux Links */}
        <div className="bg-slate-950/88 border border-slate-700/70 rounded-xl px-4 py-3 min-w-[215px]">
          <div className="flex items-baseline justify-between gap-3">
            <div className="text-2xl md:text-3xl font-display font-bold text-white font-mono-tabular leading-none">
              {hud.distance.toLocaleString()}{' '}
              <span className="text-sm font-sans text-slate-400">m</span>
            </div>
            <span className="text-[11px] font-semibold text-amber-300 whitespace-nowrap">
              {MODE_TAG[hud.mode]}
            </span>
          </div>

          <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-300 whitespace-nowrap">
            <span className="text-cyan-300 font-medium">{hud.biomeName}</span>
            {hud.biomeCycle > 1 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300 font-semibold">
                  Cycle {hud.biomeCycle}
                </span>
              </>
            )}
          </div>

          <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400 font-mono-tabular whitespace-nowrap">
            <span>{hud.speed} km/h</span>
            <span aria-hidden="true">·</span>
            <span>{hud.difficultyTier}</span>
            <span aria-hidden="true">·</span>
            <span className={isAttract ? 'text-sky-300' : 'text-red-300'}>
              {hud.activeFieldLinks} links
            </span>
          </div>
          {hud.paceDeltaMeters !== null && (
            <div
              className={`mt-1 text-[10px] font-mono-tabular font-semibold ${
                hud.paceDeltaMeters >= 0 ? 'text-emerald-300' : 'text-slate-400'
              }`}
            >
              {hud.paceDeltaMeters >= 0
                ? `+${hud.paceDeltaMeters.toLocaleString()}m vs Best`
                : `${hud.paceDeltaMeters.toLocaleString()}m to Best`}
            </div>
          )}
          {hud.biomeAnomalyName && (
            <div className="mt-1 text-[10px] text-cyan-200/90 font-medium">
              Anomaly: {hud.biomeAnomalyName}
            </div>
          )}
          {hud.activeMutators.length > 0 && (
            <div className="mt-0.5 text-[10px] text-purple-300 font-medium">
              {hud.activeMutators.length} Active Mutator
              {hud.activeMutators.length > 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Top-Center: Score, Combo, Boss & Event */}
        <div className="flex flex-col items-center gap-2 max-w-md w-full">
          <div className="bg-slate-950/88 border border-slate-700/70 rounded-xl px-5 py-2.5 flex items-center gap-5">
            <div className="text-center">
              <div className="text-[11px] text-slate-400 font-medium">Score</div>
              <div className="text-xl md:text-2xl font-display font-bold text-white font-mono-tabular leading-tight">
                {hud.score.toLocaleString()}
              </div>
            </div>
            <div className="h-8 w-px bg-slate-700/70" />
            <div className="min-w-[68px]">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[11px] text-slate-400">Combo</span>
                <span
                  className={`text-lg font-display font-extrabold font-mono-tabular ${
                    hud.multiplier >= 5
                      ? 'text-amber-400'
                      : hud.multiplier >= 3
                        ? 'text-cyan-400'
                        : 'text-slate-100'
                  }`}
                >
                  x{hud.multiplier}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-transform duration-75 origin-left"
                  style={{ transform: `scaleX(${hud.comboProgress})` }}
                />
              </div>
            </div>
            <div className="h-8 w-px bg-slate-700/70" />
            <div className="text-center min-w-[42px]">
              <div className="text-[11px] text-slate-400">Style</div>
              <div className="text-lg font-display font-black text-amber-300 leading-tight">
                {hud.styleRank}
              </div>
            </div>
          </div>

          {/* Boss Health & Armor Plates */}
          {hud.bossActive && (
            <div className="w-full max-w-sm bg-slate-950/92 border border-red-500/75 rounded-xl px-4 py-2.5">
              <div className="flex items-center justify-between text-xs font-display font-bold text-red-300 mb-1">
                <span>{hud.bossName}</span>
                <span className="font-mono-tabular">
                  Stage {hud.bossStage} · {hud.bossHealth}/{hud.bossMaxHealth}
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-500 transition-all duration-150"
                  style={{
                    width: `${Math.max(0, (hud.bossHealth / Math.max(1, hud.bossMaxHealth)) * 100)}%`,
                  }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-amber-300 font-semibold truncate">
                  {hud.bossWaveLabel || 'INCOMING BARRAGE'}
                </span>
                <div className="flex items-center gap-1 shrink-0" aria-label="Boss armor plates">
                  {[0, 1, 2].map((plateIdx) => (
                    <span
                      key={plateIdx}
                      className={`w-3.5 h-1.5 rounded-sm ${
                        plateIdx < hud.bossArmorPlates
                          ? 'bg-orange-400'
                          : 'bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Special Magnetic Event Banner */}
          {hud.activeEvent !== SpecialEventType.NONE && !hud.bossActive && (
            <div className="bg-amber-950/92 border border-amber-500/70 rounded-lg px-4 py-1.5 text-xs font-display font-bold text-amber-200 flex items-center gap-3 whitespace-nowrap">
              <span>{hud.eventLabel}</span>
              <span className="font-mono-tabular text-amber-400">
                {hud.eventTimer.toFixed(1)}s
              </span>
            </div>
          )}

          {/* Dynamic Callout */}
          {hud.calloutText && (
            <div
              key={hud.calloutId}
              className={`px-4 py-1.5 rounded-lg text-sm font-display font-extrabold tracking-wide border ${
                hud.calloutTone === 'gold'
                  ? 'bg-amber-950/92 border-amber-400 text-amber-200'
                  : hud.calloutTone === 'repel' || hud.calloutTone === 'danger'
                    ? 'bg-red-950/92 border-red-400 text-red-200'
                    : 'bg-sky-950/92 border-sky-400 text-sky-200'
              }`}
            >
              {hud.calloutText}
            </div>
          )}

          {/* Contextual Tactical Coach Hint */}
          {hud.tacticalHint && !hud.bossActive && (
            <div className="bg-slate-950/90 border border-cyan-500/50 rounded-xl px-4 py-2 max-w-sm text-center">
              <div className="text-[11px] font-display font-bold text-cyan-300">
                {hud.tacticalHint.title}
              </div>
              <div className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                {hud.tacticalHint.message}
              </div>
            </div>
          )}
        </div>

        {/* Top-Right: Health, Currency & Controls */}
        <div className="flex flex-col items-end gap-2">
          <div className="bg-slate-950/88 border border-slate-700/70 rounded-xl px-4 py-2.5 flex items-center gap-4">
            <div
              className="flex items-center gap-1"
              aria-label={`Health ${hud.health} of ${hud.maxHealth}`}
            >
              {Array.from({ length: hud.maxHealth }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`w-5 h-5 ${
                    idx < hud.health ? 'text-red-500 fill-red-500' : 'text-slate-700'
                  }`}
                />
              ))}
              {hud.hasShield && (
                <Shield className="w-5 h-5 text-sky-400 fill-sky-400/30 ml-1" />
              )}
            </div>

            <div className="h-6 w-px bg-slate-700/70" />

            <div className="flex items-center gap-3 font-mono-tabular text-sm font-bold">
              <span className="flex items-center gap-1.5 text-amber-300">
                <Coins className="w-4 h-4" />
                {hud.coins}
              </span>
              <span className="flex items-center gap-1.5 text-cyan-300">
                <KeyRound className="w-4 h-4" />
                {hud.keys}
              </span>
            </div>

            <div className="flex items-center gap-1.5 pointer-events-auto">
              <button
                type="button"
                onClick={onToggleAudio}
                aria-label="Toggle Sound"
                className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition-colors cursor-pointer"
              >
                {sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={onPause}
                aria-label="Pause Game"
                className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition-colors cursor-pointer"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </div>

          {hud.activePowerUps.length > 0 && (
            <div className="flex flex-col items-end gap-1.5">
              {hud.activePowerUps.map((pu) => (
                <div
                  key={pu.type}
                  className="bg-slate-950/90 border border-slate-700/70 rounded-lg px-3 py-1.5 min-w-[165px]"
                >
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span style={{ color: pu.color }}>{pu.label}</span>
                    <span className="font-mono-tabular text-slate-300 ml-2">
                      {pu.remaining.toFixed(1)}s
                    </span>
                  </div>
                  <div className="mt-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        backgroundColor: pu.color,
                        width: `${Math.max(0, (pu.remaining / pu.duration) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {hud.trickFeed.length > 0 && (
            <div className="flex flex-col items-end gap-1">
              {hud.trickFeed.map((t) => (
                <div
                  key={t.uid}
                  className={`px-3 py-1 rounded-lg border text-[11px] font-display font-bold flex items-center gap-2 whitespace-nowrap ${
                    t.tone === 'gold'
                      ? 'bg-amber-950/90 border-amber-400/70 text-amber-200'
                      : t.tone === 'repel'
                        ? 'bg-red-950/90 border-red-400/70 text-red-200'
                        : 'bg-sky-950/90 border-sky-400/70 text-sky-200'
                  }`}
                >
                  <span>{t.title}</span>
                  <span className="font-mono-tabular">+{t.bonusScore}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Controls Bar */}
      <div className="flex items-end justify-between gap-4">
        <div
          className={`pointer-events-auto flex items-center gap-2 ${
            showTouchControls ? 'flex' : 'flex md:hidden'
          }`}
        >
          <button
            type="button"
            onClick={onMoveLeft}
            aria-label="Move Left"
            className="w-12 h-12 rounded-xl bg-slate-950/88 border border-slate-700 text-white flex items-center justify-center active:scale-95"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onMoveRight}
            aria-label="Move Right"
            className="w-12 h-12 rounded-xl bg-slate-950/88 border border-slate-700 text-white flex items-center justify-center active:scale-95"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

        <div className="mx-auto pointer-events-auto flex items-center gap-3">
          <button
            type="button"
            onClick={onSwitchPolarity}
            className={`px-6 py-3.5 rounded-xl font-display font-extrabold text-sm md:text-base tracking-wide border-2 transition-transform active:scale-95 flex items-center gap-3 cursor-pointer whitespace-nowrap shrink-0 ${
              isAttract
                ? 'bg-sky-600/95 hover:bg-sky-500 border-sky-300 text-white shadow-lg shadow-sky-950/60'
                : 'bg-red-600/95 hover:bg-red-500 border-red-300 text-white shadow-lg shadow-red-950/60'
            }`}
          >
            <Magnet className="w-5 h-5" />
            <span>{isAttract ? 'ATTRACT MODE' : 'REPEL MODE'}</span>
            <span className="text-xs font-mono-tabular opacity-80 hidden sm:inline">
              [Q / E]
            </span>
          </button>

          <button
            type="button"
            onClick={onEnergyBurst}
            disabled={!burstReady}
            className={`relative overflow-hidden px-4 py-3.5 rounded-xl font-display font-bold text-xs md:text-sm border transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${
              burstReady
                ? 'bg-amber-500 hover:bg-amber-400 border-amber-200 text-slate-950 cursor-pointer active:scale-95'
                : 'bg-slate-950/88 border-slate-700 text-slate-300 cursor-not-allowed'
            }`}
          >
            {!burstReady && (
              <span
                className="absolute inset-y-0 left-0 bg-amber-500/20 pointer-events-none"
                style={{ width: `${hud.energyCharge}%` }}
              />
            )}
            <Zap className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Burst</span>
            <span className="font-mono-tabular relative z-10">{hud.energyCharge}%</span>
            <span className="hidden sm:inline text-[11px] opacity-75 relative z-10">[F]</span>
          </button>
        </div>

        <div
          className={`pointer-events-auto flex items-center gap-2 ${
            showTouchControls ? 'flex' : 'flex md:hidden'
          }`}
        >
          <button
            type="button"
            onClick={onJump}
            aria-label="Jump"
            className="w-12 h-12 rounded-xl bg-slate-950/88 border border-slate-700 text-white flex items-center justify-center active:scale-95"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onSlide}
            aria-label="Slide"
            className="w-12 h-12 rounded-xl bg-slate-950/88 border border-slate-700 text-white flex items-center justify-center active:scale-95"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
