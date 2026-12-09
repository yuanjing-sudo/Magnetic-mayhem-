import React from 'react';
import { HelpCircle, Keyboard, Magnet, ShieldAlert, X, Zap } from 'lucide-react';
import { TACTICAL_HINTS } from '../game/tutorialSystem';
import { soundEngine } from '../game/audio';

interface TrainingModalProps {
  onClose: () => void;
}

const INTERACTION_MATRIX = [
  {
    entity: 'Coins, Keys & Metal Crystals',
    metallic: true,
    attractBehavior: 'Accelerates straight into your magnet',
    repelBehavior: 'Gently nudged aside (unless Coin Magnet active)',
  },
  {
    entity: 'Rolling Barrels & Metal Crates',
    metallic: true,
    attractBehavior: 'Pulled toward your lane — dodge or jump!',
    repelBehavior: 'Blasted forward to smash enemy bots (Chain Reaction!)',
  },
  {
    entity: 'Magnetic Mines',
    metallic: true,
    attractBehavior: 'Locks onto your magnet fast — extreme hazard!',
    repelBehavior: 'Violently deflected away from the track',
  },
  {
    entity: 'Robotic Enemies & Rolling Balls',
    metallic: true,
    attractBehavior: 'Increases closing velocity — dangerous!',
    repelBehavior: 'Knocked off course or deflected back into Bosses',
  },
  {
    entity: 'Magnetic Track Switches',
    metallic: true,
    attractBehavior: 'Remains locked',
    repelBehavior: 'Activates relay, disabling Energy Walls & spawning coins',
  },
  {
    entity: 'Stone, Timber, Lava & Ice',
    metallic: false,
    attractBehavior: 'Immune to magnetism',
    repelBehavior: 'Immune to magnetism — steer, jump, or slide!',
  },
];

export const TrainingModal: React.FC<TrainingModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/85 p-4">
      <div className="w-full max-w-4xl max-h-[88vh] bg-slate-900 border border-slate-700 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <HelpCircle className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <h2 className="text-xl font-display font-bold text-white">
                Magnetic Survival Manual & Controls
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Master Attract vs. Repel polarity switching, chain reactions, and boss deflections
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUIClick();
              onClose();
            }}
            aria-label="Close Manual"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-6 space-y-6">
          {/* Controls Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-2 text-sm font-display font-bold text-white mb-2.5">
                <Keyboard className="w-4 h-4 text-sky-400" />
                <span>Desktop Keyboard Controls</span>
              </div>
              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Switch Lane Left / Right</span>
                  <span className="font-mono-tabular font-semibold text-white">
                    A / D or Left / Right
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Jump</span>
                  <span className="font-mono-tabular font-semibold text-white">
                    W / Up / Space
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Slide Under Overhead Barriers</span>
                  <span className="font-mono-tabular font-semibold text-white">
                    S / Down
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Toggle Attract / Repel</span>
                  <span className="font-mono-tabular font-semibold text-cyan-300">
                    Q or E
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Trigger 360° Energy Burst</span>
                  <span className="font-mono-tabular font-semibold text-amber-300">
                    F (at 100%)
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-2 text-sm font-display font-bold text-white mb-2.5">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Touch & Mobile Gestures</span>
              </div>
              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Change Lanes</span>
                  <span className="font-semibold text-white">Swipe Left / Right</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Jump / Slide</span>
                  <span className="font-semibold text-white">Swipe Up / Down</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Instant Polarity Switch</span>
                  <span className="font-semibold text-cyan-300">
                    Large Bottom Polarity Button
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">D-Pad Buttons</span>
                  <span className="font-semibold text-white">
                    Auto-shown on mobile or via Settings
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Polarity Interaction Matrix */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2 text-sm font-display font-bold text-white">
              <Magnet className="w-4 h-4 text-cyan-400" />
              <span>Magnetic Polarity Interaction Matrix</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">Object Class</th>
                    <th className="py-2.5 px-4 font-semibold">Material</th>
                    <th className="py-2.5 px-4 font-semibold text-sky-300">
                      Attract Mode (Blue)
                    </th>
                    <th className="py-2.5 px-4 font-semibold text-red-300">
                      Repel Mode (Red)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {INTERACTION_MATRIX.map((row) => (
                    <tr key={row.entity}>
                      <td className="py-2.5 px-4 font-semibold text-white">
                        {row.entity}
                      </td>
                      <td className="py-2.5 px-4">
                        <span
                          className={
                            row.metallic ? 'text-cyan-300' : 'text-amber-300'
                          }
                        >
                          {row.metallic ? 'Metallic' : 'Non-Metallic'}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-slate-300">
                        {row.attractBehavior}
                      </td>
                      <td className="py-2.5 px-4 text-slate-300">
                        {row.repelBehavior}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tactical Briefing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {TACTICAL_HINTS.map((hint) => (
              <div
                key={hint.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-start gap-3"
              >
                <ShieldAlert className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-display font-bold text-white">
                    {hint.title}
                  </div>
                  <div className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {hint.message}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
