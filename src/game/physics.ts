import * as THREE from 'three';
import { Polarity } from './types';

export interface MagneticBody {
  id: number;
  active: boolean;
  isMetallic: boolean;
  kind: 'collectible' | 'obstacle' | 'enemy' | 'projectile';
  mass: number;
  susceptibility: number;
  attractMult: number;
  repelMult: number;
  collisionRadius: number;
  maxSpeed: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  affectedByGravity: boolean;
  wasRepelled: boolean;
  repelCooldown: number;
  groundedY: number;
  mesh: THREE.Object3D;
}

export interface MagneticFieldConfig {
  polarity: Polarity;
  range: number;
  strength: number;
  softeningFactor: number;
  chaosMultiplier: number;
  lowGravity: boolean;
  coinMagnetActive: boolean;
}

const _delta = new THREE.Vector3();
const _dir = new THREE.Vector3();

/**
 * Real-time inverse-square magnetic physics solver:
 * Force = (MagneticStrength * ObjectSusceptibility) / (Distance^2 + SofteningFactor)
 * Non-metallic objects remain strictly unaffected by magnetic polarity.
 */
export function updateMagneticBodyPhysics(
  body: MagneticBody,
  playerPos: THREE.Vector3,
  field: MagneticFieldConfig,
  dt: number,
  isCoinLike: boolean
): { enteredRepel: boolean } {
  let enteredRepel = false;
  if (!body.active) return { enteredRepel };

  if (body.repelCooldown > 0) {
    body.repelCooldown = Math.max(0, body.repelCooldown - dt);
  }

  // Vector from body to player center
  _delta.set(
    playerPos.x - body.position.x,
    playerPos.y + 1.0 - body.position.y,
    playerPos.z - body.position.z
  );
  const distSq = _delta.lengthSq();
  const dist = Math.sqrt(distSq);

  const effectiveRange =
    isCoinLike && field.coinMagnetActive
      ? Math.max(field.range * 1.45, 22)
      : field.range;

  if (body.isMetallic && dist <= effectiveRange && dist > 0.05) {
    _dir.copy(_delta).divideScalar(dist);

    // Determine effective polarity (Coin Magnet auto-pulls coins regardless of repel mode!)
    const effectivePolarity =
      isCoinLike && field.coinMagnetActive ? Polarity.ATTRACT : field.polarity;

    const polarityMult =
      effectivePolarity === Polarity.ATTRACT ? body.attractMult : -body.repelMult;

    if (polarityMult !== 0) {
      const rawForce =
        (field.strength * field.chaosMultiplier * body.susceptibility) /
        (distSq + field.softeningFactor);
      const clampedForce = Math.min(rawForce, 260);
      const accel = (clampedForce / Math.max(0.25, body.mass)) * polarityMult;

      body.velocity.addScaledVector(_dir, accel * dt);

      if (effectivePolarity === Polarity.REPEL && body.repelCooldown <= 0) {
        if (!body.wasRepelled) {
          enteredRepel = true;
        }
        body.wasRepelled = true;
        body.repelCooldown = 0.25;
      }
    }
  }

  // Gravity & Air/Ground Damping
  if (body.affectedByGravity && body.position.y > body.groundedY) {
    const g = field.lowGravity ? -11 : -26;
    body.velocity.y += g * dt;
  }

  // Exponential friction damping so velocities stabilize naturally
  const dampFactor = Math.exp(-dt * (body.position.y <= body.groundedY + 0.05 ? 4.2 : 1.5));
  body.velocity.x *= dampFactor;
  body.velocity.z *= dampFactor;
  if (!body.affectedByGravity) {
    body.velocity.y *= dampFactor;
  }

  // Clamp max velocity
  const speedSq = body.velocity.lengthSq();
  if (speedSq > body.maxSpeed * body.maxSpeed) {
    body.velocity.multiplyScalar(body.maxSpeed / Math.sqrt(speedSq));
  }

  // Integrate position
  body.position.addScaledVector(body.velocity, dt);

  // Floor bounce & clamping
  if (body.position.y < body.groundedY) {
    body.position.y = body.groundedY;
    if (body.velocity.y < -1.5) {
      body.velocity.y = -body.velocity.y * 0.42;
    } else {
      body.velocity.y = 0;
    }
  }

  // Keep lateral bounds roughly near track unless violently flung
  if (body.kind !== 'collectible') {
    body.position.x = THREE.MathUtils.clamp(body.position.x, -9.5, 9.5);
  }

  body.mesh.position.copy(body.position);
  return { enteredRepel };
}
