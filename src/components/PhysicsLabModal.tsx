import React, { useEffect, useRef, useState } from 'react';
import { Atom, Magnet, Plus, RotateCcw, X } from 'lucide-react';
import {
  createInitialLabState,
  LAB_OBJECT_SPECS,
  LabObjectKind,
  LabSimState,
  spawnLabObject,
  spawnLabRing,
  stepLabSimulation,
} from '../game/physicsSimulator';
import { Polarity } from '../game/types';
import { soundEngine } from '../game/audio';

interface PhysicsLabModalProps {
  onClose: () => void;
}

const ARENA_W = 640;
const ARENA_H = 380;

export const PhysicsLabModal: React.FC<PhysicsLabModalProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<LabSimState>(createInitialLabState(ARENA_W, ARENA_H));
  const draggingRef = useRef(false);

  const [polarity, setPolarity] = useState<Polarity>(Polarity.ATTRACT);
  const [rangePx, setRangePx] = useState(220);
  const [strengthScale, setStrengthScale] = useState(1.0);
  const [collisions, setCollisions] = useState(0);

  useEffect(() => {
    simRef.current.polarity = polarity;
  }, [polarity]);

  useEffect(() => {
    simRef.current.rangePx = rangePx;
  }, [rangePx]);

  useEffect(() => {
    simRef.current.strength = 440000 * strengthScale;
  }, [strengthScale]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let uiTimer = 0;

    const frame = () => {
      const now = performance.now();
      const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
      last = now;

      const sim = simRef.current;
      stepLabSimulation(sim, dt);

      uiTimer += dt;
      if (uiTimer > 0.15) {
        uiTimer = 0;
        setCollisions(sim.chainCollisions);
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.clearRect(0, 0, ARENA_W, ARENA_H);

        // Background grid
        ctx.fillStyle = '#070b14';
        ctx.fillRect(0, 0, ARENA_W, ARENA_H);
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.65)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= ARENA_W; x += 40) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, ARENA_H);
          ctx.stroke();
        }
        for (let y = 0; y <= ARENA_H; y += 40) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(ARENA_W, y);
          ctx.stroke();
        }

        const isAttract = sim.polarity === Polarity.ATTRACT;
        const fieldRgb = isAttract ? '56, 189, 248' : '239, 68, 68';

        // Field radius ring
        ctx.beginPath();
        ctx.arc(sim.magnetX, sim.magnetY, sim.rangePx, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${fieldRgb}, 0.55)`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(sim.magnetX, sim.magnetY, sim.rangePx * 0.5, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${fieldRgb}, 0.22)`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Draw force vectors to affected metallic bodies
        for (const b of sim.bodies) {
          const dist = Math.hypot(b.x - sim.magnetX, b.y - sim.magnetY);
          if (b.isMetallic && dist <= sim.rangePx) {
            ctx.beginPath();
            ctx.moveTo(sim.magnetX, sim.magnetY);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${fieldRgb}, ${Math.min(0.85, 0.25 + b.lastForceMag / 450)})`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }

        // Draw bodies
        for (const b of sim.bodies) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
          ctx.fillStyle = b.color;
          ctx.fill();
          ctx.lineWidth = b.isMetallic ? 2 : 1.5;
          ctx.strokeStyle = b.isMetallic ? '#e2e8f0' : '#334155';
          ctx.stroke();

          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const shortTag =
            b.kind === 'coin'
              ? 'C'
              : b.kind === 'barrel'
                ? 'B'
                : b.kind === 'mine'
                  ? 'M'
                  : b.kind === 'heavy_bot'
                    ? 'H'
                    : 'S';
          ctx.fillText(shortTag, b.x, b.y);
        }

        // Draw interactive magnet core
        ctx.beginPath();
        ctx.arc(sim.magnetX, sim.magnetY, 22, 0, Math.PI * 2);
        ctx.fillStyle = isAttract ? '#0284c7' : '#dc2626';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isAttract ? 'N+' : 'S-', sim.magnetX, sim.magnetY);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const updateMagnetFromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * ARENA_W;
    const y = ((e.clientY - rect.top) / rect.height) * ARENA_H;
    simRef.current.magnetX = Math.max(24, Math.min(ARENA_W - 24, x));
    simRef.current.magnetY = Math.max(24, Math.min(ARENA_H - 24, y));
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/85 p-4">
      <div className="w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-700 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <Atom className="w-5 h-5 text-sky-400 shrink-0" />
            <div>
              <h2 className="text-xl font-display font-bold text-white">
                Magnetic Physics Simulator
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Drag the magnet core to test inverse-square force, mass inertia, metallic susceptibility, and kinetic collisions
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUIClick();
              onClose();
            }}
            aria-label="Close Physics Lab"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Interactive Simulation Canvas */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
              <canvas
                ref={canvasRef}
                width={ARENA_W}
                height={ARENA_H}
                onPointerDown={(e) => {
                  draggingRef.current = true;
                  updateMagnetFromPointer(e);
                }}
                onPointerMove={(e) => {
                  if (draggingRef.current) updateMagnetFromPointer(e);
                }}
                onPointerUp={() => {
                  draggingRef.current = false;
                }}
                onPointerLeave={() => {
                  draggingRef.current = false;
                }}
                className="w-full h-auto block cursor-crosshair touch-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs">
              <span className="font-mono-tabular text-slate-300">
                F = (Strength × Susceptibility) / (d² + Softening)
              </span>
              <span className="font-mono-tabular text-amber-300 font-semibold">
                Chain Collisions: {collisions}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="text-xs font-semibold text-slate-300">
                Active Polarity
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPolaritySwitch(Polarity.ATTRACT);
                    setPolarity(Polarity.ATTRACT);
                  }}
                  className={`py-2.5 px-3 rounded-lg text-xs font-display font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    polarity === Polarity.ATTRACT
                      ? 'bg-sky-600 text-white border border-sky-300'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  <Magnet className="w-3.5 h-3.5" />
                  <span>ATTRACT</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPolaritySwitch(Polarity.REPEL);
                    setPolarity(Polarity.REPEL);
                  }}
                  className={`py-2.5 px-3 rounded-lg text-xs font-display font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    polarity === Polarity.REPEL
                      ? 'bg-red-600 text-white border border-red-300'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  <Magnet className="w-3.5 h-3.5" />
                  <span>REPEL</span>
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Field Radius</span>
                  <span className="font-mono-tabular text-cyan-300">{rangePx} px</span>
                </div>
                <input
                  type="range"
                  min={120}
                  max={320}
                  value={rangePx}
                  onChange={(e) => setRangePx(Number(e.target.value))}
                  className="w-full accent-sky-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Flux Strength</span>
                  <span className="font-mono-tabular text-amber-300">
                    {strengthScale.toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2.4}
                  step={0.1}
                  value={strengthScale}
                  onChange={(e) => setStrengthScale(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <div className="text-xs font-semibold text-slate-300">
                Spawn Test Entities
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {(Object.keys(LAB_OBJECT_SPECS) as LabObjectKind[]).map((kind) => {
                  const spec = LAB_OBJECT_SPECS[kind];
                  return (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => {
                        soundEngine.playUIClick();
                        spawnLabObject(
                          simRef.current,
                          kind,
                          80 + Math.random() * (ARENA_W - 160),
                          60 + Math.random() * (ARENA_H - 120)
                        );
                      }}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: spec.color }}
                        />
                        <span className="font-medium">{spec.label}</span>
                      </span>
                      <span className="flex items-center gap-1.5 text-[11px] font-mono-tabular text-slate-400">
                        <span>m={spec.mass}</span>
                        <Plus className="w-3.5 h-3.5 text-sky-400" />
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUIClick();
                  spawnLabRing(simRef.current);
                  setCollisions(0);
                }}
                className="w-full mt-2 py-2.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Sandbox Ring</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
