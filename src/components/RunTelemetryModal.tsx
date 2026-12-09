import React, { useEffect, useRef } from 'react';
import { Activity, X } from 'lucide-react';
import { RunTelemetrySummary } from '../game/replaySystem';
import { BIOMES } from '../game/environment';
import { soundEngine } from '../game/audio';

interface RunTelemetryModalProps {
  telemetry: RunTelemetrySummary;
  onClose: () => void;
}

const CHART_W = 680;
const CHART_H = 260;

export const RunTelemetryModal: React.FC<RunTelemetryModalProps> = ({
  telemetry,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const totalPolTime = Math.max(
    0.01,
    telemetry.attractSeconds + telemetry.repelSeconds
  );
  const attractPct = Math.round((telemetry.attractSeconds / totalPolTime) * 100);
  const repelPct = 100 - attractPct;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, CHART_W, CHART_H);
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, CHART_W, CHART_H);

    const padL = 44;
    const padR = 20;
    const padT = 22;
    const padB = 30;
    const plotW = CHART_W - padL - padR;
    const plotH = CHART_H - padT - padB;

    // Grid lines
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.5)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(CHART_W - padR, y);
      ctx.stroke();
    }

    const samples = telemetry.samples;
    if (samples.length < 2) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        'Travel at least 60m to populate speed and multiplier graphs.',
        CHART_W * 0.5,
        CHART_H * 0.5
      );
      return;
    }

    const maxDist = Math.max(100, samples[samples.length - 1].distance);
    const maxSpeed = Math.max(120, telemetry.peakSpeedKmh + 15);

    // Biome transition vertical markers
    for (const tr of telemetry.biomeTransitions) {
      const x = padL + (tr.distance / maxDist) * plotW;
      const biome = BIOMES[tr.biomeIndex % BIOMES.length];
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#67e8f9';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(biome.name.split(' ')[0], Math.min(CHART_W - 60, x + 3), padT + 10);
    }

    // Speed line (sky blue)
    ctx.beginPath();
    samples.forEach((s, idx) => {
      const x = padL + (s.distance / maxDist) * plotW;
      const y = padT + plotH - (s.speedKmh / maxSpeed) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Multiplier line (amber, scaled 1..10)
    ctx.beginPath();
    samples.forEach((s, idx) => {
      const x = padL + (s.distance / maxDist) * plotW;
      const y = padT + plotH - (s.multiplier / 10) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Axes Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${maxSpeed}`, padL - 6, padT + 4);
    ctx.fillText('0', padL - 6, padT + plotH + 3);
    ctx.textAlign = 'left';
    ctx.fillText('0 m', padL, CHART_H - 8);
    ctx.textAlign = 'right';
    ctx.fillText(`${maxDist.toLocaleString()} m`, CHART_W - padR, CHART_H - 8);
  }, [telemetry]);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/85 p-4">
      <div className="w-full max-w-3xl max-h-[88vh] bg-slate-900 border border-slate-700 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-cyan-400 shrink-0" />
            <div>
              <h2 className="text-xl font-display font-bold text-white">
                Post-Run Flight Telemetry
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Speed progression, combo multiplier curve, sector transitions, and polarity balance
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUIClick();
              onClose();
            }}
            aria-label="Close Telemetry"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto custom-scroll">
          <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
            <canvas
              ref={canvasRef}
              width={CHART_W}
              height={CHART_H}
              className="w-full h-auto block"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs bg-slate-950 border border-slate-800 rounded-xl px-4 py-3">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-sky-300 font-semibold">
                <span className="w-3 h-0.5 bg-sky-400 inline-block" />
                Speed (km/h)
              </span>
              <span className="flex items-center gap-1.5 text-amber-300 font-semibold">
                <span className="w-3 h-0.5 bg-amber-400 inline-block" />
                Combo Multiplier (x1–x10)
              </span>
              <span className="flex items-center gap-1.5 text-cyan-300 font-semibold">
                <span className="w-3 h-0.5 bg-cyan-400 inline-block" />
                Sector Shifts
              </span>
            </div>
            <div className="font-mono-tabular text-slate-300">
              Peak Speed: {telemetry.peakSpeedKmh} km/h · Peak Combo: x
              {telemetry.peakMultiplier}
            </div>
          </div>

          {/* Polarity Duty Cycle Bar */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-white">
                Polarity Usage Breakdown
              </span>
              <span className="font-mono-tabular text-slate-300">
                Attract {attractPct}% ({telemetry.attractSeconds.toFixed(1)}s) · Repel{' '}
                {repelPct}% ({telemetry.repelSeconds.toFixed(1)}s)
              </span>
            </div>
            <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-800">
              <div
                className="h-full bg-sky-500"
                style={{ width: `${attractPct}%` }}
              />
              <div
                className="h-full bg-red-500"
                style={{ width: `${repelPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
