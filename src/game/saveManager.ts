import {
  GameMode,
  MissionProgress,
  RunHistoryEntry,
  SaveData,
} from './types';
import {
  createCareerMissions,
  createDailyMissionTemplates,
  createInitialAchievements,
  getUpgradeCost,
  SHOP_EFFECTS,
  SHOP_ENVIRONMENTS,
  SHOP_SKINS,
  SHOP_TRAILS,
  UPGRADE_CATALOG,
} from './progressionData';

export * from './progressionData';

const STORAGE_KEY = 'magnet_mayhem_infinite_run_save_v1';

function getLocalDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createDailyMissions(dateKey: string): MissionProgress[] {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) | 0;
  }
  const pool = createDailyMissionTemplates();
  const shift = Math.abs(hash) % pool.length;
  const selected = [
    pool[shift % pool.length],
    pool[(shift + 2) % pool.length],
    pool[(shift + 5) % pool.length],
  ];
  return selected.map((m) => ({ ...m, progress: 0, claimed: false }));
}

export function createDefaultSaveData(): SaveData {
  const today = getLocalDateKey();
  return {
    coins: 200,
    keys: 2,
    bestDistance: 0,
    bestScore: 0,
    totalRuns: 0,
    totalDistance: 0,
    totalCoinsEarned: 0,
    totalEnemiesRepelled: 0,
    totalObjectsCollected: 0,
    totalChainReactions: 0,
    totalBossesDefeated: 0,
    totalSwitchesActivated: 0,
    highestMultiplier: 1,
    ownedSkins: ['classic'],
    equippedSkin: 'classic',
    ownedEffects: ['pulse_rings'],
    equippedEffect: 'pulse_rings',
    ownedTrails: ['ion_wake'],
    equippedTrail: 'ion_wake',
    ownedEnvironments: ['sector_city'],
    equippedStartEnvironment: 'sector_city',
    upgrades: {
      magneticRange: 0,
      magneticStrength: 0,
      startingHealth: 0,
      coinBonus: 0,
      powerUpDuration: 0,
      energyCapacitor: 0,
    },
    missions: [...createDailyMissions(today), ...createCareerMissions()],
    lastDailyDate: today,
    achievements: createInitialAchievements(),
    runHistory: [],
    settings: {
      sfxEnabled: true,
      musicEnabled: true,
      screenShake: true,
      showTouchControls: false,
      showFieldLines: true,
      seedInput: '',
    },
  };
}

class SaveManager {
  private data: SaveData;

  constructor() {
    this.data = this.load();
  }

  public load(): SaveData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createDefaultSaveData();
        this.saveData(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      const defaults = createDefaultSaveData();

      // Merge career missions & achievements if new ones were added
      const existingMissionMap = new Map(
        (parsed.missions || []).map((m) => [m.id, m])
      );
      const mergedCareer = createCareerMissions().map(
        (def) => existingMissionMap.get(def.id) || def
      );
      const existingDaily = (parsed.missions || []).filter((m) => m.isDaily);

      const existingAchMap = new Map(
        (parsed.achievements || []).map((a) => [a.id, a])
      );
      const mergedAch = createInitialAchievements().map(
        (def) => existingAchMap.get(def.id) || def
      );

      const merged: SaveData = {
        ...defaults,
        ...parsed,
        upgrades: { ...defaults.upgrades, ...(parsed.upgrades || {}) },
        settings: { ...defaults.settings, ...(parsed.settings || {}) },
        ownedSkins: parsed.ownedSkins?.length ? parsed.ownedSkins : defaults.ownedSkins,
        ownedEffects: parsed.ownedEffects?.length ? parsed.ownedEffects : defaults.ownedEffects,
        ownedTrails: parsed.ownedTrails?.length ? parsed.ownedTrails : defaults.ownedTrails,
        ownedEnvironments: parsed.ownedEnvironments?.length
          ? parsed.ownedEnvironments
          : defaults.ownedEnvironments,
        missions:
          existingDaily.length > 0
            ? [...existingDaily, ...mergedCareer]
            : [...createDailyMissions(defaults.lastDailyDate), ...mergedCareer],
        achievements: mergedAch,
        runHistory: Array.isArray(parsed.runHistory) ? parsed.runHistory : [],
      };

      const today = getLocalDateKey();
      if (merged.lastDailyDate !== today) {
        const careerOnly = merged.missions.filter((m) => !m.isDaily);
        merged.missions = [...createDailyMissions(today), ...careerOnly];
        merged.lastDailyDate = today;
      }

      this.data = merged;
      this.save();
      return this.data;
    } catch {
      const fresh = createDefaultSaveData();
      this.data = fresh;
      return fresh;
    }
  }

  public getData(): SaveData {
    return this.data;
  }

  private saveData(d: SaveData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
    } catch {
      // ignore storage quota errors
    }
  }

  public save(): void {
    this.saveData(this.data);
  }

  public buySkin(id: string): boolean {
    const item = SHOP_SKINS.find((s) => s.id === id);
    if (!item) return false;
    if (this.data.ownedSkins.includes(id)) {
      this.data.equippedSkin = id;
      this.save();
      return true;
    }
    if (this.data.coins < item.price) return false;
    this.data.coins -= item.price;
    this.data.ownedSkins.push(id);
    this.data.equippedSkin = id;
    this.save();
    return true;
  }

  public buyEffect(id: string): boolean {
    const item = SHOP_EFFECTS.find((s) => s.id === id);
    if (!item) return false;
    if (this.data.ownedEffects.includes(id)) {
      this.data.equippedEffect = id;
      this.save();
      return true;
    }
    if (this.data.coins < item.price) return false;
    this.data.coins -= item.price;
    this.data.ownedEffects.push(id);
    this.data.equippedEffect = id;
    this.save();
    return true;
  }

  public buyTrail(id: string): boolean {
    const item = SHOP_TRAILS.find((s) => s.id === id);
    if (!item) return false;
    if (this.data.ownedTrails.includes(id)) {
      this.data.equippedTrail = id;
      this.save();
      return true;
    }
    if (this.data.coins < item.price) return false;
    this.data.coins -= item.price;
    this.data.ownedTrails.push(id);
    this.data.equippedTrail = id;
    this.save();
    return true;
  }

  public buyEnvironment(id: string): boolean {
    const item = SHOP_ENVIRONMENTS.find((s) => s.id === id);
    if (!item) return false;
    if (this.data.ownedEnvironments.includes(id)) {
      this.data.equippedStartEnvironment = id;
      this.save();
      return true;
    }
    if (this.data.coins < item.price) return false;
    this.data.coins -= item.price;
    this.data.ownedEnvironments.push(id);
    this.data.equippedStartEnvironment = id;
    this.save();
    return true;
  }

  public buyUpgrade(key: keyof SaveData['upgrades']): boolean {
    const meta = UPGRADE_CATALOG.find((u) => u.key === key);
    if (!meta) return false;
    const current = this.data.upgrades[key];
    if (current >= meta.maxLevel) return false;
    const cost = getUpgradeCost(meta, current);
    if (this.data.coins < cost) return false;
    this.data.coins -= cost;
    this.data.upgrades[key] = current + 1;
    this.save();
    return true;
  }

  public claimMission(id: string): boolean {
    const m = this.data.missions.find((x) => x.id === id);
    if (!m || m.claimed || m.progress < m.target) return false;
    m.claimed = true;
    this.data.coins += m.rewardCoins;
    this.data.keys += m.rewardKeys;
    this.data.totalCoinsEarned += m.rewardCoins;
    this.save();
    return true;
  }

  public convertKeyToCoins(): boolean {
    if (this.data.keys < 1) return false;
    this.data.keys -= 1;
    this.data.coins += 100;
    this.data.totalCoinsEarned += 100;
    this.save();
    return true;
  }

  public recordDailyChallengeResult(
    dateKey: string,
    distance: number,
    score: number,
    targetDistance: number,
    bonusCoins: number
  ): boolean {
    const prev = this.data.dailyChallengeBest;
    const isSameDay = prev?.dateKey === dateKey;
    const wasAlreadyCleared = isSameDay && (prev?.distance ?? 0) >= targetDistance;
    const newlyCleared = !wasAlreadyCleared && distance >= targetDistance;

    if (!isSameDay || distance > (prev?.distance ?? 0)) {
      this.data.dailyChallengeBest = {
        dateKey,
        distance: Math.floor(distance),
        score: Math.floor(score),
      };
    }

    if (newlyCleared) {
      this.data.coins += bonusCoins;
      this.data.totalCoinsEarned += bonusCoins;
    }

    this.save();
    return newlyCleared;
  }

  public recordRunOutcome(params: {
    mode: GameMode;
    biomeReached: string;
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
  }): { isNewBest: boolean; newlyUnlocked: string[] } {
    const dist = Math.floor(params.distance);
    const scr = Math.floor(params.score);
    const isNewBest = dist > this.data.bestDistance;

    this.data.coins += params.coinsEarned;
    this.data.keys += params.keysEarned;
    this.data.bestDistance = Math.max(this.data.bestDistance, dist);
    this.data.bestScore = Math.max(this.data.bestScore, scr);
    this.data.totalRuns += 1;
    this.data.totalDistance += dist;
    this.data.totalCoinsEarned += params.coinsEarned;
    this.data.totalEnemiesRepelled += params.enemiesRepelled;
    this.data.totalObjectsCollected += params.objectsCollected;
    this.data.totalChainReactions += params.chainReactions;
    this.data.totalBossesDefeated += params.bossesDefeated;
    this.data.totalSwitchesActivated += params.switchesActivated;
    this.data.highestMultiplier = Math.max(
      this.data.highestMultiplier,
      params.highestMultiplier
    );

    const historyEntry: RunHistoryEntry = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
      mode: params.mode,
      distance: dist,
      score: scr,
      coinsEarned: params.coinsEarned,
      enemiesRepelled: params.enemiesRepelled,
      chainReactions: params.chainReactions,
      bossesDefeated: params.bossesDefeated,
      highestMultiplier: params.highestMultiplier,
      biomeReached: params.biomeReached,
    };
    this.data.runHistory = [historyEntry, ...this.data.runHistory].slice(0, 20);

    // Update missions
    for (const m of this.data.missions) {
      if (m.claimed) continue;
      if (m.isDaily) {
        if (m.metric === 'coins') m.progress = Math.min(m.target, m.progress + params.coinsEarned);
        if (m.metric === 'repelled') m.progress = Math.min(m.target, m.progress + params.enemiesRepelled);
        if (m.metric === 'distance') m.progress = Math.min(m.target, m.progress + dist);
        if (m.metric === 'chains') m.progress = Math.min(m.target, m.progress + params.chainReactions);
        if (m.metric === 'switches') m.progress = Math.min(m.target, m.progress + params.switchesActivated);
        if (m.metric === 'bosses') m.progress = Math.min(m.target, m.progress + params.bossesDefeated);
        if (m.metric === 'keys') m.progress = Math.min(m.target, m.progress + params.keysEarned);
        if (m.metric === 'runs') m.progress = Math.min(m.target, m.progress + 1);
      } else {
        if (m.metric === 'coins') m.progress = Math.min(m.target, m.progress + params.coinsEarned);
        if (m.metric === 'distance') m.progress = Math.min(m.target, Math.max(m.progress, dist));
        if (m.metric === 'repelled') m.progress = Math.min(m.target, m.progress + params.enemiesRepelled);
        if (m.metric === 'keys') m.progress = Math.min(m.target, m.progress + params.keysEarned);
        if (m.metric === 'chains') m.progress = Math.min(m.target, m.progress + params.chainReactions);
        if (m.metric === 'switches') m.progress = Math.min(m.target, m.progress + params.switchesActivated);
        if (m.metric === 'bosses') m.progress = Math.min(m.target, m.progress + params.bossesDefeated);
        if (m.metric === 'objectsRun') m.progress = Math.min(m.target, Math.max(m.progress, params.objectsCollected));
      }
    }

    // Update achievements
    const newlyUnlocked: string[] = [];
    for (const a of this.data.achievements) {
      if (a.unlocked) continue;
      if (a.metric === 'distance') a.progress = Math.max(a.progress, dist);
      if (a.metric === 'coins') a.progress = this.data.totalCoinsEarned;
      if (a.metric === 'repelled') a.progress = this.data.totalEnemiesRepelled;
      if (a.metric === 'chains') a.progress = this.data.totalChainReactions;
      if (a.metric === 'switches') a.progress = this.data.totalSwitchesActivated;
      if (a.metric === 'multiplier') a.progress = Math.max(a.progress, params.highestMultiplier);
      if (a.metric === 'bosses') a.progress = this.data.totalBossesDefeated;
      if (a.metric === 'runs') a.progress = this.data.totalRuns;
      if (a.progress >= a.target) {
        a.progress = a.target;
        a.unlocked = true;
        this.data.coins += a.rewardCoins;
        this.data.keys += a.rewardKeys;
        newlyUnlocked.push(a.title);
      }
    }

    this.save();
    return { isNewBest, newlyUnlocked };
  }

  public updateSettings(partial: Partial<SaveData['settings']>): void {
    this.data.settings = { ...this.data.settings, ...partial };
    this.save();
  }

  public resetProgress(): void {
    const fresh = createDefaultSaveData();
    this.data = fresh;
    this.save();
  }
}

export const saveManager = new SaveManager();
