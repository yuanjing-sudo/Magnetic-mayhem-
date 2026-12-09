import {
  SHOP_EFFECTS,
  SHOP_ENVIRONMENTS,
  SHOP_SKINS,
  SHOP_TRAILS,
  UPGRADE_CATALOG,
} from './progressionData';
import { saveManager } from './saveManager';

export interface VaultTier {
  id: 'flux_crate' | 'chrome_vault' | 'singularity_chest';
  name: string;
  keyCost: number;
  description: string;
  accentHex: string;
  guaranteedCoinMin: number;
  guaranteedCoinMax: number;
  cosmeticChance: number;
  upgradeChance: number;
}

export interface VaultOpenResult {
  tierName: string;
  coinsAwarded: number;
  unlockedItemType: 'skin' | 'effect' | 'trail' | 'sector' | 'upgrade' | 'coins';
  unlockedItemName: string;
  wasDuplicateConversion: boolean;
}

export const VAULT_TIERS: VaultTier[] = [
  {
    id: 'flux_crate',
    name: 'Flux Capacitor Crate',
    keyCost: 2,
    description:
      'Contains 180-320 Coins with a 45% chance to unlock a random Trail or Effect.',
    accentHex: '#38bdf8',
    guaranteedCoinMin: 180,
    guaranteedCoinMax: 320,
    cosmeticChance: 0.45,
    upgradeChance: 0.15,
  },
  {
    id: 'chrome_vault',
    name: 'Chrome Relic Vault',
    keyCost: 5,
    description:
      'Drops 480-780 Coins plus an 80% chance for a Skin, Start Sector, or free Upgrade.',
    accentHex: '#f59e0b',
    guaranteedCoinMin: 480,
    guaranteedCoinMax: 780,
    cosmeticChance: 0.65,
    upgradeChance: 0.25,
  },
  {
    id: 'singularity_chest',
    name: 'Singularity Core Chest',
    keyCost: 10,
    description:
      'High-tier magnetic cache: 1,100-1,600 Coins + guaranteed unowned Cosmetic or Upgrade!',
    accentHex: '#c084fc',
    guaranteedCoinMin: 1100,
    guaranteedCoinMax: 1600,
    cosmeticChance: 0.8,
    upgradeChance: 0.2,
  },
];

export function openMagneticVault(tierId: VaultTier['id']): VaultOpenResult | null {
  const tier = VAULT_TIERS.find((t) => t.id === tierId);
  if (!tier) return null;

  const data = saveManager.getData();
  if (data.keys < tier.keyCost) return null;

  data.keys -= tier.keyCost;

  const coinSpan = tier.guaranteedCoinMax - tier.guaranteedCoinMin;
  let coinsAwarded =
    tier.guaranteedCoinMin + Math.round(Math.random() * coinSpan);

  let unlockedItemType: VaultOpenResult['unlockedItemType'] = 'coins';
  let unlockedItemName = `${coinsAwarded} Alloy Coins`;
  let wasDuplicateConversion = false;

  const roll = Math.random();

  if (roll < tier.upgradeChance) {
    const upgradable = UPGRADE_CATALOG.filter(
      (u) => data.upgrades[u.key] < u.maxLevel
    );
    if (upgradable.length > 0) {
      const picked =
        upgradable[Math.floor(Math.random() * upgradable.length)];
      data.upgrades[picked.key] += 1;
      unlockedItemType = 'upgrade';
      unlockedItemName = `${picked.name} (Lv ${data.upgrades[picked.key]})`;
    } else {
      coinsAwarded += 250;
      wasDuplicateConversion = true;
      unlockedItemName = `Maxed Upgrade Bonus (+250 Coins)`;
    }
  } else if (roll < tier.upgradeChance + tier.cosmeticChance) {
    type Candidate = {
      type: 'skin' | 'effect' | 'trail' | 'sector';
      id: string;
      name: string;
      price: number;
    };
    const pool: Candidate[] = [];
    for (const s of SHOP_SKINS) {
      if (!data.ownedSkins.includes(s.id)) {
        pool.push({ type: 'skin', id: s.id, name: s.name, price: s.price });
      }
    }
    for (const e of SHOP_EFFECTS) {
      if (!data.ownedEffects.includes(e.id)) {
        pool.push({ type: 'effect', id: e.id, name: e.name, price: e.price });
      }
    }
    for (const tr of SHOP_TRAILS) {
      if (!data.ownedTrails.includes(tr.id)) {
        pool.push({ type: 'trail', id: tr.id, name: tr.name, price: tr.price });
      }
    }
    for (const sec of SHOP_ENVIRONMENTS) {
      if (!data.ownedEnvironments.includes(sec.id)) {
        pool.push({
          type: 'sector',
          id: sec.id,
          name: sec.name,
          price: sec.price,
        });
      }
    }

    if (pool.length > 0) {
      const picked = pool[Math.floor(Math.random() * pool.length)];
      if (picked.type === 'skin') {
        data.ownedSkins.push(picked.id);
        data.equippedSkin = picked.id;
      } else if (picked.type === 'effect') {
        data.ownedEffects.push(picked.id);
        data.equippedEffect = picked.id;
      } else if (picked.type === 'trail') {
        data.ownedTrails.push(picked.id);
        data.equippedTrail = picked.id;
      } else {
        data.ownedEnvironments.push(picked.id);
      }
      unlockedItemType = picked.type;
      unlockedItemName = picked.name;
    } else {
      coinsAwarded += 400;
      wasDuplicateConversion = true;
      unlockedItemName = 'Complete Collection Bonus (+400 Coins)';
    }
  }

  data.coins += coinsAwarded;
  data.totalCoinsEarned += coinsAwarded;
  saveManager.save();

  return {
    tierName: tier.name,
    coinsAwarded,
    unlockedItemType,
    unlockedItemName,
    wasDuplicateConversion,
  };
}
