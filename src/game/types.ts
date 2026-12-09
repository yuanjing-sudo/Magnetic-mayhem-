export enum Polarity {
  ATTRACT = 'ATTRACT',
  REPEL = 'REPEL',
}

export enum GameStatus {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAMEOVER = 'GAMEOVER',
}

export enum GameMode {
  STANDARD = 'STANDARD',
  TURBO_OVERDRIVE = 'TURBO_OVERDRIVE',
  MAGNETIC_CHAOS_MODE = 'MAGNETIC_CHAOS_MODE',
  HARDCORE_ONE_HP = 'HARDCORE_ONE_HP',
}

export enum PowerUpType {
  SUPERCHARGE = 'SUPERCHARGE',
  SHIELD = 'SHIELD',
  COIN_MAGNET = 'COIN_MAGNET',
  DOUBLE_REWARDS = 'DOUBLE_REWARDS',
  SLOW_MOTION = 'SLOW_MOTION',
  ENERGY_BURST = 'ENERGY_BURST',
  INVINCIBILITY = 'INVINCIBILITY',
  LUCKY_MAGNET = 'LUCKY_MAGNET',
}

export enum SpecialEventType {
  NONE = 'NONE',
  METAL_STORM = 'METAL_STORM',
  ROBOT_INVASION = 'ROBOT_INVASION',
  GOLD_RUSH = 'GOLD_RUSH',
  MAGNETIC_CHAOS = 'MAGNETIC_CHAOS',
  GIANT_BOSS = 'GIANT_BOSS',
  GRAVITY_FAILURE = 'GRAVITY_FAILURE',
  TREASURE_CORRIDOR = 'TREASURE_CORRIDOR',
}

export enum CollectibleType {
  COIN = 'COIN',
  GOLDEN_COIN = 'GOLDEN_COIN',
  KEY = 'KEY',
  ENERGY_ORB = 'ENERGY_ORB',
  MYSTERY_CAPSULE = 'MYSTERY_CAPSULE',
  METAL_CRYSTAL = 'METAL_CRYSTAL',
}

export enum ObstacleType {
  // Metallic
  METAL_BARREL = 'METAL_BARREL',
  METAL_PLATE = 'METAL_PLATE',
  ROTATING_GATE = 'ROTATING_GATE',
  MOVING_METAL_WALL = 'MOVING_METAL_WALL',
  SUSPENDED_CONTAINER = 'SUSPENDED_CONTAINER',
  MAGNETIC_MINE = 'MAGNETIC_MINE',
  ROBOT_ARM = 'ROBOT_ARM',
  METAL_SPIKES = 'METAL_SPIKES',
  MAGNETIC_SWITCH = 'MAGNETIC_SWITCH',
  // Non-metallic
  STONE_BARRIER = 'STONE_BARRIER',
  WOODEN_CRATE = 'WOODEN_CRATE',
  ENERGY_WALL = 'ENERGY_WALL',
  LAVA_PIT = 'LAVA_PIT',
  ICE_PATCH = 'ICE_PATCH',
  COLLAPSING_BRIDGE = 'COLLAPSING_BRIDGE',
  LASER_BEAM = 'LASER_BEAM',
}

export enum EnemyType {
  MINI_BOT = 'MINI_BOT',
  HEAVY_ROBOT = 'HEAVY_ROBOT',
  FLYING_DRONE = 'FLYING_DRONE',
  MAGNETIC_HUNTER = 'MAGNETIC_HUNTER',
  ROLLING_BALL = 'ROLLING_BALL',
  SWARM_BOT = 'SWARM_BOT',
  ELITE_MECH = 'ELITE_MECH',
}

export enum BossType {
  MAGNO_TITAN = 'MAGNO_TITAN',
  POLARITY_DEVOURER = 'POLARITY_DEVOURER',
  IRON_COLOSSUS = 'IRON_COLOSSUS',
}

export interface UpgradeLevels {
  magneticRange: number;
  magneticStrength: number;
  startingHealth: number;
  coinBonus: number;
  powerUpDuration: number;
  energyCapacitor: number;
}

export interface MissionProgress {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardKeys: number;
  claimed: boolean;
  isDaily: boolean;
  metric:
    | 'coins'
    | 'distance'
    | 'repelled'
    | 'keys'
    | 'chains'
    | 'bosses'
    | 'objectsRun'
    | 'switches'
    | 'runs';
}

export interface AchievementProgress {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardKeys: number;
  unlocked: boolean;
  metric:
    | 'distance'
    | 'coins'
    | 'repelled'
    | 'chains'
    | 'bosses'
    | 'multiplier'
    | 'purchases'
    | 'switches'
    | 'runs';
}

export interface RunHistoryEntry {
  id: string;
  timestamp: number;
  mode: GameMode;
  distance: number;
  score: number;
  coinsEarned: number;
  enemiesRepelled: number;
  chainReactions: number;
  bossesDefeated: number;
  highestMultiplier: number;
  biomeReached: string;
}

export interface GameSettings {
  sfxEnabled: boolean;
  musicEnabled: boolean;
  screenShake: boolean;
  showTouchControls: boolean;
  showFieldLines: boolean;
  seedInput: string;
}

export interface SaveData {
  coins: number;
  keys: number;
  bestDistance: number;
  bestScore: number;
  totalRuns: number;
  totalDistance: number;
  totalCoinsEarned: number;
  totalEnemiesRepelled: number;
  totalObjectsCollected: number;
  totalChainReactions: number;
  totalBossesDefeated: number;
  totalSwitchesActivated: number;
  highestMultiplier: number;
  ownedSkins: string[];
  equippedSkin: string;
  ownedEffects: string[];
  equippedEffect: string;
  ownedTrails: string[];
  equippedTrail: string;
  ownedEnvironments: string[];
  equippedStartEnvironment: string;
  upgrades: UpgradeLevels;
  missions: MissionProgress[];
  lastDailyDate: string;
  achievements: AchievementProgress[];
  runHistory: RunHistoryEntry[];
  dailyChallengeBest?: { dateKey: string; distance: number; score: number };
  settings: GameSettings;
}

export interface ActivePowerUpHUD {
  type: PowerUpType;
  label: string;
  remaining: number;
  duration: number;
  color: string;
}

export interface RunStats {
  mode: GameMode;
  distance: number;
  score: number;
  coinsEarned: number;
  keysEarned: number;
  enemiesRepelled: number;
  objectsCollected: number;
  chainReactions: number;
  switchesActivated: number;
  bossesDefeated: number;
  highestMultiplier: number;
  isNewBestDistance: boolean;
  newlyUnlockedAchievements: string[];
  styleRank?: string;
  trickPoints?: number;
  bestTrickTitle?: string;
}

export interface HUDTrickCallout {
  uid: number;
  title: string;
  bonusScore: number;
  tone: 'attract' | 'repel' | 'gold';
}

export interface HUDState {
  status: GameStatus;
  mode: GameMode;
  distance: number;
  score: number;
  coins: number;
  keys: number;
  health: number;
  maxHealth: number;
  hasShield: boolean;
  polarity: Polarity;
  multiplier: number;
  comboCount: number;
  comboProgress: number;
  energyCharge: number;
  speed: number;
  difficultyTier: string;
  biomeIndex: number;
  biomeName: string;
  biomeCycle: number;
  activeEvent: SpecialEventType;
  eventTimer: number;
  eventLabel: string;
  activePowerUps: ActivePowerUpHUD[];
  bossActive: boolean;
  bossName: string;
  bossWaveLabel: string;
  bossHealth: number;
  bossMaxHealth: number;
  bossArmorPlates: number;
  bossStage: number;
  calloutText: string;
  calloutId: number;
  calloutTone: 'attract' | 'repel' | 'gold' | 'danger';
  polarityFlashTime: number;
  activeFieldLinks: number;
  activeMutators: string[];
  biomeAnomalyName: string;
  tacticalHint: { title: string; message: string; polarityHint?: Polarity } | null;
  styleRank: string;
  trickFeed: HUDTrickCallout[];
  paceDeltaMeters: number | null;
  runStats: RunStats | null;
}
