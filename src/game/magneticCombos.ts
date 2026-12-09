import { Polarity } from './types';

export type TrickId =
  | 'AIR_DEFLECT'
  | 'FLUX_BOWLING'
  | 'RAZOR_DODGE'
  | 'SWITCH_TRICKSHOT'
  | 'TITAN_ARMOR_CRACK'
  | 'ZERO_LATENCY_PARRY'
  | 'MEGA_SURGE_CLEAR'
  | 'SKY_MAGNET_SNAG';

export interface TrickDefinition {
  id: TrickId;
  title: string;
  subtitle: string;
  baseScore: number;
  tone: 'attract' | 'repel' | 'gold';
}

export interface ActiveTrickCallout {
  uid: number;
  id: TrickId;
  title: string;
  bonusScore: number;
  tone: 'attract' | 'repel' | 'gold';
  remaining: number;
}

export interface TrickRunSummary {
  totalTrickPoints: number;
  totalTricksPerformed: number;
  countsByTrick: Record<TrickId, number>;
  bestTrickTitle: string;
  styleRank: 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';
}

export const TRICK_CATALOG: Record<TrickId, TrickDefinition> = {
  AIR_DEFLECT: {
    id: 'AIR_DEFLECT',
    title: 'Sky Repel Deflect',
    subtitle: 'Repel a hostile target or missile while mid-air',
    baseScore: 180,
    tone: 'repel',
  },
  FLUX_BOWLING: {
    id: 'FLUX_BOWLING',
    title: 'Flux Bowling Strike',
    subtitle: 'Trigger magnetic chain-reaction collisions between metallic bodies',
    baseScore: 240,
    tone: 'gold',
  },
  RAZOR_DODGE: {
    id: 'RAZOR_DODGE',
    title: 'Razor Dodge',
    subtitle: 'Slip past a live hazard within 1.55m without impact',
    baseScore: 120,
    tone: 'attract',
  },
  SWITCH_TRICKSHOT: {
    id: 'SWITCH_TRICKSHOT',
    title: 'Switch Relay Trickshot',
    subtitle: 'Disable ahead barriers using Repel polarity pulse on a Magnetic Switch',
    baseScore: 220,
    tone: 'attract',
  },
  TITAN_ARMOR_CRACK: {
    id: 'TITAN_ARMOR_CRACK',
    title: 'Titan Armor Crack',
    subtitle: 'Shatter a giant boss armor plate with reflected ordnance',
    baseScore: 360,
    tone: 'gold',
  },
  ZERO_LATENCY_PARRY: {
    id: 'ZERO_LATENCY_PARRY',
    title: 'Zero-Latency Parry',
    subtitle: 'Flip to Repel within 0.35s right before blasting an enemy back',
    baseScore: 260,
    tone: 'repel',
  },
  MEGA_SURGE_CLEAR: {
    id: 'MEGA_SURGE_CLEAR',
    title: 'Mega Surge Sweep',
    subtitle: 'Unleash a full Energy Burst shockwave during combat',
    baseScore: 300,
    tone: 'gold',
  },
  SKY_MAGNET_SNAG: {
    id: 'SKY_MAGNET_SNAG',
    title: 'Orbital Coin Snag',
    subtitle: 'Pull elevated Golden Coins or Keys while airborne',
    baseScore: 140,
    tone: 'attract',
  },
};

export const ALL_TRICK_IDS: TrickId[] = Object.keys(TRICK_CATALOG) as TrickId[];

export function createEmptyTrickCounts(): Record<TrickId, number> {
  return {
    AIR_DEFLECT: 0,
    FLUX_BOWLING: 0,
    RAZOR_DODGE: 0,
    SWITCH_TRICKSHOT: 0,
    TITAN_ARMOR_CRACK: 0,
    ZERO_LATENCY_PARRY: 0,
    MEGA_SURGE_CLEAR: 0,
    SKY_MAGNET_SNAG: 0,
  };
}

export function computeStyleRank(trickPoints: number): TrickRunSummary['styleRank'] {
  if (trickPoints >= 6500) return 'SSS';
  if (trickPoints >= 4000) return 'SS';
  if (trickPoints >= 2200) return 'S';
  if (trickPoints >= 1100) return 'A';
  if (trickPoints >= 450) return 'B';
  return 'C';
}

export class SkillTrickTracker {
  private feed: ActiveTrickCallout[] = [];
  private uidCounter = 1;
  private counts = createEmptyTrickCounts();
  private totalTrickPoints = 0;
  private totalTricksPerformed = 0;
  private lastPolaritySwitchTime = -10;
  private lastSwitchToPolarity: Polarity = Polarity.ATTRACT;
  private cooldowns = new Map<string, number>();
  private dodgedEntityIds = new Set<string>();
  private elapsedRunTime = 0;

  public reset(): void {
    this.feed = [];
    this.counts = createEmptyTrickCounts();
    this.totalTrickPoints = 0;
    this.totalTricksPerformed = 0;
    this.lastPolaritySwitchTime = -10;
    this.lastSwitchToPolarity = Polarity.ATTRACT;
    this.cooldowns.clear();
    this.dodgedEntityIds.clear();
    this.elapsedRunTime = 0;
  }

  public update(dt: number): void {
    this.elapsedRunTime += dt;
    for (let i = this.feed.length - 1; i >= 0; i--) {
      this.feed[i].remaining -= dt;
      if (this.feed[i].remaining <= 0) {
        this.feed.splice(i, 1);
      }
    }
    if (this.dodgedEntityIds.size > 160) {
      this.dodgedEntityIds.clear();
    }
  }

  public recordPolaritySwitch(polarity: Polarity): void {
    this.lastPolaritySwitchTime = this.elapsedRunTime;
    this.lastSwitchToPolarity = polarity;
  }

  public isParryWindowOpen(): boolean {
    return (
      this.lastSwitchToPolarity === Polarity.REPEL &&
      this.elapsedRunTime - this.lastPolaritySwitchTime <= 0.38
    );
  }

  public tryRegisterNearMiss(
    entityKey: string,
    dx: number,
    dz: number,
    multiplier: number
  ): number {
    if (this.dodgedEntityIds.has(entityKey)) return 0;
    if (dz > 0.25 && dz < 1.35 && Math.abs(dx) > 0.72 && Math.abs(dx) < 1.95) {
      this.dodgedEntityIds.add(entityKey);
      return this.triggerTrick('RAZOR_DODGE', multiplier, 0.75);
    }
    return 0;
  }

  public triggerTrick(
    id: TrickId,
    multiplier: number,
    minCooldownSec = 0.45,
    extraScale = 1
  ): number {
    const lastFired = this.cooldowns.get(id) ?? -99;
    if (this.elapsedRunTime - lastFired < minCooldownSec) {
      return 0;
    }
    this.cooldowns.set(id, this.elapsedRunTime);

    const def = TRICK_CATALOG[id];
    const scaledMultiplier = Math.max(1, Math.min(5, Math.sqrt(multiplier)));
    const bonusScore = Math.round(def.baseScore * scaledMultiplier * extraScale);

    this.counts[id] += 1;
    this.totalTricksPerformed += 1;
    this.totalTrickPoints += bonusScore;

    this.feed.unshift({
      uid: this.uidCounter++,
      id,
      title: def.title,
      bonusScore,
      tone: def.tone,
      remaining: 2.4,
    });
    if (this.feed.length > 3) {
      this.feed.length = 3;
    }

    return bonusScore;
  }

  public getVisibleFeed(): ActiveTrickCallout[] {
    return this.feed.map((f) => ({ ...f }));
  }

  public getTotalTrickPoints(): number {
    return this.totalTrickPoints;
  }

  public getStyleRank(): TrickRunSummary['styleRank'] {
    return computeStyleRank(this.totalTrickPoints);
  }

  public finalizeSummary(): TrickRunSummary {
    let bestTrick: TrickId = 'RAZOR_DODGE';
    let maxCount = -1;
    for (const id of ALL_TRICK_IDS) {
      if (this.counts[id] > maxCount) {
        maxCount = this.counts[id];
        bestTrick = id;
      }
    }

    return {
      totalTrickPoints: this.totalTrickPoints,
      totalTricksPerformed: this.totalTricksPerformed,
      countsByTrick: { ...this.counts },
      bestTrickTitle: maxCount > 0 ? TRICK_CATALOG[bestTrick].title : 'Clean Run',
      styleRank: this.getStyleRank(),
    };
  }
}
