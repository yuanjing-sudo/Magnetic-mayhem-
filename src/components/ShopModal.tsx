import React, { useState } from 'react';
import { Check, Coins, KeyRound, PackageOpen, Sparkles, X } from 'lucide-react';
import {
  getUpgradeCost,
  saveManager,
  SHOP_EFFECTS,
  SHOP_ENVIRONMENTS,
  SHOP_SKINS,
  SHOP_TRAILS,
  UPGRADE_CATALOG,
} from '../game/saveManager';
import { SaveData } from '../game/types';
import { openMagneticVault, VAULT_TIERS, VaultOpenResult } from '../game/vaultSystem';
import { loadoutPresets, LoadoutPresetSlot } from '../game/loadoutPresets';
import { soundEngine } from '../game/audio';
import { MagnetPreview3D } from './MagnetPreview3D';

export type ShopTabId =
  | 'upgrades'
  | 'skins'
  | 'effects'
  | 'trails'
  | 'environments'
  | 'vault'
  | 'loadouts';

interface ShopModalProps {
  initialTab?: ShopTabId;
  onClose: () => void;
  onDataChanged: () => void;
}

const RARITY_COLOR: Record<string, string> = {
  Standard: 'text-slate-400',
  Rare: 'text-sky-400',
  Epic: 'text-purple-400',
  Legendary: 'text-amber-400',
};

export const ShopModal: React.FC<ShopModalProps> = ({
  initialTab = 'upgrades',
  onClose,
  onDataChanged,
}) => {
  const [tab, setTab] = useState<ShopTabId>(initialTab);
  const [data, setData] = useState<SaveData>(() => ({ ...saveManager.getData() }));
  const [vaultResult, setVaultResult] = useState<VaultOpenResult | null>(null);
  const [presets, setPresets] = useState<LoadoutPresetSlot[]>(() => loadoutPresets.getSlots());
  const [presetMessage, setPresetMessage] = useState<string>('');

  const refresh = () => {
    setData({ ...saveManager.getData() });
    setPresets(loadoutPresets.getSlots());
    onDataChanged();
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/85 p-4">
      <div className="w-full max-w-5xl max-h-[88vh] bg-slate-900 border border-slate-700 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-display font-bold text-white">
              Workshop, Armory & Key Vault
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Permanent core upgrades, 10 magnet chassis skins, 8 field effects, 8 trails, 10 start sectors, and Key Vaults
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 font-mono-tabular text-sm font-bold bg-slate-950 px-3.5 py-2 rounded-lg border border-slate-800">
              <span className="flex items-center gap-1.5 text-amber-300">
                <Coins className="w-4 h-4" />
                {data.coins.toLocaleString()}
              </span>
              <span className="flex items-center gap-1.5 text-cyan-300">
                <KeyRound className="w-4 h-4" />
                {data.keys}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playUIClick();
                onClose();
              }}
              aria-label="Close Shop"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 px-6 py-3 border-b border-slate-800 overflow-x-auto">
          {(
            [
              { id: 'upgrades', label: 'Core Upgrades' },
              { id: 'skins', label: 'Chassis Skins' },
              { id: 'effects', label: 'Field Effects' },
              { id: 'trails', label: 'Slipstream Trails' },
              { id: 'environments', label: 'Start Sectors' },
              { id: 'vault', label: 'Key Vault' },
              { id: 'loadouts', label: 'Loadout Rigs' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.playUIClick();
                setTab(t.id);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-800/70 text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-6">
          {tab === 'upgrades' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {UPGRADE_CATALOG.map((u) => {
                const level = data.upgrades[u.key];
                const isMax = level >= u.maxLevel;
                const cost = getUpgradeCost(u, level);
                const canAfford = data.coins >= cost;
                return (
                  <div
                    key={u.key}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display font-bold text-white text-base">
                          {u.name}
                        </h3>
                        <span className="text-xs font-mono-tabular text-cyan-300">
                          Lv {level}/{u.maxLevel}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 mt-1.5">{u.description}</p>
                      <p className="text-xs text-slate-300 mt-2">{u.effectPerLevel}</p>
                      <div className="flex gap-1.5 mt-3">
                        {Array.from({ length: u.maxLevel }).map((_, i) => (
                          <div
                            key={i}
                            className={`h-2 flex-1 rounded-sm ${
                              i < level ? 'bg-sky-500' : 'bg-slate-800'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isMax || !canAfford}
                      onClick={() => {
                        if (saveManager.buyUpgrade(u.key)) {
                          soundEngine.playPowerUp();
                          refresh();
                        }
                      }}
                      className={`w-full py-2.5 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                        isMax
                          ? 'bg-slate-800 text-slate-400 cursor-default'
                          : canAfford
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold cursor-pointer'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {isMax ? (
                        'Max Level'
                      ) : (
                        <>
                          <Coins className="w-4 h-4" />
                          <span>Upgrade · {cost}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'skins' && (
            <div className="space-y-4">
              <div className="max-w-sm">
                <MagnetPreview3D
                  skinId={data.equippedSkin}
                  effectId={data.equippedEffect}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {SHOP_SKINS.map((s) => {
                const owned = data.ownedSkins.includes(s.id);
                const equipped = data.equippedSkin === s.id;
                const canAfford = data.coins >= s.price;
                return (
                  <div
                    key={s.id}
                    className={`bg-slate-950 border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                      equipped ? 'border-sky-500' : 'border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-6 h-6 rounded-md border border-white/20"
                            style={{
                              backgroundColor: `#${s.northColor.toString(16).padStart(6, '0')}`,
                            }}
                          />
                          <span
                            className="w-6 h-6 rounded-md border border-white/20"
                            style={{
                              backgroundColor: `#${s.southColor.toString(16).padStart(6, '0')}`,
                            }}
                          />
                          <span
                            className="w-6 h-6 rounded-md border border-white/20"
                            style={{
                              backgroundColor: `#${s.yokeColor.toString(16).padStart(6, '0')}`,
                            }}
                          />
                        </div>
                        <span
                          className={`text-[11px] font-semibold ${
                            RARITY_COLOR[s.rarity] || 'text-slate-400'
                          }`}
                        >
                          {s.rarity}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-white">{s.name}</h3>
                      <p className="text-xs text-slate-400 mt-1">{s.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!owned && !canAfford}
                      onClick={() => {
                        if (saveManager.buySkin(s.id)) {
                          soundEngine.playUIClick();
                          refresh();
                        }
                      }}
                      className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                        equipped
                          ? 'bg-sky-600 text-white cursor-default'
                          : owned
                            ? 'bg-slate-800 hover:bg-slate-700 text-white cursor-pointer'
                            : canAfford
                              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Equipped</span>
                        </>
                      ) : owned ? (
                        'Equip'
                      ) : (
                        <>
                          <Coins className="w-4 h-4" />
                          <span>Buy · {s.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
              </div>
            </div>
          )}

          {tab === 'effects' && (
            <div className="space-y-4">
              <div className="max-w-sm">
                <MagnetPreview3D
                  skinId={data.equippedSkin}
                  effectId={data.equippedEffect}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {SHOP_EFFECTS.map((eff) => {
                const owned = data.ownedEffects.includes(eff.id);
                const equipped = data.equippedEffect === eff.id;
                const canAfford = data.coins >= eff.price;
                return (
                  <div
                    key={eff.id}
                    className={`bg-slate-950 border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                      equipped ? 'border-sky-500' : 'border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-white">{eff.name}</h3>
                        <span
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: eff.previewHex }}
                        />
                      </div>
                      <p className="text-sm text-slate-400 mt-1.5">{eff.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!owned && !canAfford}
                      onClick={() => {
                        if (saveManager.buyEffect(eff.id)) {
                          soundEngine.playUIClick();
                          refresh();
                        }
                      }}
                      className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                        equipped
                          ? 'bg-sky-600 text-white cursor-default'
                          : owned
                            ? 'bg-slate-800 hover:bg-slate-700 text-white cursor-pointer'
                            : canAfford
                              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Equipped</span>
                        </>
                      ) : owned ? (
                        'Equip'
                      ) : (
                        <>
                          <Coins className="w-4 h-4" />
                          <span>Buy · {eff.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
              </div>
            </div>
          )}

          {tab === 'trails' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SHOP_TRAILS.map((tr) => {
                const owned = data.ownedTrails.includes(tr.id);
                const equipped = data.equippedTrail === tr.id;
                const canAfford = data.coins >= tr.price;
                return (
                  <div
                    key={tr.id}
                    className={`bg-slate-950 border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                      equipped ? 'border-sky-500' : 'border-slate-800'
                    }`}
                  >
                    <div>
                      <div
                        className="h-2.5 w-full rounded-full mb-3"
                        style={{
                          background: `linear-gradient(90deg, ${tr.colorHex}, ${tr.secondaryHex})`,
                        }}
                      />
                      <h3 className="font-display font-bold text-white">{tr.name}</h3>
                      <p className="text-xs text-slate-400 mt-1">{tr.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!owned && !canAfford}
                      onClick={() => {
                        if (saveManager.buyTrail(tr.id)) {
                          soundEngine.playUIClick();
                          refresh();
                        }
                      }}
                      className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                        equipped
                          ? 'bg-sky-600 text-white cursor-default'
                          : owned
                            ? 'bg-slate-800 hover:bg-slate-700 text-white cursor-pointer'
                            : canAfford
                              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Equipped</span>
                        </>
                      ) : owned ? (
                        'Equip'
                      ) : (
                        <>
                          <Coins className="w-4 h-4" />
                          <span>Buy · {tr.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'environments' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SHOP_ENVIRONMENTS.map((env) => {
                const owned = data.ownedEnvironments.includes(env.id);
                const equipped = data.equippedStartEnvironment === env.id;
                const canAfford = data.coins >= env.price;
                return (
                  <div
                    key={env.id}
                    className={`bg-slate-950 border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                      equipped ? 'border-sky-500' : 'border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-white">{env.name}</h3>
                        <span
                          className="w-3.5 h-3.5 rounded-sm"
                          style={{ backgroundColor: env.accentHex }}
                        />
                      </div>
                      <p className="text-sm text-slate-400 mt-1.5">{env.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!owned && !canAfford}
                      onClick={() => {
                        if (saveManager.buyEnvironment(env.id)) {
                          soundEngine.playUIClick();
                          refresh();
                        }
                      }}
                      className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                        equipped
                          ? 'bg-sky-600 text-white cursor-default'
                          : owned
                            ? 'bg-slate-800 hover:bg-slate-700 text-white cursor-pointer'
                            : canAfford
                              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Active Start Sector</span>
                        </>
                      ) : owned ? (
                        'Set Start Sector'
                      ) : (
                        <>
                          <Coins className="w-4 h-4" />
                          <span>Unlock · {env.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'vault' && (
            <div className="space-y-6">
              {vaultResult && (
                <div className="bg-amber-950/80 border border-amber-400 rounded-xl p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-6 h-6 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-amber-300">
                        {vaultResult.tierName} Opened
                      </div>
                      <div className="text-base font-display font-bold text-white">
                        {vaultResult.unlockedItemName} · +{vaultResult.coinsAwarded} Coins
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVaultResult(null)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs text-slate-200 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {VAULT_TIERS.map((tier) => {
                  const canOpen = data.keys >= tier.keyCost;
                  return (
                    <div
                      key={tier.id}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display font-bold text-white text-base">
                            {tier.name}
                          </h3>
                          <PackageOpen
                            className="w-5 h-5 shrink-0"
                            style={{ color: tier.accentHex }}
                          />
                        </div>
                        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                          {tier.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!canOpen}
                        onClick={() => {
                          const res = openMagneticVault(tier.id);
                          if (res) {
                            soundEngine.playVaultFanfare();
                            setVaultResult(res);
                            refresh();
                          }
                        }}
                        className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                          canOpen
                            ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 cursor-pointer'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <KeyRound className="w-4 h-4" />
                        <span>Open · {tier.keyCost} Keys</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Direct Key-to-Coin Refiner */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-bold text-white text-sm">
                    Direct Magnetic Key Refiner
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Refine 1 spare Magnetic Key directly into 100 Alloy Coins for deterministic upgrades.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={data.keys < 1}
                  onClick={() => {
                    if (saveManager.convertKeyToCoins()) {
                      soundEngine.playCoin(3, true);
                      refresh();
                    }
                  }}
                  className={`px-5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 ${
                    data.keys >= 1
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Convert 1 Key → +100 Coins</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'loadouts' && (
            <div className="space-y-5">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-white text-base">
                    Saved Loadout Presets
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Save your current Skin, Field Aura, Trail, and Start Sector to any rig slot or swap builds in one click.
                  </p>
                </div>
                {presetMessage && (
                  <span className="text-xs font-semibold text-cyan-300">
                    {presetMessage}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {presets.map((slot) => {
                  const skinName =
                    SHOP_SKINS.find((s) => s.id === slot.skinId)?.name ?? slot.skinId;
                  const effectName =
                    SHOP_EFFECTS.find((e) => e.id === slot.effectId)?.name ??
                    slot.effectId;
                  const trailName =
                    SHOP_TRAILS.find((t) => t.id === slot.trailId)?.name ?? slot.trailId;
                  const envName =
                    SHOP_ENVIRONMENTS.find((e) => e.id === slot.environmentId)?.name ??
                    slot.environmentId;
                  const allOwned = loadoutPresets.isSlotFullyOwned(slot);

                  return (
                    <div
                      key={slot.slotId}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display font-bold text-white text-base">
                            {slot.name}
                          </h4>
                          <span className="text-[11px] font-mono-tabular text-slate-400">
                            {slot.updatedAt}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{slot.description}</p>
                        <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-800/80 text-xs">
                          <div>
                            <div className="text-slate-500 text-[10px]">Chassis</div>
                            <div className="text-slate-200 font-medium truncate">
                              {skinName}
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-500 text-[10px]">Aura</div>
                            <div className="text-slate-200 font-medium truncate">
                              {effectName}
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-500 text-[10px]">Trail</div>
                            <div className="text-slate-200 font-medium truncate">
                              {trailName}
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-500 text-[10px]">Start Sector</div>
                            <div className="text-slate-200 font-medium truncate">
                              {envName}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const res = loadoutPresets.applySlot(slot.slotId);
                            soundEngine.playUIClick();
                            setPresetMessage(
                              res.missingItems.length > 0
                                ? `Equipped ${res.appliedCount}/4 items (${res.missingItems.join(', ')} not yet unlocked)`
                                : `Equipped "${slot.name}" rig`
                            );
                            refresh();
                          }}
                          className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                            allOwned
                              ? 'bg-sky-600 hover:bg-sky-500 text-white'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                          }`}
                        >
                          Equip Loadout
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            loadoutPresets.saveCurrentToSlot(slot.slotId);
                            soundEngine.playCoin(2, false);
                            setPresetMessage(`Saved current gear to "${slot.name}"`);
                            refresh();
                          }}
                          className="py-2.5 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Overwrite Current
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
