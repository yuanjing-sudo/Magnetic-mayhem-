import { Polarity } from './types';

export interface BiomeAnomalyDefinition {
  biomeIndex: number;
  name: string;
  description: string;
  accentHex: string;
  forceMultiplier: number;
  speedMultiplier: number;
  coinBonusMultiplier: number;
  lateralDrift: number;
  recommendedPolarity: Polarity | 'DYNAMIC';
}

export const BIOME_ANOMALIES: BiomeAnomalyDefinition[] = [
  {
    biomeIndex: 0,
    name: 'Grid Flux Boost',
    description: 'Metro maglev rails amplify forward propulsion and attract efficiency.',
    accentHex: '#06b6d4',
    forceMultiplier: 1.08,
    speedMultiplier: 1.02,
    coinBonusMultiplier: 1.05,
    lateralDrift: 0,
    recommendedPolarity: Polarity.ATTRACT,
  },
  {
    biomeIndex: 1,
    name: 'Heavy Assembly Surge',
    description: 'Industrial gantries increase metallic mass density across the deck.',
    accentHex: '#f59e0b',
    forceMultiplier: 1.12,
    speedMultiplier: 1.0,
    coinBonusMultiplier: 1.1,
    lateralDrift: 0,
    recommendedPolarity: Polarity.REPEL,
  },
  {
    biomeIndex: 2,
    name: 'Crystal Resonance',
    description: 'Quartz echoes widen effective magnetic pull radius and crystal yields.',
    accentHex: '#a855f7',
    forceMultiplier: 1.22,
    speedMultiplier: 0.98,
    coinBonusMultiplier: 1.2,
    lateralDrift: 0,
    recommendedPolarity: Polarity.ATTRACT,
  },
  {
    biomeIndex: 3,
    name: 'Orbital Micro-Shear',
    description: 'Derelict hull vents create subtle lateral drift while boosting Energy recharge.',
    accentHex: '#38bdf8',
    forceMultiplier: 1.18,
    speedMultiplier: 1.04,
    coinBonusMultiplier: 1.15,
    lateralDrift: 0.35,
    recommendedPolarity: 'DYNAMIC',
  },
  {
    biomeIndex: 4,
    name: 'Thermal Updraft',
    description: 'Superheated forge tunnels accelerate pace and empower kinetic repels.',
    accentHex: '#f97316',
    forceMultiplier: 1.25,
    speedMultiplier: 1.08,
    coinBonusMultiplier: 1.2,
    lateralDrift: 0,
    recommendedPolarity: Polarity.REPEL,
  },
  {
    biomeIndex: 5,
    name: 'Cryo Superconductivity',
    description: 'Sub-zero rails boost coil output by +30% with crisp high-speed glide.',
    accentHex: '#67e8f9',
    forceMultiplier: 1.3,
    speedMultiplier: 1.06,
    coinBonusMultiplier: 1.25,
    lateralDrift: -0.25,
    recommendedPolarity: 'DYNAMIC',
  },
  {
    biomeIndex: 6,
    name: 'Overclocked Expressway',
    description: 'Hyper-speed cybernetic induction lanes push velocity and score gain.',
    accentHex: '#ec4899',
    forceMultiplier: 1.2,
    speedMultiplier: 1.12,
    coinBonusMultiplier: 1.3,
    lateralDrift: 0,
    recommendedPolarity: Polarity.REPEL,
  },
  {
    biomeIndex: 7,
    name: 'Bio-Electric Canopy',
    description: 'Alien metallic flora supercharges coin values and switch relays.',
    accentHex: '#10b981',
    forceMultiplier: 1.28,
    speedMultiplier: 1.05,
    coinBonusMultiplier: 1.35,
    lateralDrift: 0.2,
    recommendedPolarity: Polarity.ATTRACT,
  },
  {
    biomeIndex: 8,
    name: 'Stratospheric Crosswind',
    description: 'High-altitude winds push lightly across outer rails; stay agile.',
    accentHex: '#60a5fa',
    forceMultiplier: 1.32,
    speedMultiplier: 1.1,
    coinBonusMultiplier: 1.35,
    lateralDrift: 0.45,
    recommendedPolarity: 'DYNAMIC',
  },
  {
    biomeIndex: 9,
    name: 'Clockwork Harmonic',
    description: 'Ancient brass dynamos maximize flux strength and treasure output.',
    accentHex: '#eab308',
    forceMultiplier: 1.4,
    speedMultiplier: 1.14,
    coinBonusMultiplier: 1.5,
    lateralDrift: 0,
    recommendedPolarity: 'DYNAMIC',
  },
];

export function getBiomeAnomaly(
  biomeIndex: number,
  cycleNumber: number
): BiomeAnomalyDefinition {
  const base = BIOME_ANOMALIES[biomeIndex % BIOME_ANOMALIES.length];
  if (cycleNumber <= 0) return base;

  const cycleScale = Math.min(0.45, cycleNumber * 0.12);
  return {
    ...base,
    name: `${base.name} +${cycleNumber}`,
    forceMultiplier: base.forceMultiplier + cycleScale,
    speedMultiplier: base.speedMultiplier + Math.min(0.25, cycleNumber * 0.06),
    coinBonusMultiplier: base.coinBonusMultiplier + cycleNumber * 0.15,
  };
}
