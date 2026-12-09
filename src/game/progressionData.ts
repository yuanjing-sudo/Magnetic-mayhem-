import {
  AchievementProgress,
  BossType,
  CollectibleType,
  EnemyType,
  GameMode,
  MissionProgress,
  ObstacleType,
  PowerUpType,
  SaveData,
} from './types';

export interface ShopSkinItem {
  id: string;
  name: string;
  description: string;
  price: number;
  northColor: number;
  southColor: number;
  yokeColor: number;
  accentColor: number;
  metalness: number;
  roughness: number;
  rarity: 'Standard' | 'Rare' | 'Epic' | 'Legendary';
}

export interface ShopEffectItem {
  id: string;
  name: string;
  description: string;
  price: number;
  style: 'rings' | 'arcs' | 'vortex' | 'grid' | 'helix' | 'nova' | 'prism' | 'eclipse';
  previewHex: string;
}

export interface ShopTrailItem {
  id: string;
  name: string;
  description: string;
  price: number;
  colorHex: string;
  secondaryHex: string;
}

export interface ShopEnvironmentItem {
  id: string;
  name: string;
  description: string;
  price: number;
  startBiomeIndex: number;
  accentHex: string;
}

export interface UpgradeMeta {
  key: keyof SaveData['upgrades'];
  name: string;
  description: string;
  maxLevel: number;
  baseCost: number;
  costMultiplier: number;
  effectPerLevel: string;
}

export interface GameModeMeta {
  mode: GameMode;
  name: string;
  subtitle: string;
  description: string;
  scoreMultiplier: number;
  coinMultiplier: number;
  speedScale: number;
  accentHex: string;
}

export interface CodexEntry {
  id: string;
  category: 'biomes' | 'enemies' | 'obstacles' | 'powerups';
  title: string;
  subtitle: string;
  description: string;
  tacticalTip: string;
  isMetallic?: boolean;
  massRating?: string;
  susceptibilityRating?: string;
  dangerLevel?: string;
}

export const GAME_MODES: GameModeMeta[] = [
  {
    mode: GameMode.STANDARD,
    name: 'Infinite Run',
    subtitle: 'Classic Survival',
    description:
      'Balanced endless progression through all 10 transitioning biomes with bosses and dynamic events.',
    scoreMultiplier: 1.0,
    coinMultiplier: 1.0,
    speedScale: 1.0,
    accentHex: '#38bdf8',
  },
  {
    mode: GameMode.TURBO_OVERDRIVE,
    name: 'Turbo Overdrive',
    subtitle: '1.35x Speed · +40% Rewards',
    description:
      'Accelerated propulsion right from the launch pad. Faster reactions yield +40% score and coin payouts.',
    scoreMultiplier: 1.4,
    coinMultiplier: 1.4,
    speedScale: 1.35,
    accentHex: '#f59e0b',
  },
  {
    mode: GameMode.MAGNETIC_CHAOS_MODE,
    name: 'Polarity Storm',
    subtitle: '2x Flux Force · +50% Score',
    description:
      'Permanent magnetic super-surge amplifies attraction and repulsion across the track. High risk, high chain potential.',
    scoreMultiplier: 1.5,
    coinMultiplier: 1.25,
    speedScale: 1.12,
    accentHex: '#a855f7',
  },
  {
    mode: GameMode.HARDCORE_ONE_HP,
    name: 'Hardcore Dipole',
    subtitle: '1 HP · 2x Rewards',
    description:
      'Zero margin for error: a single unshielded collision ends the run, but every coin and point is doubled.',
    scoreMultiplier: 2.0,
    coinMultiplier: 2.0,
    speedScale: 1.15,
    accentHex: '#ef4444',
  },
];

export const SHOP_SKINS: ShopSkinItem[] = [
  {
    id: 'classic',
    name: 'Classic Dipole',
    description: 'Iconic crimson North & cobalt South horseshoe chassis.',
    price: 0,
    northColor: 0xef4444,
    southColor: 0x2563eb,
    yokeColor: 0xe2e8f0,
    accentColor: 0x38bdf8,
    metalness: 0.72,
    roughness: 0.24,
    rarity: 'Standard',
  },
  {
    id: 'obsidian_gold',
    name: 'Obsidian Sovereign',
    description: 'Matte carbon alloy poles trimmed in 24K brushed gold.',
    price: 250,
    northColor: 0xf59e0b,
    southColor: 0x1e293b,
    yokeColor: 0xd97706,
    accentColor: 0xfde047,
    metalness: 0.9,
    roughness: 0.18,
    rarity: 'Rare',
  },
  {
    id: 'cyber_volt',
    name: 'Cyber Volt',
    description: 'High-voltage neon cyan and magenta polarized armor.',
    price: 450,
    northColor: 0xf43f5e,
    southColor: 0x06b6d4,
    yokeColor: 0x0f172a,
    accentColor: 0x22d3ee,
    metalness: 0.8,
    roughness: 0.2,
    rarity: 'Rare',
  },
  {
    id: 'emerald_quantum',
    name: 'Quantum Emerald',
    description: 'Superconducting emerald lattice with silver coils.',
    price: 700,
    northColor: 0x10b981,
    southColor: 0x0ea5e9,
    yokeColor: 0xcbd5e1,
    accentColor: 0x34d399,
    metalness: 0.85,
    roughness: 0.22,
    rarity: 'Epic',
  },
  {
    id: 'plasma_crimson',
    name: 'Plasma Core',
    description: 'Overheated tungsten core with molten orange tips.',
    price: 1000,
    northColor: 0xf97316,
    southColor: 0x7c3aed,
    yokeColor: 0x334155,
    accentColor: 0xfb923c,
    metalness: 0.88,
    roughness: 0.2,
    rarity: 'Epic',
  },
  {
    id: 'arctic_cryo',
    name: 'Arctic Superconductor',
    description: 'Sub-zero liquid-nitrogen cooled pale sapphire magnet.',
    price: 1200,
    northColor: 0x7dd3fc,
    southColor: 0x1d4ed8,
    yokeColor: 0xf1f5f9,
    accentColor: 0xbae6fd,
    metalness: 0.78,
    roughness: 0.15,
    rarity: 'Epic',
  },
  {
    id: 'chrome_titan',
    name: 'Chrome Titan',
    description: 'Mirror-polished titanium plating for elite runners.',
    price: 1500,
    northColor: 0xf8fafc,
    southColor: 0x64748b,
    yokeColor: 0x94a3b8,
    accentColor: 0xffffff,
    metalness: 0.96,
    roughness: 0.1,
    rarity: 'Legendary',
  },
  {
    id: 'solar_forge',
    name: 'Helios Forge',
    description: 'Solar-flare bronze and incandescent amber alloy.',
    price: 1850,
    northColor: 0xfbbf24,
    southColor: 0xb91c1c,
    yokeColor: 0x78350f,
    accentColor: 0xfef08a,
    metalness: 0.92,
    roughness: 0.16,
    rarity: 'Legendary',
  },
  {
    id: 'void_singularity',
    name: 'Void Singularity',
    description: 'Dark-matter plated hull with ultraviolet horizon cores.',
    price: 2200,
    northColor: 0xc084fc,
    southColor: 0x090d16,
    yokeColor: 0x312e81,
    accentColor: 0xe879f9,
    metalness: 0.9,
    roughness: 0.14,
    rarity: 'Legendary',
  },
  {
    id: 'ancient_clockwork',
    name: 'Clockwork Relic',
    description: 'Ornate brass and verdigris copper from the Mechanical Temple.',
    price: 2600,
    northColor: 0xd97706,
    southColor: 0x0d9488,
    yokeColor: 0x92400e,
    accentColor: 0xfde047,
    metalness: 0.88,
    roughness: 0.25,
    rarity: 'Legendary',
  },
];

export const SHOP_EFFECTS: ShopEffectItem[] = [
  {
    id: 'pulse_rings',
    name: 'Harmonic Rings',
    description: 'Clean concentric magnetic flux rings.',
    price: 0,
    style: 'rings',
    previewHex: '#38bdf8',
  },
  {
    id: 'plasma_arcs',
    name: 'Arc Discharge',
    description: 'Crackling high-energy field coils around the chassis.',
    price: 300,
    style: 'arcs',
    previewHex: '#22d3ee',
  },
  {
    id: 'flux_vortex',
    name: 'Flux Vortex',
    description: 'Spinning helical magnetic field spirals.',
    price: 600,
    style: 'vortex',
    previewHex: '#818cf8',
  },
  {
    id: 'starlight_grid',
    name: 'Quantum Lattice',
    description: 'Geometric poly-field resonance cage.',
    price: 950,
    style: 'grid',
    previewHex: '#f43f5e',
  },
  {
    id: 'dual_helix',
    name: 'Dipole Helix',
    description: 'Counter-rotating orbital induction rings.',
    price: 1200,
    style: 'helix',
    previewHex: '#34d399',
  },
  {
    id: 'solar_nova',
    name: 'Solar Nova Crown',
    description: 'Radiant equatorial flare corona.',
    price: 1550,
    style: 'nova',
    previewHex: '#fbbf24',
  },
  {
    id: 'prism_halo',
    name: 'Prism Resonator',
    description: 'Sharp tilted crystal interference planes.',
    price: 1900,
    style: 'prism',
    previewHex: '#c084fc',
  },
  {
    id: 'eclipse_horizon',
    name: 'Eclipse Horizon',
    description: 'High-contrast gravimetric halo pulse.',
    price: 2400,
    style: 'eclipse',
    previewHex: '#f8fafc',
  },
];

export const SHOP_TRAILS: ShopTrailItem[] = [
  {
    id: 'ion_wake',
    name: 'Ion Wake',
    description: 'Crisp blue-white magnetic slipstream particles.',
    price: 0,
    colorHex: '#38bdf8',
    secondaryHex: '#ef4444',
  },
  {
    id: 'solar_flare',
    name: 'Solar Flare',
    description: 'Blazing amber and gold plasma embers.',
    price: 220,
    colorHex: '#f59e0b',
    secondaryHex: '#ef4444',
  },
  {
    id: 'frost_drift',
    name: 'Cryo Flux',
    description: 'Supercooled crystalline ice particles.',
    price: 420,
    colorHex: '#67e8f9',
    secondaryHex: '#e0f2fe',
  },
  {
    id: 'void_sparks',
    name: 'Void Singularity',
    description: 'Deep violet gravimetric distortion trail.',
    price: 680,
    colorHex: '#a855f7',
    secondaryHex: '#ec4899',
  },
  {
    id: 'emerald_spores',
    name: 'Bio-Techno Spores',
    description: 'Luminous alien jungle emerald energy embers.',
    price: 880,
    colorHex: '#10b981',
    secondaryHex: '#a3e635',
  },
  {
    id: 'golden_stream',
    name: 'Midas Stream',
    description: 'Shining metallic gold dust wake.',
    price: 1100,
    colorHex: '#facc15',
    secondaryHex: '#fef08a',
  },
  {
    id: 'crimson_comet',
    name: 'Crimson Comet',
    description: 'High-velocity scarlet and white plasma wake.',
    price: 1450,
    colorHex: '#ef4444',
    secondaryHex: '#fca5a5',
  },
  {
    id: 'quantum_spectrum',
    name: 'Quantum Spectrum',
    description: 'Alternating cyan and gold tachyon shards.',
    price: 1950,
    colorHex: '#22d3ee',
    secondaryHex: '#facc15',
  },
];

export const SHOP_ENVIRONMENTS: ShopEnvironmentItem[] = [
  {
    id: 'sector_city',
    name: '01. Neon Magnetic City',
    description: 'Start runs in the glowing downtown magnetic grid.',
    price: 0,
    startBiomeIndex: 0,
    accentHex: '#06b6d4',
  },
  {
    id: 'sector_factory',
    name: '02. Industrial Robot Factory',
    description: 'Begin inside heavy gantry cranes and smelting gantries.',
    price: 250,
    startBiomeIndex: 1,
    accentHex: '#f59e0b',
  },
  {
    id: 'sector_caves',
    name: '03. Crystal Caves',
    description: 'Begin directly inside luminous subterranean crystal caverns.',
    price: 350,
    startBiomeIndex: 2,
    accentHex: '#a855f7',
  },
  {
    id: 'sector_space',
    name: '04. Abandoned Space Station',
    description: 'Launch directly into the orbital station sector.',
    price: 550,
    startBiomeIndex: 3,
    accentHex: '#38bdf8',
  },
  {
    id: 'sector_volcanic',
    name: '05. Volcanic Metal Mines',
    description: 'Drop straight into molten forge tunnels for instant intensity.',
    price: 750,
    startBiomeIndex: 4,
    accentHex: '#f97316',
  },
  {
    id: 'sector_frozen',
    name: '06. Frozen Magnetic Wasteland',
    description: 'Start across supercooled arctic magnetic glaciers.',
    price: 850,
    startBiomeIndex: 5,
    accentHex: '#67e8f9',
  },
  {
    id: 'sector_cyber',
    name: '07. Futuristic Cyberpunk Highway',
    description: 'Begin beneath holographic neon skyway arches.',
    price: 950,
    startBiomeIndex: 6,
    accentHex: '#ec4899',
  },
  {
    id: 'sector_jungle',
    name: '08. Alien Metallic Jungle',
    description: 'Start amidst towering chrome-barked bioluminescent flora.',
    price: 1100,
    startBiomeIndex: 7,
    accentHex: '#10b981',
  },
  {
    id: 'sector_sky',
    name: '09. Floating Sky Platforms',
    description: 'Start high above the clouds on suspended alloy rails.',
    price: 1250,
    startBiomeIndex: 8,
    accentHex: '#60a5fa',
  },
  {
    id: 'sector_temple',
    name: '10. Ancient Mechanical Temple',
    description: 'Launch inside rotating brass clockwork sanctuaries.',
    price: 1450,
    startBiomeIndex: 9,
    accentHex: '#eab308',
  },
];

export const UPGRADE_CATALOG: UpgradeMeta[] = [
  {
    key: 'magneticRange',
    name: 'Magnetic Field Radius',
    description: 'Expands attraction & repulsion reach across more lanes and distance.',
    maxLevel: 6,
    baseCost: 120,
    costMultiplier: 1.65,
    effectPerLevel: '+2.5m reach per level',
  },
  {
    key: 'magneticStrength',
    name: 'Core Flux Power',
    description: 'Increases pull acceleration and repulsion knockback impulse.',
    maxLevel: 6,
    baseCost: 140,
    costMultiplier: 1.7,
    effectPerLevel: '+22% force per level',
  },
  {
    key: 'startingHealth',
    name: 'Reinforced Hull',
    description: 'Adds +1 maximum armor heart per upgrade level.',
    maxLevel: 4,
    baseCost: 260,
    costMultiplier: 1.95,
    effectPerLevel: '+1 Max Health per level',
  },
  {
    key: 'coinBonus',
    name: 'Alloy Refiner',
    description: 'Increases coin value & magnetic collection precision.',
    maxLevel: 6,
    baseCost: 150,
    costMultiplier: 1.65,
    effectPerLevel: '+20% coin value per level',
  },
  {
    key: 'powerUpDuration',
    name: 'Capacitor Banks',
    description: 'Extends active duration of all collected power-ups.',
    maxLevel: 6,
    baseCost: 130,
    costMultiplier: 1.6,
    effectPerLevel: '+1.8s duration per level',
  },
  {
    key: 'energyCapacitor',
    name: 'Pulse Dynamo',
    description: 'Accelerates passive & repulsion Energy Burst recharge rate.',
    maxLevel: 5,
    baseCost: 160,
    costMultiplier: 1.7,
    effectPerLevel: '+25% burst charge speed',
  },
];

export function getUpgradeCost(meta: UpgradeMeta, currentLevel: number): number {
  return Math.round(meta.baseCost * Math.pow(meta.costMultiplier, currentLevel));
}

export function createDailyMissionTemplates(): Omit<
  MissionProgress,
  'progress' | 'claimed'
>[] {
  return [
    {
      id: 'daily_coins_120',
      title: 'Daily Coin Haul',
      description: 'Collect 120 coins across runs today.',
      target: 120,
      rewardCoins: 150,
      rewardKeys: 1,
      isDaily: true,
      metric: 'coins',
    },
    {
      id: 'daily_repel_15',
      title: 'Polarity Defense',
      description: 'Repel 15 metallic enemies today.',
      target: 15,
      rewardCoins: 180,
      rewardKeys: 1,
      isDaily: true,
      metric: 'repelled',
    },
    {
      id: 'daily_distance_1200',
      title: 'Daily Endurance',
      description: 'Travel 1,200 metres in total today.',
      target: 1200,
      rewardCoins: 200,
      rewardKeys: 2,
      isDaily: true,
      metric: 'distance',
    },
    {
      id: 'daily_chains_4',
      title: 'Kinetic Billiards',
      description: 'Trigger 4 magnetic chain reactions today.',
      target: 4,
      rewardCoins: 220,
      rewardKeys: 2,
      isDaily: true,
      metric: 'chains',
    },
    {
      id: 'daily_switches_3',
      title: 'Circuit Breaker',
      description: 'Activate 3 magnetic switches with Repel Mode today.',
      target: 3,
      rewardCoins: 190,
      rewardKeys: 2,
      isDaily: true,
      metric: 'switches',
    },
    {
      id: 'daily_runs_3',
      title: 'Field Testing',
      description: 'Complete 3 runs today.',
      target: 3,
      rewardCoins: 140,
      rewardKeys: 1,
      isDaily: true,
      metric: 'runs',
    },
    {
      id: 'daily_boss_1',
      title: 'Daily Titan Hunt',
      description: 'Defeat 1 Giant Boss today.',
      target: 1,
      rewardCoins: 320,
      rewardKeys: 3,
      isDaily: true,
      metric: 'bosses',
    },
    {
      id: 'daily_keys_4',
      title: 'Magnetic Locksmith',
      description: 'Collect 4 magnetic keys today.',
      target: 4,
      rewardCoins: 240,
      rewardKeys: 2,
      isDaily: true,
      metric: 'keys',
    },
  ];
}

export function createCareerMissions(): MissionProgress[] {
  return [
    {
      id: 'mission_coins_100',
      title: 'Magnet Collector',
      description: 'Collect 100 coins total.',
      target: 100,
      progress: 0,
      rewardCoins: 120,
      rewardKeys: 1,
      claimed: false,
      isDaily: false,
      metric: 'coins',
    },
    {
      id: 'mission_coins_1000',
      title: 'Alloy Magnate',
      description: 'Collect 1,000 coins total.',
      target: 1000,
      progress: 0,
      rewardCoins: 420,
      rewardKeys: 3,
      claimed: false,
      isDaily: false,
      metric: 'coins',
    },
    {
      id: 'mission_dist_1000',
      title: 'Kilometre Runner',
      description: 'Survive 1,000 metres in a single run.',
      target: 1000,
      progress: 0,
      rewardCoins: 250,
      rewardKeys: 2,
      claimed: false,
      isDaily: false,
      metric: 'distance',
    },
    {
      id: 'mission_dist_3000',
      title: 'Sector Voyager',
      description: 'Survive 3,000 metres in a single run.',
      target: 3000,
      progress: 0,
      rewardCoins: 600,
      rewardKeys: 4,
      claimed: false,
      isDaily: false,
      metric: 'distance',
    },
    {
      id: 'mission_repel_20',
      title: 'Force Push',
      description: 'Repel 20 enemies.',
      target: 20,
      progress: 0,
      rewardCoins: 200,
      rewardKeys: 1,
      claimed: false,
      isDaily: false,
      metric: 'repelled',
    },
    {
      id: 'mission_repel_150',
      title: 'Shockwave Sovereign',
      description: 'Repel 150 enemies.',
      target: 150,
      progress: 0,
      rewardCoins: 550,
      rewardKeys: 4,
      claimed: false,
      isDaily: false,
      metric: 'repelled',
    },
    {
      id: 'mission_keys_10',
      title: 'Keymaster',
      description: 'Collect 10 magnetic keys.',
      target: 10,
      progress: 0,
      rewardCoins: 300,
      rewardKeys: 3,
      claimed: false,
      isDaily: false,
      metric: 'keys',
    },
    {
      id: 'mission_chains_5',
      title: 'Chain Reaction',
      description: 'Complete 5 magnetic chain reactions.',
      target: 5,
      progress: 0,
      rewardCoins: 260,
      rewardKeys: 2,
      claimed: false,
      isDaily: false,
      metric: 'chains',
    },
    {
      id: 'mission_switches_10',
      title: 'Polarity Engineer',
      description: 'Activate 10 magnetic track switches.',
      target: 10,
      progress: 0,
      rewardCoins: 340,
      rewardKeys: 3,
      claimed: false,
      isDaily: false,
      metric: 'switches',
    },
    {
      id: 'mission_boss_1',
      title: 'Titan Slayer',
      description: 'Survive and defeat a Giant Boss encounter.',
      target: 1,
      progress: 0,
      rewardCoins: 450,
      rewardKeys: 4,
      claimed: false,
      isDaily: false,
      metric: 'bosses',
    },
    {
      id: 'mission_boss_5',
      title: 'Colossus Hunter',
      description: 'Defeat 5 Giant Bosses.',
      target: 5,
      progress: 0,
      rewardCoins: 1100,
      rewardKeys: 8,
      claimed: false,
      isDaily: false,
      metric: 'bosses',
    },
    {
      id: 'mission_objects_50',
      title: 'Magnetic Vacuum',
      description: 'Collect 50 objects in a single run.',
      target: 50,
      progress: 0,
      rewardCoins: 220,
      rewardKeys: 2,
      claimed: false,
      isDaily: false,
      metric: 'objectsRun',
    },
  ];
}

export function createInitialAchievements(): AchievementProgress[] {
  return [
    {
      id: 'ach_500m',
      title: 'First Sector',
      description: 'Reach 500 metres in a single run.',
      target: 500,
      progress: 0,
      rewardCoins: 100,
      rewardKeys: 1,
      unlocked: false,
      metric: 'distance',
    },
    {
      id: 'ach_2000m',
      title: 'Endless Horizon',
      description: 'Reach 2,000 metres in a single run.',
      target: 2000,
      progress: 0,
      rewardCoins: 350,
      rewardKeys: 3,
      unlocked: false,
      metric: 'distance',
    },
    {
      id: 'ach_5000m',
      title: 'Magnetic Legend',
      description: 'Reach 5,000 metres in a single run.',
      target: 5000,
      progress: 0,
      rewardCoins: 800,
      rewardKeys: 5,
      unlocked: false,
      metric: 'distance',
    },
    {
      id: 'ach_10000m',
      title: 'Infinite Overdrive',
      description: 'Reach 10,000 metres in a single run.',
      target: 10000,
      progress: 0,
      rewardCoins: 1500,
      rewardKeys: 10,
      unlocked: false,
      metric: 'distance',
    },
    {
      id: 'ach_15000m',
      title: 'Beyond the Grid',
      description: 'Reach 15,000 metres in a single run.',
      target: 15000,
      progress: 0,
      rewardCoins: 2400,
      rewardKeys: 15,
      unlocked: false,
      metric: 'distance',
    },
    {
      id: 'ach_repel_50',
      title: 'Repulsion Specialist',
      description: 'Repel 50 metallic enemies across all runs.',
      target: 50,
      progress: 0,
      rewardCoins: 300,
      rewardKeys: 2,
      unlocked: false,
      metric: 'repelled',
    },
    {
      id: 'ach_repel_250',
      title: 'Anti-Gravity Titan',
      description: 'Repel 250 metallic enemies across all runs.',
      target: 250,
      progress: 0,
      rewardCoins: 900,
      rewardKeys: 6,
      unlocked: false,
      metric: 'repelled',
    },
    {
      id: 'ach_chain_10',
      title: 'Domino Effect',
      description: 'Trigger 10 magnetic chain reactions.',
      target: 10,
      progress: 0,
      rewardCoins: 350,
      rewardKeys: 2,
      unlocked: false,
      metric: 'chains',
    },
    {
      id: 'ach_chain_50',
      title: 'Kinetic Maestro',
      description: 'Trigger 50 magnetic chain reactions.',
      target: 50,
      progress: 0,
      rewardCoins: 1000,
      rewardKeys: 7,
      unlocked: false,
      metric: 'chains',
    },
    {
      id: 'ach_switches_15',
      title: 'Grid Hacker',
      description: 'Activate 15 magnetic switches.',
      target: 15,
      progress: 0,
      rewardCoins: 450,
      rewardKeys: 3,
      unlocked: false,
      metric: 'switches',
    },
    {
      id: 'ach_mult_10',
      title: 'Magnet Master',
      description: 'Reach the maximum x10 score multiplier.',
      target: 10,
      progress: 0,
      rewardCoins: 400,
      rewardKeys: 3,
      unlocked: false,
      metric: 'multiplier',
    },
    {
      id: 'ach_boss_3',
      title: 'Bot Crusher',
      description: 'Defeat 3 Giant Bosses.',
      target: 3,
      progress: 0,
      rewardCoins: 700,
      rewardKeys: 5,
      unlocked: false,
      metric: 'bosses',
    },
    {
      id: 'ach_boss_10',
      title: 'Supreme Overlord',
      description: 'Defeat 10 Giant Bosses.',
      target: 10,
      progress: 0,
      rewardCoins: 1800,
      rewardKeys: 12,
      unlocked: false,
      metric: 'bosses',
    },
    {
      id: 'ach_runs_10',
      title: 'Dedicated Runner',
      description: 'Complete 10 endless runs.',
      target: 10,
      progress: 0,
      rewardCoins: 280,
      rewardKeys: 2,
      unlocked: false,
      metric: 'runs',
    },
    {
      id: 'ach_coins_2500',
      title: 'Treasury Vault',
      description: 'Accumulate 2,500 lifetime coins.',
      target: 2500,
      progress: 0,
      rewardCoins: 650,
      rewardKeys: 5,
      unlocked: false,
      metric: 'coins',
    },
  ];
}

export const CODEX_ENTRIES: CodexEntry[] = [
  // Biomes
  {
    id: 'codex_biome_0',
    category: 'biomes',
    title: '01. Neon Magnetic City',
    subtitle: '0m - 500m Sector',
    description:
      'High-voltage megacity transit rails flanked by illuminated skyscrapers, sky-bridges, and maglev induction towers.',
    tacticalTip:
      'Use Attract Mode on straightaways to vacuum coin trails while watching for rolling barrels.',
  },
  {
    id: 'codex_biome_1',
    category: 'biomes',
    title: '02. Industrial Robot Factory',
    subtitle: '500m - 1,000m Sector',
    description:
      'Heavy automated assembly corridor with overhead gantry cranes, piston presses, and high-mass industrial machinery.',
    tacticalTip:
      'Heavy Robots and Suspended Containers appear frequently. Slide under containers or repel barrels into bots.',
  },
  {
    id: 'codex_biome_2',
    category: 'biomes',
    title: '03. Crystal Caves',
    subtitle: '1,000m - 1,500m Sector',
    description:
      'Subterranean resonant caverns lined with luminous quartz spires and floating mineral deposits.',
    tacticalTip:
      'Rare Metal Crystals spawn more often in tight corridors; attract carefully without pulling mines.',
  },
  {
    id: 'codex_biome_3',
    category: 'biomes',
    title: '04. Abandoned Space Station',
    subtitle: '1,500m - 2,000m Sector',
    description:
      'Derelict orbital deck surrounded by solar arrays, radar dishes, and flickering emergency beacons.',
    tacticalTip:
      'Watch for Gravity Failure events in orbit — jumps float higher and debris arcs further when repelled.',
  },
  {
    id: 'codex_biome_4',
    category: 'biomes',
    title: '05. Volcanic Metal Mines',
    subtitle: '2,000m - 2,500m Sector',
    description:
      'Molten subterranean foundry with basalt spires, magma pools, and superheated ore conveyors.',
    tacticalTip:
      'Lava pits are non-metallic and cannot be repelled — always jump cleanly over glowing magma trenches.',
  },
  {
    id: 'codex_biome_5',
    category: 'biomes',
    title: '06. Frozen Magnetic Wasteland',
    subtitle: '2,500m - 3,000m Sector',
    description:
      'Cryogenic polar expanse featuring jagged glaciers, frozen radar pylons, and slick permafrost patches.',
    tacticalTip:
      'Ice patches are non-metallic and jolt you laterally into adjacent lanes. Stay centered when approaching frost.',
  },
  {
    id: 'codex_biome_6',
    category: 'biomes',
    title: '07. Futuristic Cyberpunk Highway',
    subtitle: '3,000m - 3,500m Sector',
    description:
      'Elevated hyper-speed neon expressway underneath holographic traffic chevrons and corporate towers.',
    tacticalTip:
      'High forward speed increases reaction demand. Keep Repel ready for Magnetic Hunters.',
  },
  {
    id: 'codex_biome_7',
    category: 'biomes',
    title: '08. Alien Metallic Jungle',
    subtitle: '3,500m - 4,000m Sector',
    description:
      'Bioluminescent exoplanet canopy where metallic flora conducts natural planetary magnetic currents.',
    tacticalTip:
      'Use Magnetic Switches on the side rails to neutralize Energy Walls and reveal crystal stashes.',
  },
  {
    id: 'codex_biome_8',
    category: 'biomes',
    title: '09. Floating Sky Platforms',
    subtitle: '4,000m - 4,500m Sector',
    description:
      'Stratospheric alloy catwalks suspended by spinning anti-gravity thruster rings above the clouds.',
    tacticalTip:
      'Flying Drones swoop across lanes here; a quick Repel blast clears the airspace ahead.',
  },
  {
    id: 'codex_biome_9',
    category: 'biomes',
    title: '10. Ancient Mechanical Temple',
    subtitle: '4,500m - 5,000m+ Cycle',
    description:
      'Clockwork sanctuary of rotating brass gears and gold obelisks. Beyond 5,000m, all biomes cycle endlessly with mutated harmonics!',
    tacticalTip:
      'Difficulty scales infinitely past 12,000m. Upgrade Core Flux Power and Field Radius to survive high-speed cycles.',
  },

  // Enemies & Bosses
  {
    id: `codex_enemy_${EnemyType.MINI_BOT}`,
    category: 'enemies',
    title: 'Mini Bot',
    subtitle: 'Light Track Chaser',
    description: 'Compact wheeled scout bot that weaves slightly toward your lane.',
    tacticalTip: 'Low mass makes it fly backwards dramatically on Repel — great for triggering chain reactions.',
    isMetallic: true,
    massRating: 'Low (1.1)',
    susceptibilityRating: 'High (1.65)',
    dangerLevel: 'Moderate',
  },
  {
    id: `codex_enemy_${EnemyType.SWARM_BOT}`,
    category: 'enemies',
    title: 'Swarm Bots',
    subtitle: 'Synchronized Squad',
    description: 'Trios of agile micro-bots advancing in a wall formation across lanes.',
    tacticalTip: 'A single Repel switch blast scatters the entire squad and builds rapid combo multipliers.',
    isMetallic: true,
    massRating: 'Very Low (0.9)',
    susceptibilityRating: 'Very High (1.8)',
    dangerLevel: 'Moderate',
  },
  {
    id: `codex_enemy_${EnemyType.HEAVY_ROBOT}`,
    category: 'enemies',
    title: 'Heavy Robot',
    subtitle: 'Armored Juggernaut',
    description: 'Massive tracked industrial mech with thick iron armor plates.',
    tacticalTip: 'High mass resists weak magnetic pulses. Upgrade Flux Power, switch lanes, or slam barrels into it.',
    isMetallic: true,
    massRating: 'Very Heavy (6.5)',
    susceptibilityRating: 'Low (0.7)',
    dangerLevel: 'High',
  },
  {
    id: `codex_enemy_${EnemyType.FLYING_DRONE}`,
    category: 'enemies',
    title: 'Flying Drone',
    subtitle: 'Aerial Interceptor',
    description: 'Twin-rotor surveillance drone weaving horizontally above track height.',
    tacticalTip: 'Slide underneath low sweeps or deflect it sideways using Repel Mode.',
    isMetallic: true,
    massRating: 'Light (1.4)',
    susceptibilityRating: 'High (1.5)',
    dangerLevel: 'High',
  },
  {
    id: `codex_enemy_${EnemyType.MAGNETIC_HUNTER}`,
    category: 'enemies',
    title: 'Magnetic Hunter',
    subtitle: 'Active Pursuer',
    description: 'Sleek plasma-ringed predator that actively tracks your lateral lane changes.',
    tacticalTip: 'Never stay in Attract Mode when a Hunter locks on — it accelerates sharply toward you!',
    isMetallic: true,
    massRating: 'Medium (1.8)',
    susceptibilityRating: 'High (1.4)',
    dangerLevel: 'Severe',
  },
  {
    id: `codex_enemy_${EnemyType.ROLLING_BALL}`,
    category: 'enemies',
    title: 'Rolling Metal Ball',
    subtitle: 'Kinetic Ordnance',
    description: 'Spiked steel demolition sphere rolled down the lane or fired by Giant Bosses.',
    tacticalTip: 'Repel Mode reverses its momentum and launches it back into enemies or the Boss!',
    isMetallic: true,
    massRating: 'Medium-Heavy (2.6)',
    susceptibilityRating: 'Medium (1.25)',
    dangerLevel: 'High',
  },
  {
    id: `codex_enemy_${EnemyType.ELITE_MECH}`,
    category: 'enemies',
    title: 'Elite Mech',
    subtitle: 'High-Distance Vanguard',
    description: 'Twin-bladed violet vanguard mech appearing past 1,200m with reinforced chassis.',
    tacticalTip: 'Takes multiple hits or a supercharged Energy Burst to shatter.',
    isMetallic: true,
    massRating: 'Heavy (4.0)',
    susceptibilityRating: 'Medium (0.95)',
    dangerLevel: 'Extreme',
  },
  {
    id: `codex_boss_${BossType.MAGNO_TITAN}`,
    category: 'enemies',
    title: 'Boss: Magno-Titan MK.I',
    subtitle: 'Artillery Mech Boss',
    description: 'Giant twin-cannon war mech that paces ahead on the track and fires rolling metal spheres.',
    tacticalTip: 'Switch to Repel Mode to deflect its metallic projectiles straight back into its chest core!',
    isMetallic: true,
    massRating: 'Colossal',
    susceptibilityRating: 'Projectiles Vulnerable',
    dangerLevel: 'Boss',
  },
  {
    id: `codex_boss_${BossType.POLARITY_DEVOURER}`,
    category: 'enemies',
    title: 'Boss: Polarity Devourer',
    subtitle: 'Gravity Anomaly Boss',
    description: 'Unstable purple vortex mech that spawns escort Mini Bots alongside rapid ordnance.',
    tacticalTip: 'Repel both its missiles and escort bots back into the Devourer for rapid chain damage.',
    isMetallic: true,
    massRating: 'Colossal',
    susceptibilityRating: 'Projectiles Vulnerable',
    dangerLevel: 'Boss',
  },
  {
    id: `codex_boss_${BossType.IRON_COLOSSUS}`,
    category: 'enemies',
    title: 'Boss: Iron Colossus',
    subtitle: 'Armored Fortress Boss',
    description: 'Heavy chrome titan protected by detachable magnetic armor plating.',
    tacticalTip: 'Strip its armor plates with repelled metallic debris or Energy Burst [F], then strike its exposed core.',
    isMetallic: true,
    massRating: 'Colossal',
    susceptibilityRating: 'Multi-Stage Armor',
    dangerLevel: 'Boss',
  },

  // Obstacles
  {
    id: `codex_obs_${ObstacleType.METAL_BARREL}`,
    category: 'obstacles',
    title: 'Rolling Metal Barrel',
    subtitle: 'Metallic Obstacle',
    description: 'Hazard-striped steel drum rolling along the lane.',
    tacticalTip: 'Repel it forward into enemies to trigger Massive Chain Reaction bonuses.',
    isMetallic: true,
    massRating: '2.0',
    susceptibilityRating: '1.2',
  },
  {
    id: `codex_obs_${ObstacleType.MAGNETIC_MINE}`,
    category: 'obstacles',
    title: 'Magnetic Mine',
    subtitle: 'High-Susceptibility Hazard',
    description: 'Spiked proximity mine engineered to lock onto active Attract fields.',
    tacticalTip: 'Extremely sensitive to Attract Mode! Switch to Repel immediately when spotted.',
    isMetallic: true,
    massRating: '1.4',
    susceptibilityRating: '1.6 (Very High)',
  },
  {
    id: `codex_obs_${ObstacleType.SUSPENDED_CONTAINER}`,
    category: 'obstacles',
    title: 'Suspended Metal Container',
    subtitle: 'Overhead Metallic Barrier',
    description: 'Heavy cargo crate hanging above the track at head height.',
    tacticalTip: 'Slide underneath [S / Down] or push it aside with strong Repel pulses.',
    isMetallic: true,
    massRating: '4.5',
    susceptibilityRating: '0.9',
  },
  {
    id: `codex_obs_${ObstacleType.MAGNETIC_SWITCH}`,
    category: 'obstacles',
    title: 'Magnetic Track Switch',
    subtitle: 'Interactive Pylon',
    description: 'Cyan-amber induction relay mounted on track lanes.',
    tacticalTip: 'Pulse Repel Mode near a switch to activate it, neutralizing nearby Energy Walls and spawning bonus coins!',
    isMetallic: true,
    massRating: 'Static Relay',
    susceptibilityRating: 'Triggered by Repel',
  },
  {
    id: `codex_obs_${ObstacleType.STONE_BARRIER}`,
    category: 'obstacles',
    title: 'Stone & Wooden Barriers',
    subtitle: 'Non-Metallic Obstacles',
    description: 'Solid granite blocks and reinforced timber crates immune to magnetic polarity.',
    tacticalTip: 'Magnetism will not move these. Steer around or jump cleanly over them.',
    isMetallic: false,
    massRating: 'Static',
    susceptibilityRating: '0.0 (Immune)',
  },
  {
    id: `codex_obs_${ObstacleType.LAVA_PIT}`,
    category: 'obstacles',
    title: 'Lava & Ice Hazards',
    subtitle: 'Environmental Floor Hazards',
    description: 'Molten magma trenches and slick cryogenic ice sheets embedded in the deck.',
    tacticalTip: 'Completely non-metallic. Jump over Lava Pits and stay centered across Ice Patches.',
    isMetallic: false,
    massRating: 'Static',
    susceptibilityRating: '0.0 (Immune)',
  },

  // Power-Ups & Collectibles
  {
    id: `codex_pu_${PowerUpType.SUPERCHARGE}`,
    category: 'powerups',
    title: 'Magnetic Supercharge',
    subtitle: 'Power-Up',
    description: 'Expands magnetic field radius by +60% and boosts pull/push force by +55%.',
    tacticalTip: 'Ideal for clearing whole swarms and harvesting distant lane coins.',
  },
  {
    id: `codex_pu_${PowerUpType.COIN_MAGNET}`,
    category: 'powerups',
    title: 'Coin Magnet',
    subtitle: 'Power-Up',
    description: 'Automatically pulls nearby coins, keys, and crystals even while you stay in Repel Mode!',
    tacticalTip: 'Lets you stay safely in Repel Mode to deflect enemies while still collecting every coin.',
  },
  {
    id: `codex_pu_${PowerUpType.SHIELD}`,
    category: 'powerups',
    title: 'Flux Shield & Invincibility',
    subtitle: 'Defensive Power-Ups',
    description: 'Shield absorbs one full collision; Invincibility smashes straight through obstacles and bots.',
    tacticalTip: 'Use Invincibility aggressively to plow through enemies for extra score.',
  },
  {
    id: `codex_pu_${PowerUpType.SLOW_MOTION}`,
    category: 'powerups',
    title: 'Time Dilation & Double Rewards',
    subtitle: 'Utility Power-Ups',
    description: 'Time Dilation slows track speed by 35%; Double Rewards multiplies all coins & keys by 2x.',
    tacticalTip: 'Combine with high combo multipliers for massive point surges.',
  },
  {
    id: `codex_col_${CollectibleType.KEY}`,
    category: 'powerups',
    title: 'Magnetic Keys & Crystals',
    subtitle: 'Rare Collectibles',
    description: 'High-value cyan keys, pink Metal Crystals (+15 coins), green Energy Orbs, and Mystery Capsules (+HP & coins).',
    tacticalTip: 'Upgrade Lucky Magnet and Field Radius to pull rare items from outer lanes.',
  },
];
