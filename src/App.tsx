import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Atom,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Coins,
  Eye,
  KeyRound,
  Magnet,
  Play,
  RotateCcw,
  Settings,
  ShoppingBag,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { MagnetMayhemEngine } from './game/gameEngine';
import { GameMode, GameStatus, HUDState, Polarity, SpecialEventType } from './game/types';
import { GAME_MODES, saveManager } from './game/saveManager';
import { BIOMES } from './game/environment';
import {
  calculateMutatorMultipliers,
  getDailyChallengeSpec,
  MutatorId,
  RUN_MUTATORS,
} from './game/mutators';
import { soundEngine } from './game/audio';
import { computeMasterySummary } from './game/masterySystem';
import { GameplayHUD } from './components/GameplayHUD';
import { ShopModal, ShopTabId } from './components/ShopModal';
import { MissionsModal } from './components/MissionsModal';
import { SettingsModal } from './components/SettingsModal';
import { CodexModal } from './components/CodexModal';
import { StatsModal } from './components/StatsModal';
import { PhysicsLabModal } from './components/PhysicsLabModal';
import { TrainingModal } from './components/TrainingModal';
import { RunTelemetryModal } from './components/RunTelemetryModal';
import { LeaderboardModal } from './components/LeaderboardModal';

const INITIAL_HUD: HUDState = {
  status: GameStatus.MENU,
  mode: GameMode.STANDARD,
  distance: 0,
  score: 0,
  coins: 0,
  keys: 0,
  health: 3,
  maxHealth: 3,
  hasShield: false,
  polarity: Polarity.ATTRACT,
  multiplier: 1,
  comboCount: 0,
  comboProgress: 0,
  energyCharge: 40,
  speed: 70,
  difficultyTier: 'Beginner',
  biomeIndex: 0,
  biomeName: 'Neon Magnetic City',
  biomeCycle: 1,
  activeEvent: SpecialEventType.NONE,
  eventTimer: 0,
  eventLabel: '',
  activePowerUps: [],
  bossActive: false,
  bossName: '',
  bossWaveLabel: '',
  bossHealth: 0,
  bossMaxHealth: 1,
  bossArmorPlates: 3,
  bossStage: 1,
  calloutText: '',
  calloutId: 0,
  calloutTone: 'attract',
  polarityFlashTime: 0,
  activeFieldLinks: 0,
  activeMutators: [],
  biomeAnomalyName: 'Grid Flux Boost',
  tacticalHint: null,
  styleRank: 'C',
  trickFeed: [],
  paceDeltaMeters: null,
  runStats: null,
};

type ActiveModal =
  | null
  | { type: 'shop'; tab: ShopTabId }
  | { type: 'missions'; tab: 'missions' | 'achievements' }
  | { type: 'settings' }
  | { type: 'codex' }
  | { type: 'stats' }
  | { type: 'lab' }
  | { type: 'manual' }
  | { type: 'telemetry' }
  | { type: 'records' };

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<MagnetMayhemEngine | null>(null);

  const [hud, setHud] = useState<HUDState>(INITIAL_HUD);
  const [saveSnapshot, setSaveSnapshot] = useState(() => ({ ...saveManager.getData() }));
  const [modal, setModal] = useState<ActiveModal>(null);
  const [selectedMode, setSelectedMode] = useState<GameMode>(GameMode.STANDARD);
  const [selectedMutators, setSelectedMutators] = useState<MutatorId[]>([]);

  const dailySpec = useMemo(() => getDailyChallengeSpec(), []);
  const mutatorTotals = useMemo(
    () => calculateMutatorMultipliers(selectedMutators),
    [selectedMutators]
  );

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new MagnetMayhemEngine(mount, (nextHud) => {
      setHud(nextHud);
      if (nextHud.status === GameStatus.GAMEOVER) {
        setSaveSnapshot({ ...saveManager.getData() });
      }
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const syncSave = () => {
    setSaveSnapshot({ ...saveManager.getData() });
    engineRef.current?.applySavedAppearance();
  };

  const toggleMutator = (id: MutatorId) => {
    soundEngine.playUIClick();
    setSelectedMutators((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const launchStandardOrCustomRun = () => {
    engineRef.current?.startRun({
      mode: selectedMode,
      mutators: selectedMutators,
    });
  };

  const launchDailyChallenge = () => {
    engineRef.current?.startRun({
      mode: dailySpec.mode,
      mutators: dailySpec.mutators,
      overrideStartBiome: dailySpec.startBiomeIndex,
      overrideSeed: dailySpec.seedString,
      isDailyChallenge: true,
    });
  };

  const claimableMissions = saveSnapshot.missions.filter(
    (m) => !m.claimed && m.progress >= m.target
  ).length;

  const selectedModeMeta =
    GAME_MODES.find((m) => m.mode === selectedMode) || GAME_MODES[0];

  const dailySameDay = saveSnapshot.dailyChallengeBest?.dateKey === dailySpec.dateKey;
  const dailyBestDist = dailySameDay
    ? saveSnapshot.dailyChallengeBest?.distance ?? 0
    : 0;
  const dailyCleared = dailyBestDist >= dailySpec.targetDistance;
  const mastery = useMemo(() => computeMasterySummary(saveSnapshot), [saveSnapshot]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950">
      {/* Isolated WebGL Viewport */}
      <div ref={canvasMountRef} className="absolute inset-0 z-0" />

      {/* MAIN MENU OVERLAY */}
      {hud.status === GameStatus.MENU && (
        <div className="absolute inset-0 z-10 flex flex-col justify-between p-4 md:p-7 pointer-events-none overflow-y-auto custom-scroll">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl px-4 py-2.5 flex items-center gap-4 pointer-events-auto">
              <div className="flex items-center gap-2 text-amber-300 font-mono-tabular text-sm font-bold">
                <Trophy className="w-4 h-4" />
                <span>Best: {saveSnapshot.bestDistance.toLocaleString()} m</span>
              </div>
              <div className="h-4 w-px bg-slate-800" />
              <div className="text-xs font-semibold hidden sm:block" style={{ color: mastery.currentTier.accentHex }}>
                Lv {mastery.currentTier.level} · {mastery.currentTier.title}
              </div>
              <div className="h-4 w-px bg-slate-800 hidden sm:block" />
              <div className="flex items-center gap-3 font-mono-tabular text-sm font-bold">
                <span className="flex items-center gap-1.5 text-amber-300">
                  <Coins className="w-4 h-4" />
                  {saveSnapshot.coins.toLocaleString()}
                </span>
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <KeyRound className="w-4 h-4" />
                  {saveSnapshot.keys}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUIClick();
                  setModal({ type: 'lab' });
                }}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700 text-sky-300 text-xs md:text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Atom className="w-4 h-4" />
                <span>Physics Lab</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUIClick();
                  setModal({ type: 'codex' });
                }}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700 text-cyan-300 text-xs md:text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                <span>Codex</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUIClick();
                  setModal({ type: 'stats' });
                }}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700 text-amber-300 text-xs md:text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <BarChart3 className="w-4 h-4" />
                <span>Stats</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUIClick();
                  setModal({ type: 'records' });
                }}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700 text-amber-200 text-xs md:text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>Records</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUIClick();
                  setModal({ type: 'manual' });
                }}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700 text-emerald-300 text-xs md:text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                <span>Manual</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUIClick();
                  setModal({ type: 'settings' });
                }}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700 text-slate-200 text-xs md:text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
            </div>
          </div>

          {/* Split Row keeping center 3D Magnet Character Open */}
          <div className="my-auto py-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-5">
            {/* Left: Main Command Card */}
            <div className="max-w-lg w-full pointer-events-auto">
              <div className="bg-slate-950/90 border border-slate-700/80 rounded-2xl p-6 shadow-2xl">
                <div className="flex items-center gap-2 text-xs font-medium text-cyan-300 mb-1.5">
                  <Magnet className="w-4 h-4" />
                  <span>Endless 3D Magnetic Survival</span>
                </div>
                <h1 className="text-3xl md:text-4xl font-display font-black text-white tracking-tight leading-tight text-balance">
                  MAGNET MAYHEM
                </h1>
                <p className="text-sm font-display font-semibold text-amber-400 mt-0.5">
                  INFINITE RUN
                </p>

                {/* Game Mode Selector */}
                <div className="mt-4">
                  <div className="text-[11px] font-semibold text-slate-400 mb-2">
                    Select Run Mode
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {GAME_MODES.map((gm) => {
                      const active = selectedMode === gm.mode;
                      return (
                        <button
                          key={gm.mode}
                          type="button"
                          onClick={() => {
                            soundEngine.playUIClick();
                            setSelectedMode(gm.mode);
                          }}
                          className={`text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 border-sky-400'
                              : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-display font-bold text-white truncate">
                              {gm.name}
                            </span>
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: gm.accentHex }}
                            />
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                            {gm.subtitle}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {selectedModeMeta.description}
                  </p>
                </div>

                {/* Optional Run Mutators */}
                <div className="mt-4 pt-3 border-t border-slate-800/80">
                  <div className="flex items-center justify-between text-[11px] mb-2">
                    <span className="font-semibold text-slate-400">
                      Optional Field Mutators
                    </span>
                    <span className="font-mono-tabular text-amber-300">
                      Score x
                      {(
                        selectedModeMeta.scoreMultiplier * mutatorTotals.scoreBonus
                      ).toFixed(2)}{' '}
                      · Coins x
                      {(
                        selectedModeMeta.coinMultiplier * mutatorTotals.coinBonus
                      ).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {RUN_MUTATORS.map((mut) => {
                      const on = selectedMutators.includes(mut.id);
                      return (
                        <button
                          key={mut.id}
                          type="button"
                          title={mut.description}
                          onClick={() => toggleMutator(mut.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                            on
                              ? 'bg-slate-800 border-amber-400 text-amber-200'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {mut.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary CTA */}
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={launchStandardOrCustomRun}
                    className="flex-1 py-3.5 px-6 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-extrabold text-base flex items-center justify-center gap-2.5 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-5 h-5 fill-slate-950" />
                    <span>Launch Run</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUIClick();
                      setModal({ type: 'shop', tab: 'upgrades' });
                    }}
                    className="px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingBag className="w-4 h-4 text-amber-300" />
                    <span>Workshop</span>
                  </button>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUIClick();
                      setModal({ type: 'shop', tab: 'skins' });
                    }}
                    className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Skins</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUIClick();
                      setModal({ type: 'shop', tab: 'vault' });
                    }}
                    className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-300 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Key Vault</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUIClick();
                      setModal({ type: 'missions', tab: 'missions' });
                    }}
                    className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Target className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      Missions{claimableMissions > 0 ? ` (${claimableMissions})` : ''}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUIClick();
                      setModal({ type: 'missions', tab: 'achievements' });
                    }}
                    className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    <span>Awards</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Daily Seeded Challenge + Live 3D Biome Preview */}
            <div className="max-w-xs w-full pointer-events-auto flex flex-col gap-3">
              <div className="bg-slate-950/90 border border-slate-700/80 rounded-2xl p-5 shadow-xl">
                <div className="flex items-center justify-between gap-2 text-xs text-amber-300 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    <span>Daily Seeded Challenge</span>
                  </span>
                  <span className="font-mono-tabular text-[11px] text-slate-400">
                    +{dailySpec.bonusCoins} Coins
                  </span>
                </div>
                <h2 className="text-sm font-display font-bold text-white mt-1.5">
                  {dailySpec.title}
                </h2>
                <div className="text-xs text-slate-400 mt-1 space-y-0.5">
                  <div>Sector: {dailySpec.biomeName}</div>
                  <div>Target Distance: {dailySpec.targetDistance.toLocaleString()} m</div>
                  <div className="font-mono-tabular text-cyan-300">
                    Today Best: {dailyBestDist.toLocaleString()} m{' '}
                    {dailyCleared ? '· Cleared' : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={launchDailyChallenge}
                  className="mt-3.5 w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-xs cursor-pointer whitespace-nowrap"
                >
                  Play Daily Challenge
                </button>
              </div>

              <div className="bg-slate-950/90 border border-slate-700/80 rounded-2xl p-4 shadow-xl">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Preview 3D Sector</span>
                  </span>
                  <span className="text-cyan-300 font-medium truncate ml-2">
                    {hud.biomeName}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {BIOMES.map((b, idx) => (
                    <button
                      key={b.index}
                      type="button"
                      title={b.name}
                      onClick={() => {
                        soundEngine.playUIClick();
                        engineRef.current?.previewBiomeIndex(idx);
                      }}
                      className={`py-1.5 rounded-lg text-xs font-mono-tabular font-bold border transition-colors cursor-pointer ${
                        hud.biomeIndex === idx
                          ? 'bg-sky-600 border-sky-300 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Controls Guide */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-300 bg-slate-950/88 border border-slate-800 rounded-xl px-5 py-2.5 mx-auto">
            <span>A / D or Arrows: Move</span>
            <span aria-hidden="true">·</span>
            <span>W / Space: Jump</span>
            <span aria-hidden="true">·</span>
            <span>S: Slide</span>
            <span aria-hidden="true">·</span>
            <span className="text-cyan-300 font-semibold">Q / E: Switch Polarity</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-300 font-semibold">F: Energy Burst</span>
          </div>
        </div>
      )}

      {/* GAMEPLAY HUD */}
      {hud.status === GameStatus.PLAYING && (
        <GameplayHUD
          hud={hud}
          sfxEnabled={saveSnapshot.settings.sfxEnabled}
          showTouchControls={saveSnapshot.settings.showTouchControls}
          onSwitchPolarity={() => engineRef.current?.switchPolarity()}
          onEnergyBurst={() => engineRef.current?.triggerEnergyBurst()}
          onMoveLeft={() => engineRef.current?.moveLeft()}
          onMoveRight={() => engineRef.current?.moveRight()}
          onJump={() => engineRef.current?.jump()}
          onSlide={() => engineRef.current?.slide()}
          onPause={() => engineRef.current?.pauseGame()}
          onToggleAudio={() => {
            const next = !saveSnapshot.settings.sfxEnabled;
            saveManager.updateSettings({ sfxEnabled: next, musicEnabled: next });
            syncSave();
          }}
        />
      )}

      {/* PAUSE OVERLAY */}
      {hud.status === GameStatus.PAUSED && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-2xl p-6 text-center shadow-2xl">
            <h2 className="text-2xl font-display font-bold text-white">Game Paused</h2>
            <p className="text-xs text-slate-400 mt-1 font-mono-tabular">
              {hud.distance.toLocaleString()} m · {hud.biomeName}
            </p>
            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => engineRef.current?.resumeGame()}
                className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
              >
                Resume Run
              </button>
              <button
                type="button"
                onClick={launchStandardOrCustomRun}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm cursor-pointer"
              >
                Restart
              </button>
              <button
                type="button"
                onClick={() => setModal({ type: 'settings' })}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm cursor-pointer"
              >
                Settings
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.returnToMenu()}
                className="w-full py-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold text-sm cursor-pointer"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER OVERLAY */}
      {hud.status === GameStatus.GAMEOVER && hud.runStats && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl p-6 md:p-7 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl md:text-3xl font-display font-extrabold text-white">
                  Run Complete
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Reached {hud.biomeName} · {hud.difficultyTier} · Cycle {hud.biomeCycle}
                </p>
              </div>
              {hud.runStats.isNewBestDistance && (
                <span className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 text-xs font-display font-extrabold shrink-0">
                  NEW RECORD
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Distance Survived</div>
                <div className="text-lg font-display font-bold text-white font-mono-tabular">
                  {hud.runStats.distance.toLocaleString()} m
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Final Score</div>
                <div className="text-lg font-display font-bold text-cyan-300 font-mono-tabular">
                  {hud.runStats.score.toLocaleString()}
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Best Distance</div>
                <div className="text-lg font-display font-bold text-amber-300 font-mono-tabular">
                  {saveSnapshot.bestDistance.toLocaleString()} m
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Coins Earned</div>
                <div className="text-base font-display font-bold text-amber-300 font-mono-tabular">
                  +{hud.runStats.coinsEarned.toLocaleString()}
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Enemies Repelled</div>
                <div className="text-base font-display font-bold text-red-300 font-mono-tabular">
                  {hud.runStats.enemiesRepelled}
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Highest Multiplier</div>
                <div className="text-base font-display font-bold text-white font-mono-tabular">
                  x{hud.runStats.highestMultiplier}
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Chain Reactions</div>
                <div className="text-base font-display font-bold text-orange-300 font-mono-tabular">
                  {hud.runStats.chainReactions}
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Switches · Bosses</div>
                <div className="text-base font-display font-bold text-purple-300 font-mono-tabular">
                  {hud.runStats.switchesActivated} · {hud.runStats.bossesDefeated}
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Keys · Objects</div>
                <div className="text-base font-display font-bold text-cyan-300 font-mono-tabular">
                  +{hud.runStats.keysEarned} · {hud.runStats.objectsCollected}
                </div>
              </div>
            </div>

            {hud.runStats.styleRank && (
              <div className="mt-3 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-slate-400">Style Grade: </span>
                  <span className="font-display font-extrabold text-amber-300 text-sm">
                    Rank {hud.runStats.styleRank}
                  </span>
                </div>
                <div className="font-mono-tabular text-cyan-300">
                  Trick Points: +{(hud.runStats.trickPoints ?? 0).toLocaleString()}
                </div>
                <div className="text-slate-300">
                  Signature: <span className="font-semibold text-white">{hud.runStats.bestTrickTitle}</span>
                </div>
              </div>
            )}

            {hud.runStats.newlyUnlockedAchievements.length > 0 && (
              <div className="mt-4 bg-amber-950/70 border border-amber-500/60 rounded-xl p-3 text-xs text-amber-200">
                <span className="font-bold">New Achievements: </span>
                {hud.runStats.newlyUnlockedAchievements.join(', ')}
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => engineRef.current?.startRun()}
                className="flex-1 py-3.5 px-6 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Restart Run</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUIClick();
                  setModal({ type: 'telemetry' });
                }}
                className="py-3.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-300 font-semibold text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <BarChart3 className="w-4 h-4" />
                <span>Telemetry</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUIClick();
                  setModal({ type: 'records' });
                }}
                className="py-3.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-500/40 text-amber-300 font-semibold text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Trophy className="w-4 h-4" />
                <span>Records</span>
              </button>
              <button
                type="button"
                onClick={() => setModal({ type: 'shop', tab: 'upgrades' })}
                className="py-3.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4 text-amber-300" />
                <span>Workshop</span>
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.returnToMenu()}
                className="py-3.5 px-5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODALS */}
      {modal?.type === 'shop' && (
        <ShopModal
          initialTab={modal.tab}
          onClose={() => setModal(null)}
          onDataChanged={syncSave}
        />
      )}
      {modal?.type === 'missions' && (
        <MissionsModal
          initialTab={modal.tab}
          onClose={() => setModal(null)}
          onDataChanged={syncSave}
        />
      )}
      {modal?.type === 'settings' && (
        <SettingsModal
          onClose={() => setModal(null)}
          onSettingsChanged={syncSave}
        />
      )}
      {modal?.type === 'codex' && (
        <CodexModal
          canPreviewBiome={hud.status === GameStatus.MENU}
          onPreviewBiome={(idx) => engineRef.current?.previewBiomeIndex(idx)}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'stats' && <StatsModal onClose={() => setModal(null)} />}
      {modal?.type === 'lab' && <PhysicsLabModal onClose={() => setModal(null)} />}
      {modal?.type === 'manual' && <TrainingModal onClose={() => setModal(null)} />}
      {modal?.type === 'telemetry' && engineRef.current?.getLastRunTelemetry() && (
        <RunTelemetryModal
          telemetry={engineRef.current.getLastRunTelemetry()!}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'records' && <LeaderboardModal onClose={() => setModal(null)} />}
    </div>
  );
}
