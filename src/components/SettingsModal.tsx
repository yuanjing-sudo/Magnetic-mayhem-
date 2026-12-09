import React, { useState } from 'react';
import { Dices, X } from 'lucide-react';
import { saveManager } from '../game/saveManager';
import { GameSettings } from '../game/types';
import { soundEngine } from '../game/audio';

interface SettingsModalProps {
  onClose: () => void;
  onSettingsChanged: () => void;
}

type BooleanSettingKey =
  | 'sfxEnabled'
  | 'musicEnabled'
  | 'screenShake'
  | 'showTouchControls'
  | 'showFieldLines';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  onClose,
  onSettingsChanged,
}) => {
  const [settings, setSettings] = useState<GameSettings>(() => ({
    ...saveManager.getData().settings,
  }));
  const [confirmReset, setConfirmReset] = useState(false);

  const toggle = (key: BooleanSettingKey) => {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    saveManager.updateSettings(next);
    soundEngine.playUIClick();
    onSettingsChanged();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-4">
      <div className="w-full max-w-md max-h-[88vh] bg-slate-900 border border-slate-700 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h2 className="text-lg font-display font-bold text-white">Settings</h2>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUIClick();
              onClose();
            }}
            aria-label="Close Settings"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-3.5 overflow-y-auto custom-scroll">
          {(
            [
              {
                key: 'sfxEnabled',
                title: 'Sound Effects',
                desc: 'Magnetic pulses, coin chimes, and repulsion blasts',
              },
              {
                key: 'musicEnabled',
                title: 'Dynamic Music',
                desc: 'Biome-adaptive procedural synth soundtrack',
              },
              {
                key: 'showFieldLines',
                title: '3D Magnetic Field Arcs',
                desc: 'Live glowing force arcs linking your magnet to nearby metal',
              },
              {
                key: 'screenShake',
                title: 'Screen Shake',
                desc: 'Camera feedback on impacts and energy bursts',
              },
              {
                key: 'showTouchControls',
                title: 'On-Screen Arrow Controls',
                desc: 'Show lane & jump buttons on desktop screens',
              },
            ] as const
          ).map((item) => {
            const active = settings[item.key];
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3"
              >
                <div>
                  <div className="text-sm font-semibold text-white">{item.title}</div>
                  <div className="text-xs text-slate-400">{item.desc}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggle(item.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                    active ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {active ? 'On' : 'Off'}
                </button>
              </div>
            );
          })}

          <div className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3">
            <label htmlFor="run-seed-input" className="block text-sm font-semibold text-white">
              Custom World Seed
            </label>
            <p className="text-xs text-slate-400 mb-2">
              Optional seed for reproducible procedural runs (leave blank for random)
            </p>
            <div className="flex items-center gap-2">
              <input
                id="run-seed-input"
                type="text"
                value={settings.seedInput}
                placeholder="Random seed"
                onChange={(e) => {
                  const next = { ...settings, seedInput: e.target.value };
                  setSettings(next);
                  saveManager.updateSettings(next);
                }}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
              <button
                type="button"
                title="Generate Random Seed"
                onClick={() => {
                  soundEngine.playUIClick();
                  const randomSeed = `MAG-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
                  const next = { ...settings, seedInput: randomSeed };
                  setSettings(next);
                  saveManager.updateSettings(next);
                }}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                <Dices className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-red-950/80 border border-slate-700 hover:border-red-500/60 text-xs font-semibold text-red-300 cursor-pointer"
              >
                Reset Saved Progress
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    saveManager.resetProgress();
                    setSettings({ ...saveManager.getData().settings });
                    setConfirmReset(false);
                    onSettingsChanged();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-semibold text-white cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
