import { ALL_TRICK_IDS, TrickId, TrickRunSummary } from './magneticCombos';
import { GameMode } from './types';

export interface PaceSplitTarget {
  distanceMeters: number;
  label: string;
  bestElapsedSec: number | null;
  bestScoreAtSplit: number | null;
}

export interface ModeBestRecord {
  mode: GameMode;
  bestDistance: number;
  bestScore: number;
  bestStyleRank: TrickRunSummary['styleRank'];
  runsPlayed: number;
  lastUpdated: string;
}

export interface BiomeRecordEntry {
  biomeIndex: number;
  biomeName: string;
  visits: number;
  highestDistanceInBiome: number;
  bossesClearedHere: number;
}

export interface HallOfFameRecords {
  version: number;
  paceSplits: PaceSplitTarget[];
  modeRecords: Record<GameMode, ModeBestRecord>;
  biomeRecords: BiomeRecordEntry[];
  lifetimeTricks: Record<TrickId, number>;
  highestStylePoints: number;
  highestStyleRank: TrickRunSummary['styleRank'];
}

const STORAGE_KEY = 'magnet_mayhem_records_v1';

const DEFAULT_SPLIT_DISTANCES: Array<{ distanceMeters: number; label: string }> = [
  { distanceMeters: 500, label: '500m Ignition' },
  { distanceMeters: 1000, label: '1,000m Titan Gate' },
  { distanceMeters: 2000, label: '2,000m Surge Sector' },
  { distanceMeters: 3500, label: '3,500m Hyper Drift' },
  { distanceMeters: 5000, label: '5,000m Apex Run' },
  { distanceMeters: 10000, label: '10,000m Infinite Cycle' },
];

const BIOME_NAMES_ORDERED = [
  'Neon Magnetic City',
  'Industrial Robot Factory',
  'Crystal Caves',
  'Abandoned Space Station',
  'Volcanic Metal Mines',
  'Frozen Magnetic Wasteland',
  'Futuristic Cyberpunk Highway',
  'Alien Metallic Jungle',
  'Floating Sky Platforms',
  'Ancient Mechanical Temple',
];

const RANK_ORDER: Record<TrickRunSummary['styleRank'], number> = {
  C: 0,
  B: 1,
  A: 2,
  S: 3,
  SS: 4,
  SSS: 5,
};

function createDefaultRecords(): HallOfFameRecords {
  const modeRecord = (mode: GameMode): ModeBestRecord => ({
    mode,
    bestDistance: 0,
    bestScore: 0,
    bestStyleRank: 'C',
    runsPlayed: 0,
    lastUpdated: '',
  });

  const lifetimeTricks = {} as Record<TrickId, number>;
  for (const id of ALL_TRICK_IDS) {
    lifetimeTricks[id] = 0;
  }

  return {
    version: 1,
    paceSplits: DEFAULT_SPLIT_DISTANCES.map((s) => ({
      distanceMeters: s.distanceMeters,
      label: s.label,
      bestElapsedSec: null,
      bestScoreAtSplit: null,
    })),
    modeRecords: {
      [GameMode.STANDARD]: modeRecord(GameMode.STANDARD),
      [GameMode.TURBO_OVERDRIVE]: modeRecord(GameMode.TURBO_OVERDRIVE),
      [GameMode.MAGNETIC_CHAOS_MODE]: modeRecord(GameMode.MAGNETIC_CHAOS_MODE),
      [GameMode.HARDCORE_ONE_HP]: modeRecord(GameMode.HARDCORE_ONE_HP),
    },
    biomeRecords: BIOME_NAMES_ORDERED.map((name, idx) => ({
      biomeIndex: idx,
      biomeName: name,
      visits: 0,
      highestDistanceInBiome: 0,
      bossesClearedHere: 0,
    })),
    lifetimeTricks,
    highestStylePoints: 0,
    highestStyleRank: 'C',
  };
}

class PersonalRecordsStore {
  private data: HallOfFameRecords;
  private runReachedSplits = new Set<number>();
  private runElapsedSec = 0;
  private visitedBiomesThisRun = new Set<number>();

  constructor() {
    this.data = this.load();
  }

  private load(): HallOfFameRecords {
    const def = createDefaultRecords();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw) as Partial<HallOfFameRecords>;
      return {
        ...def,
        ...parsed,
        paceSplits: parsed.paceSplits?.length ? parsed.paceSplits : def.paceSplits,
        modeRecords: { ...def.modeRecords, ...(parsed.modeRecords ?? {}) },
        biomeRecords: parsed.biomeRecords?.length
          ? parsed.biomeRecords
          : def.biomeRecords,
        lifetimeTricks: { ...def.lifetimeTricks, ...(parsed.lifetimeTricks ?? {}) },
      };
    } catch {
      return def;
    }
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }

  public getRecords(): HallOfFameRecords {
    return this.data;
  }

  public startRunTracking(): void {
    this.runReachedSplits.clear();
    this.runElapsedSec = 0;
    this.visitedBiomesThisRun.clear();
  }

  public updateRunProgress(
    dt: number,
    distance: number,
    score: number,
    biomeIndex: number
  ): { splitCrossedLabel: string | null; isNewSplitRecord: boolean } {
    this.runElapsedSec += dt;

    if (!this.visitedBiomesThisRun.has(biomeIndex)) {
      this.visitedBiomesThisRun.add(biomeIndex);
      const bRec = this.data.biomeRecords[biomeIndex];
      if (bRec) {
        bRec.visits += 1;
      }
    }
    const currentBiomeRec = this.data.biomeRecords[biomeIndex];
    if (currentBiomeRec && distance > currentBiomeRec.highestDistanceInBiome) {
      currentBiomeRec.highestDistanceInBiome = Math.floor(distance);
    }

    for (const split of this.data.paceSplits) {
      if (
        distance >= split.distanceMeters &&
        !this.runReachedSplits.has(split.distanceMeters)
      ) {
        this.runReachedSplits.add(split.distanceMeters);
        const prev = split.bestElapsedSec;
        const isRecord = prev === null || this.runElapsedSec < prev;
        if (isRecord) {
          split.bestElapsedSec = Number(this.runElapsedSec.toFixed(2));
        }
        if (
          split.bestScoreAtSplit === null ||
          score > split.bestScoreAtSplit
        ) {
          split.bestScoreAtSplit = Math.floor(score);
        }
        this.save();
        return { splitCrossedLabel: split.label, isNewSplitRecord: isRecord };
      }
    }
    return { splitCrossedLabel: null, isNewSplitRecord: false };
  }

  public recordBossClearedInBiome(biomeIndex: number): void {
    const entry = this.data.biomeRecords[biomeIndex];
    if (entry) {
      entry.bossesClearedHere += 1;
      this.save();
    }
  }

  public finalizeRun(
    mode: GameMode,
    distance: number,
    score: number,
    trickSummary: TrickRunSummary
  ): void {
    const modeRec = this.data.modeRecords[mode];
    if (modeRec) {
      modeRec.runsPlayed += 1;
      if (distance > modeRec.bestDistance) {
        modeRec.bestDistance = Math.floor(distance);
      }
      if (score > modeRec.bestScore) {
        modeRec.bestScore = Math.floor(score);
      }
      if (RANK_ORDER[trickSummary.styleRank] > RANK_ORDER[modeRec.bestStyleRank]) {
        modeRec.bestStyleRank = trickSummary.styleRank;
      }
      modeRec.lastUpdated = new Date().toISOString().slice(0, 10);
    }

    for (const id of ALL_TRICK_IDS) {
      this.data.lifetimeTricks[id] =
        (this.data.lifetimeTricks[id] ?? 0) + (trickSummary.countsByTrick[id] ?? 0);
    }

    if (trickSummary.totalTrickPoints > this.data.highestStylePoints) {
      this.data.highestStylePoints = trickSummary.totalTrickPoints;
    }
    if (RANK_ORDER[trickSummary.styleRank] > RANK_ORDER[this.data.highestStyleRank]) {
      this.data.highestStyleRank = trickSummary.styleRank;
    }

    this.save();
  }

  public getPaceDelta(mode: GameMode, currentDistance: number): {
    targetBest: number;
    deltaMeters: number;
  } {
    const modeRec = this.data.modeRecords[mode];
    const targetBest = modeRec?.bestDistance ?? 0;
    return {
      targetBest,
      deltaMeters: Math.floor(currentDistance) - targetBest,
    };
  }
}

export const personalRecords = new PersonalRecordsStore();
