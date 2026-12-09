import * as THREE from 'three';

interface Particle {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  size: number;
  color: THREE.Color;
}

const MAX_PARTICLES = 280;
const _dummy = new THREE.Object3D();
const _zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);

export class EffectsSystem {
  private instanced: THREE.InstancedMesh;
  private particles: Particle[] = [];
  private cursor = 0;

  private shockwaveRing: THREE.Mesh;
  private shockwaveMat: THREE.MeshBasicMaterial;
  private shockwaveLife = 0;
  private shockwaveMaxLife = 0.42;

  constructor(scene: THREE.Scene) {
    const geo = new THREE.OctahedronGeometry(0.18, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
    });
    this.instanced = new THREE.InstancedMesh(geo, mat, MAX_PARTICLES);
    this.instanced.frustumCulled = false;
    this.instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const defaultColor = new THREE.Color(0x38bdf8);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.5,
        size: 1,
        color: new THREE.Color(0x38bdf8),
      });
      this.instanced.setMatrixAt(i, _zeroMat);
      this.instanced.setColorAt(i, defaultColor);
    }
    this.instanced.instanceMatrix.needsUpdate = true;
    if (this.instanced.instanceColor) this.instanced.instanceColor.needsUpdate = true;
    scene.add(this.instanced);

    // Repel / Energy Burst Shockwave Ring
    const ringGeo = new THREE.RingGeometry(0.6, 1.05, 36);
    this.shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.shockwaveRing = new THREE.Mesh(ringGeo, this.shockwaveMat);
    this.shockwaveRing.rotation.x = -Math.PI / 2;
    this.shockwaveRing.visible = false;
    scene.add(this.shockwaveRing);
  }

  public spawnBurst(
    x: number,
    y: number,
    z: number,
    colorHex: number | string,
    count = 10,
    speed = 7,
    size = 1.0
  ): void {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.cursor];
      this.cursor = (this.cursor + 1) % MAX_PARTICLES;

      p.active = true;
      p.pos.set(x, y, z);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const spd = speed * (0.4 + Math.random() * 0.8);
      p.vel.set(
        Math.sin(phi) * Math.cos(theta) * spd,
        Math.abs(Math.cos(phi)) * spd * 0.9 + 1.5,
        Math.sin(phi) * Math.sin(theta) * spd
      );
      p.maxLife = 0.28 + Math.random() * 0.35;
      p.life = p.maxLife;
      p.size = size * (0.7 + Math.random() * 0.6);
      p.color.set(colorHex);
      this.instanced.setColorAt(
        (this.cursor + MAX_PARTICLES - 1) % MAX_PARTICLES,
        p.color
      );
    }
    if (this.instanced.instanceColor) {
      this.instanced.instanceColor.needsUpdate = true;
    }
  }

  public spawnTrailParticle(
    x: number,
    y: number,
    z: number,
    colorHex: string,
    secondaryHex: string
  ): void {
    const p = this.particles[this.cursor];
    const idx = this.cursor;
    this.cursor = (this.cursor + 1) % MAX_PARTICLES;

    p.active = true;
    p.pos.set(x + (Math.random() - 0.5) * 0.7, y + Math.random() * 0.3, z + 0.4);
    p.vel.set((Math.random() - 0.5) * 1.4, 0.8 + Math.random() * 1.2, 2.5);
    p.maxLife = 0.32;
    p.life = p.maxLife;
    p.size = 0.75;
    p.color.set(Math.random() < 0.6 ? colorHex : secondaryHex);
    this.instanced.setColorAt(idx, p.color);
    if (this.instanced.instanceColor) {
      this.instanced.instanceColor.needsUpdate = true;
    }
  }

  public triggerShockwave(x: number, y: number, z: number, colorHex = 0xef4444): void {
    this.shockwaveRing.position.set(x, y + 0.35, z);
    this.shockwaveRing.scale.setScalar(1);
    this.shockwaveMat.color.setHex(colorHex);
    this.shockwaveMat.opacity = 0.88;
    this.shockwaveRing.visible = true;
    this.shockwaveLife = this.shockwaveMaxLife;
  }

  public shiftOriginZ(offsetZ: number): void {
    for (const p of this.particles) {
      if (p.active) p.pos.z += offsetZ;
    }
    if (this.shockwaveRing.visible) {
      this.shockwaveRing.position.z += offsetZ;
    }
  }

  public update(dt: number): void {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        this.instanced.setMatrixAt(i, _zeroMat);
        continue;
      }
      p.vel.y -= 12 * dt;
      p.pos.addScaledVector(p.vel, dt);

      const t = p.life / p.maxLife;
      _dummy.position.copy(p.pos);
      _dummy.rotation.set(t * 6, t * 4, 0);
      _dummy.scale.setScalar(p.size * t);
      _dummy.updateMatrix();
      this.instanced.setMatrixAt(i, _dummy.matrix);
    }
    this.instanced.instanceMatrix.needsUpdate = true;

    if (this.shockwaveLife > 0) {
      this.shockwaveLife -= dt;
      if (this.shockwaveLife <= 0) {
        this.shockwaveRing.visible = false;
      } else {
        const progress = 1 - this.shockwaveLife / this.shockwaveMaxLife;
        this.shockwaveRing.scale.setScalar(1 + progress * 11);
        this.shockwaveMat.opacity = (1 - progress) * 0.85;
      }
    }
  }

  public clear(): void {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles[i].active = false;
      this.instanced.setMatrixAt(i, _zeroMat);
    }
    this.instanced.instanceMatrix.needsUpdate = true;
    this.shockwaveRing.visible = false;
    this.shockwaveLife = 0;
  }

  public dispose(scene: THREE.Scene): void {
    scene.remove(this.instanced);
    scene.remove(this.shockwaveRing);
    this.instanced.geometry.dispose();
    (this.instanced.material as THREE.Material).dispose();
    this.shockwaveRing.geometry.dispose();
    this.shockwaveMat.dispose();
  }
}
