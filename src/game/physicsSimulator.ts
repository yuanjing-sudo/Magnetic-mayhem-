import { Polarity } from './types';

export type LabObjectKind =
  | 'coin'
  | 'barrel'
  | 'mine'
  | 'heavy_bot'
  | 'stone';

export interface LabBody {
  id: number;
  kind: LabObjectKind;
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  mass: number;
  susceptibility: number;
  attractMult: number;
  repelMult: number;
  maxSpeed: number;
  radius: number;
  isMetallic: boolean;
  color: string;
  lastForceMag: number;
}

export interface LabPresetSpec {
  kind: LabObjectKind;
  label: string;
  mass: number;
  susceptibility: number;
  attractMult: number;
  repelMult: number;
  maxSpeed: number;
  radius: number;
  isMetallic: boolean;
  color: string;
}

export const LAB_OBJECT_SPECS: Record<LabObjectKind, LabPresetSpec> = {
  coin: {
    kind: 'coin',
    label: 'Alloy Coin',
    mass: 0.4,
    susceptibility: 2.2,
    attractMult: 1.85,
    repelMult: 0.25,
    maxSpeed: 520,
    radius: 10,
    isMetallic: true,
    color: '#fbbf24',
  },
  barrel: {
    kind: 'barrel',
    label: 'Metal Barrel',
    mass: 2.0,
    susceptibility: 1.2,
    attractMult: 0.85,
    repelMult: 1.35,
    maxSpeed: 380,
    radius: 18,
    isMetallic: true,
    color: '#94a3b8',
  },
  mine: {
    kind: 'mine',
    label: 'Magnetic Mine',
    mass: 1.3,
    susceptibility: 1.65,
    attractMult: 1.45,
    repelMult: 1.55,
    maxSpeed: 440,
    radius: 16,
    isMetallic: true,
    color: '#ef4444',
  },
  heavy_bot: {
    kind: 'heavy_bot',
    label: 'Heavy Robot',
    mass: 6.2,
    susceptibility: 0.7,
    attractMult: 0.65,
    repelMult: 1.1,
    maxSpeed: 240,
    radius: 26,
    isMetallic: true,
    color: '#f97316',
  },
  stone: {
    kind: 'stone',
    label: 'Stone Block',
    mass: 4.0,
    susceptibility: 0.0,
    attractMult: 0.0,
    repelMult: 0.0,
    maxSpeed: 0,
    radius: 21,
    isMetallic: false,
    color: '#64748b',
  },
};

export interface LabSimState {
  width: number;
  height: number;
  magnetX: number;
  magnetY: number;
  polarity: Polarity;
  rangePx: number;
  strength: number;
  softening: number;
  bodies: LabBody[];
  chainCollisions: number;
  nextId: number;
}

export function createInitialLabState(width: number, height: number): LabSimState {
  const state: LabSimState = {
    width,
    height,
    magnetX: width * 0.5,
    magnetY: height * 0.5,
    polarity: Polarity.ATTRACT,
    rangePx: 220,
    strength: 440000,
    softening: 900,
    bodies: [],
    chainCollisions: 0,
    nextId: 1,
  };

  spawnLabRing(state);
  return state;
}

export function spawnLabObject(
  state: LabSimState,
  kind: LabObjectKind,
  x: number,
  y: number
): void {
  const spec = LAB_OBJECT_SPECS[kind];
  state.bodies.push({
    id: state.nextId++,
    kind: spec.kind,
    label: spec.label,
    x,
    y,
    vx: (Math.random() - 0.5) * 18,
    vy: (Math.random() - 0.5) * 18,
    mass: spec.mass,
    susceptibility: spec.susceptibility,
    attractMult: spec.attractMult,
    repelMult: spec.repelMult,
    maxSpeed: spec.maxSpeed,
    radius: spec.radius,
    isMetallic: spec.isMetallic,
    color: spec.color,
    lastForceMag: 0,
  });
}

export function spawnLabRing(state: LabSimState): void {
  state.bodies = [];
  state.chainCollisions = 0;
  const cx = state.width * 0.5;
  const cy = state.height * 0.5;
  const kinds: LabObjectKind[] = [
    'coin',
    'barrel',
    'mine',
    'coin',
    'heavy_bot',
    'stone',
    'coin',
    'barrel',
    'mine',
    'coin',
  ];
  kinds.forEach((kind, idx) => {
    const angle = (idx / kinds.length) * Math.PI * 2;
    const dist = 105 + (idx % 3) * 38;
    spawnLabObject(
      state,
      kind,
      cx + Math.cos(angle) * dist,
      cy + Math.sin(angle) * dist
    );
  });
}

export function stepLabSimulation(state: LabSimState, dt: number): void {
  const isAttract = state.polarity === Polarity.ATTRACT;

  for (const b of state.bodies) {
    b.lastForceMag = 0;
    if (b.isMetallic && b.susceptibility > 0) {
      const dx = state.magnetX - b.x;
      const dy = state.magnetY - b.y;
      const distSq = dx * dx + dy * dy;
      const dist = Math.sqrt(distSq);

      if (dist <= state.rangePx && dist > 1) {
        const modeMult = isAttract ? b.attractMult : b.repelMult;
        const dirSign = isAttract ? 1 : -1;
        const forceMag =
          (state.strength * b.susceptibility * modeMult) /
          (distSq + state.softening);
        const accel = forceMag / b.mass;
        b.lastForceMag = accel;

        const nx = dx / dist;
        const ny = dy / dist;
        b.vx += nx * dirSign * accel * dt;
        b.vy += ny * dirSign * accel * dt;
      }
    }

    // Damping
    const damp = Math.exp(-1.6 * dt);
    b.vx *= damp;
    b.vy *= damp;

    const spd = Math.hypot(b.vx, b.vy);
    if (spd > b.maxSpeed && b.maxSpeed > 0) {
      b.vx = (b.vx / spd) * b.maxSpeed;
      b.vy = (b.vy / spd) * b.maxSpeed;
    }

    b.x += b.vx * dt;
    b.y += b.vy * dt;

    // Arena elastic wall bounce
    if (b.x < b.radius + 8) {
      b.x = b.radius + 8;
      b.vx = Math.abs(b.vx) * 0.72;
    } else if (b.x > state.width - b.radius - 8) {
      b.x = state.width - b.radius - 8;
      b.vx = -Math.abs(b.vx) * 0.72;
    }
    if (b.y < b.radius + 8) {
      b.y = b.radius + 8;
      b.vy = Math.abs(b.vy) * 0.72;
    } else if (b.y > state.height - b.radius - 8) {
      b.y = state.height - b.radius - 8;
      b.vy = -Math.abs(b.vy) * 0.72;
    }

    // Repel keeps a clean safety orbit around magnet core
    const mdx = b.x - state.magnetX;
    const mdy = b.y - state.magnetY;
    const mDist = Math.hypot(mdx, mdy);
    const minCoreDist = 26 + b.radius;
    if (mDist < minCoreDist && mDist > 0.01) {
      const nx = mdx / mDist;
      const ny = mdy / mDist;
      b.x = state.magnetX + nx * minCoreDist;
      b.y = state.magnetY + ny * minCoreDist;
      b.vx += nx * (isAttract ? 40 : 120);
      b.vy += ny * (isAttract ? 40 : 120);
    }
  }

  // Elastic body-to-body collisions to demonstrate metallic chain transfers
  for (let i = 0; i < state.bodies.length; i++) {
    for (let j = i + 1; j < state.bodies.length; j++) {
      const a = state.bodies[i];
      const b = state.bodies[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minD = a.radius + b.radius;
      if (dist < minD && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = minD - dist;
        const totalMass = a.mass + b.mass;
        a.x -= nx * overlap * (b.mass / totalMass);
        a.y -= ny * overlap * (b.mass / totalMass);
        b.x += nx * overlap * (a.mass / totalMass);
        b.y += ny * overlap * (a.mass / totalMass);

        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const velAlongNormal = rvx * nx + rvy * ny;
        if (velAlongNormal < 0) {
          const restitution = 0.82;
          const jImpulse =
            (-(1 + restitution) * velAlongNormal) /
            (1 / a.mass + 1 / b.mass);
          a.vx -= (jImpulse / a.mass) * nx;
          a.vy -= (jImpulse / a.mass) * ny;
          b.vx += (jImpulse / b.mass) * nx;
          b.vy += (jImpulse / b.mass) * ny;
          if (Math.abs(velAlongNormal) > 95) {
            state.chainCollisions += 1;
          }
        }
      }
    }
  }
}
