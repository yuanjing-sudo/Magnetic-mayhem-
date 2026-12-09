import { BIOMES } from './environment';
import { GameMode } from './types';

export type MutatorId =
  | 'LOW_GRAVITY_DRIFT'
  | 'GOLDEN_MAGNETISM'
  | 'VOLATILE_ARMORY'
  | 'HYPER_TURBINE';

export interface RunMutator {
  id: MutatorId;
  name: string;
  description: string;
  scoreBonus: number;
  coinBonus: number;
  accentHex: string;
}

export interface DailyChallengeSpec {
  dateKey: string;
  title: string;
  seedString: string;
  mode: GameMode;
  startBiomeIndex: number;
  biomeName: string;
  mutators: MutatorId[];
  targetDistance: number;
  bonusCoins: number;
}

export const RUN_MUTATORS: RunMutator[] = [
  {
    id: 'LOW_GRAVITY_DRIFT',
    name: 'Lunar Flux',
    description:
      'Permanent low gravity increases jump airtime and lets repelled objects fly further.',
    scoreBonus: 0.15,
    coinBonus: 0.1,
    accentHex: '#38bdf8',
  },
  {
    id: 'GOLDEN_MAGNETISM',
    name: 'Midas Field',
    description:
      'Doubles coin yield and enlarges coin attraction pull, at the cost of +15% track speed.',
    scoreBonus: 0.2,
    coinBonus: 0.45,
    accentHex: '#facc15',
  },
  {
    id: 'VOLATILE_ARMORY',
    name: 'Hyper Repulsion',
    description:
      'Magnetic forces surge +45% stronger for dramatic pinball chains, faster combo decay.',
    scoreBonus: 0.3,
    coinBonus: 0.2,
    accentHex: '#f97316',
  },
  {
    id: 'HYPER_TURBINE',
    name: 'Overclocked Rails',
    description:
      'Boosts forward propulsion by +22% and accelerates Energy Burst charge regeneration.',
    scoreBonus: 0.25,
    coinBonus: 0.25,
    accentHex: '#a855f7',
  },
];

const DAILY_TITLES = [
  'Polarity Gauntlet',
  'Reactor Core Sprint',
  'Subzero Overdrive',
  'Orbital Singularity',
  'Clockwork Crucible',
  'Cybernetic Drift',
  'Magma Meridian',
];

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyChallengeSpec(): DailyChallengeSpec {
  const dateKey = getTodayDateKey();
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const hash = Math.abs(h);

  const modes = [
    GameMode.STANDARD,
    GameMode.TURBO_OVERDRIVE,
    GameMode.MAGNETIC_CHAOS_MODE,
  ];
  const mode = modes[hash % modes.length];
  const startBiomeIndex = (hash >> 3) % BIOMES.length;
  const biome = BIOMES[startBiomeIndex];
  const title = DAILY_TITLES[(hash >> 6) % DAILY_TITLES.length];

  const m1 = RUN_MUTATORS[(hash >> 2) % RUN_MUTATORS.length].id;
  const m2 = RUN_MUTATORS[((hash >> 2) + 2) % RUN_MUTATORS.length].id;

  return {
    dateKey,
    title: `${title} (${dateKey})`,
    seedString: `DAILY_${dateKey}`,
    mode,
    startBiomeIndex,
    biomeName: biome.name,
    mutators: m1 === m2 ? [m1] : [m1, m2],
    targetDistance: 1000 + ((hash >> 5) % 4) * 400,
    bonusCoins: 350,
  };
}

export function calculateMutatorMultipliers(active: MutatorId[]): {
  scoreBonus: number;
  coinBonus: number;
  lowGravity: boolean;
  speedScale: number;
  forceScale: number;
  energyChargeScale: number;
} {
  let scoreBonus = 1.0;
  let coinBonus = 1.0;
  let lowGravity = false;
  let speedScale = 1.0;
  let forceScale = 1.0;
  let energyChargeScale = 1.0;

  for (const id of active) {
    const meta = RUN_MUTATORS.find((m) => m.id === id);
    if (!meta) continue;
    scoreBonus += meta.scoreBonus;
    coinBonus += meta.coinBonus;
    if (id === 'LOW_GRAVITY_DRIFT') {
      lowGravity = true;
    } else if (id === 'GOLDEN_MAGNETISM') {
      speedScale *= 1.15;
    } else if (id === 'VOLATILE_ARMORY') {
      forceScale *= 1.45;
    } else if (id === 'HYPER_TURBINE') {
      speedScale *= 1.22;
      energyChargeScale *= 1.35;
    }
  }

  return {
    scoreBonus,
    coinBonus,
    lowGravity,
    speedScale,
    forceScale,
    energyChargeScale,
  };
}
