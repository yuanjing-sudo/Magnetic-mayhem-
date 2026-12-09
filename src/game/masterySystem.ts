import { SaveData } from './types';
import {
  SHOP_EFFECTS,
  SHOP_ENVIRONMENTS,
  SHOP_SKINS,
  SHOP_TRAILS,
  UPGRADE_CATALOG,
} from './progressionData';

export interface MasteryTier {
  level: number;
  title: string;
  minPoints: number;
  accentHex: string;
  perksLabel: string;
}

export interface MasterySummary {
  points: number;
  currentTier: MasteryTier;
  nextTier: MasteryTier | null;
  progressToNext: number;
  armoryCompletionPct: number;
  upgradeCompletionPct: number;
  achievementCompletionPct: number;
  breakdown: {
    label: string;
    value: number;
  }[];
}

export const MASTERY_TIERS: MasteryTier[] = [
  {
    level: 1,
    title: 'Flux Initiate',
    minPoints: 0,
    accentHex: '#94a3b8',
    perksLabel: 'Learning core Attract & Repel polarity control.',
  },
  {
    level: 2,
    title: 'Dipole Runner',
    minPoints: 600,
    accentHex: '#38bdf8',
    perksLabel: 'Consistent survival past early industrial & crystal sectors.',
  },
  {
    level: 3,
    title: 'Polarity Tactician',
    minPoints: 1800,
    accentHex: '#22d3ee',
    perksLabel: 'Active chain reactions, track switches, and boss deflections.',
  },
  {
    level: 4,
    title: 'Kinetic Vanguard',
    minPoints: 4200,
    accentHex: '#10b981',
    perksLabel: 'Multi-biome mastery and elite mechanical survival.',
  },
  {
    level: 5,
    title: 'Magno-Commander',
    minPoints: 8500,
    accentHex: '#f59e0b',
    perksLabel: 'Veteran of endless cycles and Colossus boss hunts.',
  },
  {
    level: 6,
    title: 'Singularity Architect',
    minPoints: 16000,
    accentHex: '#a855f7',
    perksLabel: 'Near-total command over workshop upgrades and cosmic cycles.',
  },
  {
    level: 7,
    title: 'Infinite Sovereign',
    minPoints: 30000,
    accentHex: '#facc15',
    perksLabel: 'Apex magnetic survival master across infinite dimensions.',
  },
];

export function computeMasterySummary(data: SaveData): MasterySummary {
  const distancePts = Math.floor(data.totalDistance * 0.18 + data.bestDistance * 0.65);
  const repelPts = data.totalEnemiesRepelled * 14;
  const chainPts = data.totalChainReactions * 45;
  const switchPts = data.totalSwitchesActivated * 35;
  const bossPts = data.totalBossesDefeated * 260;
  const achPts = data.achievements.filter((a) => a.unlocked).length * 220;

  const totalUpgradeLevels = UPGRADE_CATALOG.reduce(
    (sum, u) => sum + data.upgrades[u.key],
    0
  );
  const maxUpgradeLevels = UPGRADE_CATALOG.reduce((sum, u) => sum + u.maxLevel, 0);
  const upgradePts = totalUpgradeLevels * 85;

  const ownedCosmetics =
    data.ownedSkins.length +
    data.ownedEffects.length +
    data.ownedTrails.length +
    data.ownedEnvironments.length;
  const totalCosmetics =
    SHOP_SKINS.length +
    SHOP_EFFECTS.length +
    SHOP_TRAILS.length +
    SHOP_ENVIRONMENTS.length;
  const armoryPts = ownedCosmetics * 60;

  const points =
    distancePts +
    repelPts +
    chainPts +
    switchPts +
    bossPts +
    achPts +
    upgradePts +
    armoryPts;

  let currentIdx = 0;
  for (let i = 0; i < MASTERY_TIERS.length; i++) {
    if (points >= MASTERY_TIERS[i].minPoints) currentIdx = i;
  }

  const currentTier = MASTERY_TIERS[currentIdx];
  const nextTier =
    currentIdx + 1 < MASTERY_TIERS.length ? MASTERY_TIERS[currentIdx + 1] : null;

  const progressToNext = nextTier
    ? Math.min(
        1,
        Math.max(
          0,
          (points - currentTier.minPoints) /
            Math.max(1, nextTier.minPoints - currentTier.minPoints)
        )
      )
    : 1;

  return {
    points,
    currentTier,
    nextTier,
    progressToNext,
    armoryCompletionPct: Math.round((ownedCosmetics / Math.max(1, totalCosmetics)) * 100),
    upgradeCompletionPct: Math.round(
      (totalUpgradeLevels / Math.max(1, maxUpgradeLevels)) * 100
    ),
    achievementCompletionPct: Math.round(
      (data.achievements.filter((a) => a.unlocked).length /
        Math.max(1, data.achievements.length)) *
        100
    ),
    breakdown: [
      { label: 'Distance & Records', value: distancePts },
      { label: 'Repel & Chains', value: repelPts + chainPts },
      { label: 'Switches & Bosses', value: switchPts + bossPts },
      { label: 'Workshop & Awards', value: upgradePts + armoryPts + achPts },
    ],
  };
}
