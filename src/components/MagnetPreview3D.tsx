import React, { useEffect, useRef, useState } from 'react';
import { Magnet } from 'lucide-react';
import { SHOP_EFFECTS, SHOP_SKINS } from '../game/progressionData';
import { Polarity } from '../game/types';

interface MagnetPreview3DProps {
  skinId: string;
  effectId: string;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface BoxPart {
  pos: Vec3;
  size: Vec3;
  color: string;
}

function hexNumToCss(n: number): string {
  return `#${n.toString(16).padStart(6, '0')}`;
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

export const MagnetPreview3D: React.FC<MagnetPreview3DProps> = ({
  skinId,
  effectId,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const yawRef = useRef(0.55);
  const pitchRef = useRef(-0.22);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });
  const [polarity, setPolarity] = useState<Polarity>(Polarity.ATTRACT);
  const polarityRef = useRef<Polarity>(polarity);
  polarityRef.current = polarity;

  const skin = SHOP_SKINS.find((s) => s.id === skinId) || SHOP_SKINS[0];
  const effect = SHOP_EFFECTS.find((e) => e.id === effectId) || SHOP_EFFECTS[0];

  useEffect(() => {
    let raf = 0;
    let time = 0;
    let last = performance.now();

    const northCss = hexNumToCss(skin.northColor);
    const southCss = hexNumToCss(skin.southColor);
    const yokeCss = hexNumToCss(skin.yokeColor);
    const accentCss = hexNumToCss(skin.accentColor);

    const parts: BoxPart[] = [
      // Left leg (North)
      { pos: { x: -0.58, y: 0.1, z: 0 }, size: { x: 0.36, y: 1.05, z: 0.42 }, color: northCss },
      // Right leg (South)
      { pos: { x: 0.58, y: 0.1, z: 0 }, size: { x: 0.36, y: 1.05, z: 0.42 }, color: southCss },
      // Top Yoke arch
      { pos: { x: 0, y: 0.68, z: 0 }, size: { x: 1.52, y: 0.34, z: 0.44 }, color: yokeCss },
      // Visor
      { pos: { x: 0, y: 0.68, z: 0.24 }, size: { x: 0.92, y: 0.18, z: 0.08 }, color: accentCss },
      // Copper coil wraps
      { pos: { x: -0.58, y: 0.36, z: 0 }, size: { x: 0.42, y: 0.16, z: 0.48 }, color: '#d97706' },
      { pos: { x: 0.58, y: 0.36, z: 0 }, size: { x: 0.42, y: 0.16, z: 0.48 }, color: '#d97706' },
      // Pole emitter tips
      { pos: { x: -0.58, y: -0.48, z: 0 }, size: { x: 0.38, y: 0.16, z: 0.44 }, color: '#f8fafc' },
      { pos: { x: 0.58, y: -0.48, z: 0 }, size: { x: 0.38, y: 0.16, z: 0.44 }, color: '#f8fafc' },
    ];

    const faceDefs: { verts: number[]; normal: Vec3; light: number }[] = [
      { verts: [0, 1, 2, 3], normal: { x: 0, y: 0, z: -1 }, light: 0.72 },
      { verts: [4, 5, 6, 7], normal: { x: 0, y: 0, z: 1 }, light: 1.05 },
      { verts: [0, 4, 7, 3], normal: { x: -1, y: 0, z: 0 }, light: 0.85 },
      { verts: [1, 5, 6, 2], normal: { x: 1, y: 0, z: 0 }, light: 0.92 },
      { verts: [3, 2, 6, 7], normal: { x: 0, y: 1, z: 0 }, light: 1.12 },
      { verts: [0, 1, 5, 4], normal: { x: 0, y: -1, z: 0 }, light: 0.65 },
    ];

    const render = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      if (!dragRef.current.active) {
        yawRef.current += dt * 0.7;
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const W = canvas.width;
        const H = canvas.height;
        ctx.clearRect(0, 0, W, H);

        ctx.fillStyle = '#070c17';
        ctx.fillRect(0, 0, W, H);

        const isAttract = polarityRef.current === Polarity.ATTRACT;
        const auraHex = isAttract ? '#38bdf8' : '#ef4444';
        const auraRgba = isAttract ? '56, 189, 248' : '239, 68, 68';

        // Animated aura backdrop rings matching equipped effect
        const cx = W * 0.5;
        const cy = H * 0.5 + Math.sin(time * 3.2) * 4;

        for (let r = 0; r < 3; r++) {
          const pulse = ((time * (isAttract ? -0.9 : 0.9) + r * 0.33) % 1 + 1) % 1;
          const rad = 26 + pulse * 58;
          ctx.beginPath();
          if (effect.style === 'grid' || effect.style === 'prism') {
            const sides = effect.style === 'grid' ? 6 : 4;
            for (let s = 0; s <= sides; s++) {
              const a = (s / sides) * Math.PI * 2 + time * 0.8;
              const px = cx + Math.cos(a) * rad;
              const py = cy + Math.sin(a) * rad * 0.75;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
          } else {
            ctx.ellipse(
              cx,
              cy + 14,
              rad,
              rad * 0.42,
              effect.style === 'helix' ? Math.sin(time) * 0.35 : 0,
              0,
              Math.PI * 2
            );
          }
          ctx.strokeStyle = `rgba(${auraRgba}, ${(1 - pulse) * 0.55})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        const cosY = Math.cos(yawRef.current);
        const sinY = Math.sin(yawRef.current);
        const cosP = Math.cos(pitchRef.current);
        const sinP = Math.sin(pitchRef.current);

        const rotatePt = (p: Vec3): Vec3 => {
          const x1 = p.x * cosY - p.z * sinY;
          const z1 = p.x * sinY + p.z * cosY;
          const y2 = p.y * cosP - z1 * sinP;
          const z2 = p.y * sinP + z1 * cosP;
          return { x: x1, y: y2, z: z2 };
        };

        const polys: {
          depth: number;
          pts: { x: number; y: number }[];
          fill: string;
        }[] = [];

        for (const box of parts) {
          const hx = box.size.x * 0.5;
          const hy = box.size.y * 0.5;
          const hz = box.size.z * 0.5;
          const localCorners: Vec3[] = [
            { x: box.pos.x - hx, y: box.pos.y - hy, z: box.pos.z - hz },
            { x: box.pos.x + hx, y: box.pos.y - hy, z: box.pos.z - hz },
            { x: box.pos.x + hx, y: box.pos.y + hy, z: box.pos.z - hz },
            { x: box.pos.x - hx, y: box.pos.y + hy, z: box.pos.z - hz },
            { x: box.pos.x - hx, y: box.pos.y - hy, z: box.pos.z + hz },
            { x: box.pos.x + hx, y: box.pos.y - hy, z: box.pos.z + hz },
            { x: box.pos.x + hx, y: box.pos.y + hy, z: box.pos.z + hz },
            { x: box.pos.x - hx, y: box.pos.y + hy, z: box.pos.z + hz },
          ];
          const rotated = localCorners.map(rotatePt);

          for (const f of faceDefs) {
            const rn = rotatePt(f.normal);
            if (rn.z <= 0) continue;
            let depth = 0;
            const pts = f.verts.map((vi) => {
              const v = rotated[vi];
              depth += v.z;
              const fov = 3.6 / (4.2 - v.z);
              return {
                x: cx + v.x * 58 * fov,
                y: cy - v.y * 58 * fov,
              };
            });
            polys.push({
              depth: depth * 0.25,
              pts,
              fill: shadeHex(box.color, f.light),
            });
          }
        }

        polys.sort((a, b) => a.depth - b.depth);

        for (const poly of polys) {
          ctx.beginPath();
          poly.pts.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.closePath();
          ctx.fillStyle = poly.fill;
          ctx.fill();
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.38)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Subtle label bottom
        ctx.fillStyle = auraHex;
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${skin.name} · ${effect.name}`, 10, H - 10);
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [skin, effect]);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col gap-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-300">
          Interactive 3D Loadout Preview (Drag to Rotate)
        </span>
        <button
          type="button"
          onClick={() =>
            setPolarity((p) =>
              p === Polarity.ATTRACT ? Polarity.REPEL : Polarity.ATTRACT
            )
          }
          className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
            polarity === Polarity.ATTRACT
              ? 'bg-sky-600 text-white'
              : 'bg-red-600 text-white'
          }`}
        >
          <Magnet className="w-3 h-3" />
          <span>{polarity === Polarity.ATTRACT ? 'Attract' : 'Repel'}</span>
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={300}
        height={180}
        onPointerDown={(e) => {
          dragRef.current = { active: true, x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.x;
          const dy = e.clientY - dragRef.current.y;
          dragRef.current.x = e.clientX;
          dragRef.current.y = e.clientY;
          yawRef.current += dx * 0.015;
          pitchRef.current = Math.max(-0.8, Math.min(0.6, pitchRef.current + dy * 0.012));
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerLeave={() => {
          dragRef.current.active = false;
        }}
        className="w-full h-auto rounded-lg border border-slate-800 cursor-grab active:cursor-grabbing touch-none"
      />
    </div>
  );
};
