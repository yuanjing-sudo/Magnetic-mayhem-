import { Polarity } from './types';

export interface TacticalHint {
  id: string;
  title: string;
  message: string;
  polarityHint?: Polarity;
}

export const TACTICAL_HINTS: TacticalHint[] = [
  {
    id: 'attract_collect',
    title: 'Attract Mode [Blue]',
    message:
      'Pulls coins, keys, and crystals straight to your chassis — watch out for Magnetic Mines!',
    polarityHint: Polarity.ATTRACT,
  },
  {
    id: 'repel_defense',
    title: 'Repel Mode [Red · Q / E]',
    message:
      'Switch to Repel before metallic bots or barrels close in to blast them away safely.',
    polarityHint: Polarity.REPEL,
  },
  {
    id: 'chain_reaction',
    title: 'Magnetic Pinball Chains',
    message:
      'Repel metallic barrels into enemy bots to trigger Massive Chain Reaction score multipliers!',
    polarityHint: Polarity.REPEL,
  },
  {
    id: 'non_metallic',
    title: 'Non-Metallic Hazards',
    message:
      'Stone barriers, wooden crates, lava pits, and ice ignore magnetism — jump or steer cleanly.',
  },
  {
    id: 'switch_relay',
    title: 'Magnetic Track Switches',
    message:
      'Pulse Repel Mode near glowing switch pylons to shut down Energy Walls and drop bonus coins.',
    polarityHint: Polarity.REPEL,
  },
  {
    id: 'energy_burst',
    title: 'Overdrive Burst [F]',
    message:
      'At 100% charge, fire a massive 360-degree shockwave that obliterates all metallic threats nearby.',
    polarityHint: Polarity.REPEL,
  },
];

export class TutorialCoach {
  private shownIds = new Set<string>();
  private activeHint: TacticalHint | null = null;
  private timer = 0;

  public reset(): void {
    this.activeHint = null;
    this.timer = 0;
  }

  public clearShownHistory(): void {
    this.shownIds.clear();
  }

  public trigger(id: string, duration = 4.2): TacticalHint | null {
    if (this.shownIds.has(id)) return null;
    const found = TACTICAL_HINTS.find((h) => h.id === id);
    if (!found) return null;
    this.shownIds.add(id);
    this.activeHint = found;
    this.timer = duration;
    return found;
  }

  public update(dt: number): void {
    if (this.timer > 0) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.activeHint = null;
      }
    }
  }

  public getActiveHint(): TacticalHint | null {
    return this.activeHint;
  }
}
