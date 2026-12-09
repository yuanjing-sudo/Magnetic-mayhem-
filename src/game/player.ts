import * as THREE from 'three';
import { Polarity } from './types';
import { SHOP_EFFECTS, SHOP_SKINS } from './saveManager';

export const LANE_WIDTH = 3.2;
export const LANE_X = [-LANE_WIDTH, 0, LANE_WIDTH];

export class PlayerMagnet {
  public readonly group: THREE.Group;
  private readonly bodyRig: THREE.Group;
  private readonly leftFoot: THREE.Mesh;
  private readonly rightFoot: THREE.Mesh;
  private readonly leftThruster: THREE.Mesh;
  private readonly rightThruster: THREE.Mesh;
  private readonly leftEye: THREE.Mesh;
  private readonly rightEye: THREE.Mesh;
  private readonly browLeft: THREE.Mesh;
  private readonly browRight: THREE.Mesh;
  private readonly coreGlow: THREE.Mesh;
  private readonly innerReactor: THREE.Mesh;
  private readonly leftTipGlow: THREE.Mesh;
  private readonly rightTipGlow: THREE.Mesh;
  private readonly shadowMesh: THREE.Mesh;
  private readonly shieldBubble: THREE.Mesh;
  private readonly auraGroup: THREE.Group;
  private readonly auraRings: THREE.Mesh[] = [];

  private northMat: THREE.MeshPhysicalMaterial;
  private southMat: THREE.MeshPhysicalMaterial;
  private yokeMat: THREE.MeshPhysicalMaterial;
  private coilMat: THREE.MeshStandardMaterial;
  private coreMat: THREE.MeshStandardMaterial;
  private eyeMat: THREE.MeshStandardMaterial;
  private auraMat: THREE.MeshBasicMaterial;
  private shieldMat: THREE.MeshBasicMaterial;

  // Kinematics
  public targetLane = 1;
  public pos = new THREE.Vector3(0, 0, 0);
  public velY = 0;
  public isGrounded = true;
  public isSliding = false;
  public slideTimer = 0;
  public polarity: Polarity = Polarity.ATTRACT;

  private runPhase = 0;
  private switchAnim = 0;
  private damageFlash = 0;
  private victoryTimer = 0;
  private auraStyle:
    | 'rings'
    | 'arcs'
    | 'vortex'
    | 'grid'
    | 'helix'
    | 'nova'
    | 'prism'
    | 'eclipse' = 'rings';

  constructor(contactShadowTex: THREE.Texture) {
    this.group = new THREE.Group();
    this.bodyRig = new THREE.Group();
    this.group.add(this.bodyRig);

    this.northMat = new THREE.MeshPhysicalMaterial({
      color: 0xef4444,
      metalness: 0.72,
      roughness: 0.24,
      clearcoat: 0.45,
    });
    this.southMat = new THREE.MeshPhysicalMaterial({
      color: 0x2563eb,
      metalness: 0.72,
      roughness: 0.24,
      clearcoat: 0.45,
    });
    this.yokeMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.14,
      anisotropy: 0.7,
    });
    this.coilMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.88,
      roughness: 0.28,
    });
    this.coreMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.6,
      metalness: 0.2,
      roughness: 0.2,
    });
    this.eyeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xe0f2fe,
      emissiveIntensity: 1.3,
      roughness: 0.1,
    });

    // 1. Horseshoe Magnet Yoke
    const yokeGeo = new THREE.CylinderGeometry(0.64, 0.64, 0.5, 24, 1, false, 0, Math.PI);
    yokeGeo.rotateZ(Math.PI);
    yokeGeo.rotateY(Math.PI / 2);
    const yoke = new THREE.Mesh(yokeGeo, this.yokeMat);
    yoke.position.set(0, 0.85, 0);
    yoke.castShadow = true;
    this.bodyRig.add(yoke);

    // 2. North & South Magnet Arms
    const armGeo = new THREE.BoxGeometry(0.42, 0.96, 0.52);
    const leftArm = new THREE.Mesh(armGeo, this.northMat);
    leftArm.position.set(-0.44, 1.33, 0);
    leftArm.castShadow = true;
    this.bodyRig.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, this.southMat);
    rightArm.position.set(0.44, 1.33, 0);
    rightArm.castShadow = true;
    this.bodyRig.add(rightArm);

    // 3. Copper Induction Coil Rings wrapped around both poles
    const coilGeo = new THREE.TorusGeometry(0.32, 0.045, 8, 18);
    coilGeo.rotateX(Math.PI / 2);
    for (const cy of [1.18, 1.48]) {
      const cL = new THREE.Mesh(coilGeo, this.coilMat);
      cL.position.set(-0.44, cy, 0);
      const cR = new THREE.Mesh(coilGeo, this.coilMat);
      cR.position.set(0.44, cy, 0);
      this.bodyRig.add(cL, cR);
    }

    // 4. Metallic Pole Tips + Glowing Emitter Caps
    const tipGeo = new THREE.BoxGeometry(0.46, 0.26, 0.54);
    const leftTip = new THREE.Mesh(tipGeo, this.yokeMat);
    leftTip.position.set(-0.44, 1.9, 0);
    leftTip.castShadow = true;
    this.bodyRig.add(leftTip);

    const rightTip = new THREE.Mesh(tipGeo, this.yokeMat);
    rightTip.position.set(0.44, 1.9, 0);
    rightTip.castShadow = true;
    this.bodyRig.add(rightTip);

    const tipGlowGeo = new THREE.BoxGeometry(0.36, 0.08, 0.44);
    this.leftTipGlow = new THREE.Mesh(tipGlowGeo, this.coreMat);
    this.leftTipGlow.position.set(-0.44, 2.06, 0);
    this.rightTipGlow = new THREE.Mesh(tipGlowGeo, this.coreMat);
    this.rightTipGlow.position.set(0.44, 2.06, 0);
    this.bodyRig.add(this.leftTipGlow, this.rightTipGlow);

    // 5. Central Chest Flux Core & Inner Reactor
    const coreGeo = new THREE.TorusGeometry(0.25, 0.06, 10, 24);
    this.coreGlow = new THREE.Mesh(coreGeo, this.coreMat);
    this.coreGlow.position.set(0, 1.18, 0);
    this.bodyRig.add(this.coreGlow);

    const reactorGeo = new THREE.OctahedronGeometry(0.16, 0);
    this.innerReactor = new THREE.Mesh(reactorGeo, this.coreMat);
    this.innerReactor.position.set(0, 1.18, 0);
    this.bodyRig.add(this.innerReactor);

    // 6. Visor, Expressive Eyes & Animated Brows
    const visorGeo = new THREE.BoxGeometry(0.78, 0.3, 0.16);
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.35,
      roughness: 0.45,
    });
    const visor = new THREE.Mesh(visorGeo, visorMat);
    visor.position.set(0, 1.05, -0.27);
    this.bodyRig.add(visor);

    const eyeGeo = new THREE.SphereGeometry(0.085, 12, 12);
    this.leftEye = new THREE.Mesh(eyeGeo, this.eyeMat);
    this.leftEye.position.set(-0.18, 1.05, -0.34);
    this.rightEye = new THREE.Mesh(eyeGeo, this.eyeMat);
    this.rightEye.position.set(0.18, 1.05, -0.34);
    this.bodyRig.add(this.leftEye, this.rightEye);

    const browGeo = new THREE.BoxGeometry(0.18, 0.045, 0.06);
    this.browLeft = new THREE.Mesh(browGeo, this.yokeMat);
    this.browLeft.position.set(-0.18, 1.17, -0.35);
    this.browRight = new THREE.Mesh(browGeo, this.yokeMat);
    this.browRight.position.set(0.18, 1.17, -0.35);
    this.bodyRig.add(this.browLeft, this.browRight);

    // 7. Articulated Magnetic Hover-Boots & Rear Thrusters
    const footGeo = new THREE.BoxGeometry(0.32, 0.24, 0.5);
    const footMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.6,
      roughness: 0.35,
    });
    this.leftFoot = new THREE.Mesh(footGeo, footMat);
    this.leftFoot.position.set(-0.28, 0.14, 0);
    this.leftFoot.castShadow = true;
    this.rightFoot = new THREE.Mesh(footGeo, footMat);
    this.rightFoot.position.set(0.28, 0.14, 0);
    this.rightFoot.castShadow = true;
    this.bodyRig.add(this.leftFoot, this.rightFoot);

    const thrustGeo = new THREE.CylinderGeometry(0.11, 0.16, 0.22, 10);
    thrustGeo.rotateX(Math.PI / 2);
    this.leftThruster = new THREE.Mesh(thrustGeo, this.coreMat);
    this.leftThruster.position.set(-0.28, 0.72, 0.34);
    this.rightThruster = new THREE.Mesh(thrustGeo, this.coreMat);
    this.rightThruster.position.set(0.28, 0.72, 0.34);
    this.bodyRig.add(this.leftThruster, this.rightThruster);

    // 8. Ground Contact Shadow
    const shadowGeo = new THREE.PlaneGeometry(2.0, 2.0);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.62,
    });
    this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowMesh.rotation.x = -Math.PI / 2;
    this.shadowMesh.position.y = 0.03;
    this.group.add(this.shadowMesh);

    // 9. Shield Sphere
    const shieldGeo = new THREE.SphereGeometry(1.42, 24, 18);
    this.shieldMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
      wireframe: true,
    });
    this.shieldBubble = new THREE.Mesh(shieldGeo, this.shieldMat);
    this.shieldBubble.position.y = 1.12;
    this.shieldBubble.visible = false;
    this.group.add(this.shieldBubble);

    // 10. Magnetic Aura Rings
    this.auraGroup = new THREE.Group();
    this.auraGroup.position.y = 1.05;
    this.group.add(this.auraGroup);

    this.auraMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    for (let i = 0; i < 4; i++) {
      const rGeo = new THREE.RingGeometry(0.88 + i * 0.38, 0.96 + i * 0.38, 32);
      const rMesh = new THREE.Mesh(rGeo, this.auraMat);
      rMesh.rotation.x = Math.PI / 2;
      this.auraRings.push(rMesh);
      this.auraGroup.add(rMesh);
    }
  }

  public applySkin(skinId: string, effectId: string): void {
    const skin = SHOP_SKINS.find((s) => s.id === skinId) || SHOP_SKINS[0];
    this.northMat.color.setHex(skin.northColor);
    this.northMat.metalness = skin.metalness;
    this.northMat.roughness = skin.roughness;

    this.southMat.color.setHex(skin.southColor);
    this.southMat.metalness = skin.metalness;
    this.southMat.roughness = skin.roughness;

    this.yokeMat.color.setHex(skin.yokeColor);
    this.coreMat.color.setHex(skin.accentColor);
    this.coreMat.emissive.setHex(skin.accentColor);

    const eff = SHOP_EFFECTS.find((e) => e.id === effectId) || SHOP_EFFECTS[0];
    this.auraStyle = eff.style;
  }

  public reset(): void {
    this.targetLane = 1;
    this.pos.set(0, 0, 0);
    this.velY = 0;
    this.isGrounded = true;
    this.isSliding = false;
    this.slideTimer = 0;
    this.polarity = Polarity.ATTRACT;
    this.damageFlash = 0;
    this.victoryTimer = 0;
    this.group.position.copy(this.pos);
    this.bodyRig.scale.set(1, 1, 1);
    this.bodyRig.rotation.set(0, 0, 0);
    this.updatePolarityVisuals();
  }

  public moveLeft(): void {
    if (this.targetLane > 0) this.targetLane--;
  }

  public moveRight(): void {
    if (this.targetLane < 2) this.targetLane++;
  }

  public jump(lowGravity: boolean): boolean {
    if (!this.isGrounded) return false;
    this.isGrounded = false;
    this.isSliding = false;
    this.slideTimer = 0;
    this.velY = lowGravity ? 14.5 : 13.8;
    return true;
  }

  public slide(): void {
    if (!this.isGrounded) {
      this.velY = Math.min(this.velY, -18);
      return;
    }
    this.isSliding = true;
    this.slideTimer = 0.62;
  }

  public setPolarity(p: Polarity): void {
    if (this.polarity !== p) {
      this.polarity = p;
      this.switchAnim = 1.0;
      this.updatePolarityVisuals();
    }
  }

  public triggerDamage(): void {
    this.damageFlash = 0.75;
  }

  public triggerVictory(): void {
    this.victoryTimer = 1.2;
  }

  private updatePolarityVisuals(): void {
    const isAttract = this.polarity === Polarity.ATTRACT;
    const color = isAttract ? 0x38bdf8 : 0xef4444;
    this.coreMat.color.setHex(color);
    this.coreMat.emissive.setHex(color);
    this.auraMat.color.setHex(color);
    this.eyeMat.emissive.setHex(isAttract ? 0x7dd3fc : 0xfca5a5);
  }

  public getColliderHalfHeight(): number {
    return this.isSliding ? 0.48 : 0.95;
  }

  public getColliderCenterY(): number {
    return this.pos.y + (this.isSliding ? 0.5 : 1.0);
  }

  public update(
    dt: number,
    forwardSpeed: number,
    lowGravity: boolean,
    hasShield: boolean,
    isInvincible: boolean,
    supercharged: boolean,
    isMenuPreview: boolean
  ): void {
    const targetX = LANE_X[this.targetLane];
    const prevX = this.pos.x;
    this.pos.x = THREE.MathUtils.damp(this.pos.x, targetX, 15, dt);
    const lateralVel = (this.pos.x - prevX) / Math.max(dt, 0.001);

    if (!isMenuPreview) {
      this.pos.z -= forwardSpeed * dt;
    }

    const gravity = lowGravity ? -20 : -36;
    if (!this.isGrounded) {
      this.velY += gravity * dt;
      this.pos.y += this.velY * dt;
      if (this.pos.y <= 0) {
        this.pos.y = 0;
        this.velY = 0;
        this.isGrounded = true;
      }
    }

    if (this.isSliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) {
        this.isSliding = false;
      }
    }

    this.group.position.copy(this.pos);

    this.shadowMesh.position.y = -this.pos.y + 0.03;
    const shadowScale = Math.max(0.4, 1 - this.pos.y * 0.14);
    this.shadowMesh.scale.setScalar(shadowScale);

    this.runPhase += dt * (isMenuPreview ? 7 : Math.max(8, forwardSpeed * 0.52));
    const bob =
      this.isGrounded && !this.isSliding
        ? Math.abs(Math.sin(this.runPhase)) * 0.14
        : 0;

    const targetScaleY = this.isSliding ? 0.52 : 1.0;
    const targetScaleX = this.isSliding ? 1.2 : 1.0;
    this.bodyRig.scale.y = THREE.MathUtils.damp(this.bodyRig.scale.y, targetScaleY, 18, dt);
    this.bodyRig.scale.x = THREE.MathUtils.damp(this.bodyRig.scale.x, targetScaleX, 18, dt);

    const targetPitch = this.isSliding ? -0.45 : !this.isGrounded ? 0.18 : -0.08;
    this.bodyRig.rotation.x = THREE.MathUtils.damp(this.bodyRig.rotation.x, targetPitch, 14, dt);
    this.bodyRig.rotation.z = THREE.MathUtils.damp(
      this.bodyRig.rotation.z,
      THREE.MathUtils.clamp(-lateralVel * 0.035, -0.35, 0.35),
      14,
      dt
    );

    if (this.victoryTimer > 0) {
      this.victoryTimer -= dt;
      this.bodyRig.rotation.y += dt * 10;
    } else {
      this.bodyRig.rotation.y = THREE.MathUtils.damp(this.bodyRig.rotation.y, 0, 12, dt);
    }

    this.bodyRig.position.y = bob;

    if (this.isGrounded && !this.isSliding) {
      this.leftFoot.position.z = Math.sin(this.runPhase) * 0.28;
      this.leftFoot.position.y = 0.14 + Math.max(0, Math.cos(this.runPhase)) * 0.12;
      this.rightFoot.position.z = -Math.sin(this.runPhase) * 0.28;
      this.rightFoot.position.y = 0.14 + Math.max(0, -Math.cos(this.runPhase)) * 0.12;
    } else {
      this.leftFoot.position.set(-0.28, 0.18, 0.1);
      this.rightFoot.position.set(0.28, 0.18, -0.1);
    }

    const isAttract = this.polarity === Polarity.ATTRACT;
    const eyeScaleY = isAttract ? 1.25 : 0.65;
    this.leftEye.scale.y = THREE.MathUtils.damp(this.leftEye.scale.y, eyeScaleY, 15, dt);
    this.rightEye.scale.y = THREE.MathUtils.damp(this.rightEye.scale.y, eyeScaleY, 15, dt);
    const browTilt = isAttract ? 0.18 : -0.28;
    this.browLeft.rotation.z = THREE.MathUtils.damp(this.browLeft.rotation.z, browTilt, 15, dt);
    this.browRight.rotation.z = THREE.MathUtils.damp(this.browRight.rotation.z, -browTilt, 15, dt);

    // Reactor spin
    this.coreGlow.rotation.z += dt * (isAttract ? 4 : -7);
    this.innerReactor.rotation.y += dt * (isAttract ? 6 : -9);
    this.innerReactor.rotation.x += dt * 3;
    const thrustScale = 0.9 + 0.25 * Math.sin(this.runPhase * 2);
    this.leftThruster.scale.setScalar(thrustScale);
    this.rightThruster.scale.setScalar(thrustScale);

    if (this.switchAnim > 0) {
      this.switchAnim = Math.max(0, this.switchAnim - dt * 5);
      const kick = 1 + this.switchAnim * 0.35;
      this.coreGlow.scale.setScalar(kick);
      this.leftTipGlow.scale.setScalar(kick);
      this.rightTipGlow.scale.setScalar(kick);
    } else {
      this.coreGlow.scale.setScalar(1);
      this.leftTipGlow.scale.setScalar(1);
      this.rightTipGlow.scale.setScalar(1);
    }

    if (this.damageFlash > 0) {
      this.damageFlash = Math.max(0, this.damageFlash - dt);
      this.group.visible = Math.floor(this.damageFlash * 20) % 2 === 0;
    } else {
      this.group.visible = true;
    }

    this.shieldBubble.visible = hasShield || isInvincible;
    if (this.shieldBubble.visible) {
      this.shieldBubble.rotation.y += dt * 2.5;
      this.shieldMat.color.setHex(isInvincible ? 0xfacc15 : 0x38bdf8);
      this.shieldMat.opacity = isInvincible ? 0.36 : 0.24;
    }

    const auraScaleBoost = supercharged ? 1.48 : 1.0;
    this.auraMat.opacity = supercharged ? 0.65 : 0.38;

    this.auraRings.forEach((ring, idx) => {
      const cycle = ((this.runPhase * 0.16 + idx * 0.25) % 1 + 1) % 1;
      const t = isAttract ? 1 - cycle : cycle;
      const scale = (0.45 + t * 1.15) * auraScaleBoost;
      ring.scale.setScalar(scale);

      if (this.auraStyle === 'arcs') {
        ring.rotation.x = Math.PI / 2 + Math.sin(this.runPhase * 0.4 + idx) * 0.55;
        ring.rotation.y += dt * 4 * (idx % 2 === 0 ? 1 : -1);
      } else if (this.auraStyle === 'vortex') {
        ring.rotation.x = Math.PI / 3;
        ring.rotation.z += dt * 5;
      } else if (this.auraStyle === 'grid') {
        ring.rotation.x = Math.PI / 2;
        ring.rotation.z = idx * 0.78 + this.runPhase * 0.25;
      } else if (this.auraStyle === 'helix') {
        ring.rotation.x = idx % 2 === 0 ? Math.PI / 4 : -Math.PI / 4;
        ring.rotation.y += dt * 5.5;
      } else if (this.auraStyle === 'nova') {
        ring.rotation.x = Math.PI / 2;
        ring.scale.setScalar(scale * 1.25);
      } else if (this.auraStyle === 'prism') {
        ring.rotation.set(idx * 0.6, this.runPhase * 0.3, idx * 0.9);
      } else if (this.auraStyle === 'eclipse') {
        ring.rotation.x = 0.2;
        ring.rotation.z += dt * (idx + 1) * 1.5;
      } else {
        ring.rotation.x = Math.PI / 2;
        ring.rotation.y = 0;
      }
    });
  }
}
