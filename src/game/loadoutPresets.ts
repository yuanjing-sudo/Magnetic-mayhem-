import { saveManager } from './saveManager';

export interface LoadoutPresetSlot {
  slotId: string;
  name: string;
  description: string;
  skinId: string;
  effectId: string;
  trailId: string;
  environmentId: string;
  updatedAt: string;
}

const PRESETS_KEY = 'magnet_mayhem_loadouts_v1';

const DEFAULT_LOADOUTS: LoadoutPresetSlot[] = [
  {
    slotId: 'slot_1',
    name: 'Flux Standard Rig',
    description: 'Balanced telemetry configuration for long endurance runs',
    skinId: 'classic',
    effectId: 'classic_arc',
    trailId: 'neon_pulse',
    environmentId: 'biome_0',
    updatedAt: 'Preset',
  },
  {
    slotId: 'slot_2',
    name: 'Crimson Titan Guard',
    description: 'High-contrast crimson armor paired with shockwave trail',
    skinId: 'crimson_forge',
    effectId: 'plasma_halo',
    trailId: 'ember_sparks',
    environmentId: 'biome_4',
    updatedAt: 'Preset',
  },
  {
    slotId: 'slot_3',
    name: 'Cryo Orbit Explorer',
    description: 'Deep glacial plating with aurora slipstream trail',
    skinId: 'cryo_alloy',
    effectId: 'aurora_veil',
    trailId: 'frost_crystals',
    environmentId: 'biome_5',
    updatedAt: 'Preset',
  },
  {
    slotId: 'slot_4',
    name: 'Custom Slot Alpha',
    description: 'Save your current equipped chassis, field aura, trail, and sector',
    skinId: 'classic',
    effectId: 'classic_arc',
    trailId: 'neon_pulse',
    environmentId: 'biome_0',
    updatedAt: 'Empty',
  },
];

class LoadoutPresetsManager {
  private slots: LoadoutPresetSlot[];

  constructor() {
    this.slots = this.load();
  }

  private load(): LoadoutPresetSlot[] {
    try {
      const raw = localStorage.getItem(PRESETS_KEY);
      if (!raw) return DEFAULT_LOADOUTS.map((s) => ({ ...s }));
      const parsed = JSON.parse(raw) as LoadoutPresetSlot[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return DEFAULT_LOADOUTS.map((s) => ({ ...s }));
      }
      return DEFAULT_LOADOUTS.map((def) => {
        const match = parsed.find((p) => p.slotId === def.slotId);
        return match ? { ...def, ...match } : { ...def };
      });
    } catch {
      return DEFAULT_LOADOUTS.map((s) => ({ ...s }));
    }
  }

  private save(): void {
    try {
      localStorage.setItem(PRESETS_KEY, JSON.stringify(this.slots));
    } catch {
      // Ignore storage errors gracefully
    }
  }

  public getSlots(): LoadoutPresetSlot[] {
    return this.slots.map((s) => ({ ...s }));
  }

  public saveCurrentToSlot(slotId: string, customName?: string): LoadoutPresetSlot | null {
    const slot = this.slots.find((s) => s.slotId === slotId);
    if (!slot) return null;
    const data = saveManager.getData();
    slot.skinId = data.equippedSkin;
    slot.effectId = data.equippedEffect;
    slot.trailId = data.equippedTrail;
    slot.environmentId = data.equippedStartEnvironment;
    if (customName && customName.trim().length > 0) {
      slot.name = customName.trim().slice(0, 28);
    }
    slot.updatedAt = new Date().toLocaleDateString();
    this.save();
    return { ...slot };
  }

  public applySlot(slotId: string): {
    appliedCount: number;
    missingItems: string[];
  } {
    const slot = this.slots.find((s) => s.slotId === slotId);
    if (!slot) return { appliedCount: 0, missingItems: [] };

    const data = saveManager.getData();
    let appliedCount = 0;
    const missingItems: string[] = [];

    if (data.ownedSkins.includes(slot.skinId)) {
      saveManager.buySkin(slot.skinId);
      appliedCount++;
    } else {
      missingItems.push('Skin');
    }

    if (data.ownedEffects.includes(slot.effectId)) {
      saveManager.buyEffect(slot.effectId);
      appliedCount++;
    } else {
      missingItems.push('Effect');
    }

    if (data.ownedTrails.includes(slot.trailId)) {
      saveManager.buyTrail(slot.trailId);
      appliedCount++;
    } else {
      missingItems.push('Trail');
    }

    if (data.ownedEnvironments.includes(slot.environmentId)) {
      saveManager.buyEnvironment(slot.environmentId);
      appliedCount++;
    } else {
      missingItems.push('Start Sector');
    }

    return { appliedCount, missingItems };
  }

  public isSlotFullyOwned(slot: LoadoutPresetSlot): boolean {
    const data = saveManager.getData();
    return (
      data.ownedSkins.includes(slot.skinId) &&
      data.ownedEffects.includes(slot.effectId) &&
      data.ownedTrails.includes(slot.trailId) &&
      data.ownedEnvironments.includes(slot.environmentId)
    );
  }
}

export const loadoutPresets = new LoadoutPresetsManager();
