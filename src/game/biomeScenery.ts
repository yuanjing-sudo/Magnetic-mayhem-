import * as THREE from 'three';
import { BiomeDefinition } from './environment';
import { SharedAssets } from './proceduralMaterials';
import { buildBiomeSecondaryLandmark } from './sceneryLandmarks';

export interface BiomePropSlot {
  root: THREE.Group;
  animatedParts: THREE.Object3D[];
}

export interface ChunkSceneryBundle {
  slots: BiomePropSlot[];
  archGroup: THREE.Group;
  archAnimatedParts: THREE.Object3D[];
  primaryMat: THREE.MeshStandardMaterial;
  secondaryMat: THREE.MeshStandardMaterial;
  accentMat: THREE.MeshStandardMaterial;
  currentStyle: string;
}

const AMBIENT_COUNT = 160;
const _ambDummy = new THREE.Object3D();
const _ambColor = new THREE.Color();

export class BiomeAmbientParticles {
  private mesh: THREE.InstancedMesh;
  private offsets: Float32Array;
  private speeds: Float32Array;
  private phases: Float32Array;

  constructor(scene: THREE.Scene) {
    const geo = new THREE.OctahedronGeometry(0.11, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, AMBIENT_COUNT);
    this.mesh.frustumCulled = false;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    this.offsets = new Float32Array(AMBIENT_COUNT * 3);
    this.speeds = new Float32Array(AMBIENT_COUNT * 3);
    this.phases = new Float32Array(AMBIENT_COUNT);

    for (let i = 0; i < AMBIENT_COUNT; i++) {
      this.offsets[i * 3] = (Math.random() - 0.5) * 44;
      this.offsets[i * 3 + 1] = 0.5 + Math.random() * 14;
      this.offsets[i * 3 + 2] = -Math.random() * 110 + 10;

      this.speeds[i * 3] = (Math.random() - 0.5) * 1.5;
      this.speeds[i * 3 + 1] = (Math.random() - 0.5) * 2.0;
      this.speeds[i * 3 + 2] = (Math.random() - 0.5) * 2.0;
      this.phases[i] = Math.random() * Math.PI * 2;
    }

    scene.add(this.mesh);
  }

  public update(dt: number, playerZ: number, biome: BiomeDefinition): void {
    const style = biome.decorStyle;
    const isRising = style === 'volcano' || style === 'jungle' || style === 'temple';
    const isFalling = style === 'ice' || style === 'city' || style === 'cyber';

    _ambColor.setHex(biome.railGlow);
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const ix = i * 3;
      this.phases[i] += dt * 2.2;

      if (isRising) {
        this.offsets[ix + 1] += (2.4 + Math.abs(this.speeds[ix + 1])) * dt;
        if (this.offsets[ix + 1] > 16) this.offsets[ix + 1] = 0.3;
      } else if (isFalling) {
        this.offsets[ix + 1] -= (2.8 + Math.abs(this.speeds[ix + 1])) * dt;
        if (this.offsets[ix + 1] < 0.2) this.offsets[ix + 1] = 16;
      } else {
        this.offsets[ix + 1] += Math.sin(this.phases[i]) * 0.9 * dt;
      }

      this.offsets[ix] += Math.cos(this.phases[i] * 0.7) * 0.6 * dt;
      this.offsets[ix + 2] += this.speeds[ix + 2] * dt;

      // Wrap relative to player Z window [playerZ - 115, playerZ + 12]
      const relZ = this.offsets[ix + 2] - playerZ;
      if (relZ > 12) this.offsets[ix + 2] -= 125;
      else if (relZ < -115) this.offsets[ix + 2] += 125;

      _ambDummy.position.set(
        this.offsets[ix],
        this.offsets[ix + 1],
        this.offsets[ix + 2]
      );
      _ambDummy.rotation.set(this.phases[i], this.phases[i] * 0.6, 0);

      if (style === 'city' || style === 'cyber') {
        _ambDummy.scale.set(0.35, 2.2, 0.35);
      } else if (style === 'sky') {
        _ambDummy.scale.set(2.2, 0.6, 2.2);
      } else {
        const s = 0.7 + 0.5 * Math.sin(this.phases[i]);
        _ambDummy.scale.setScalar(s);
      }

      _ambDummy.updateMatrix();
      this.mesh.setMatrixAt(i, _ambDummy.matrix);
      this.mesh.setColorAt(i, _ambColor);
    }

    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  public shiftOriginZ(offsetZ: number): void {
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      this.offsets[i * 3 + 2] += offsetZ;
    }
  }

  public dispose(scene: THREE.Scene): void {
    scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

function clearGroupChildren(g: THREE.Group): void {
  while (g.children.length > 0) {
    g.remove(g.children[0]);
  }
}

export function createChunkSceneryBundle(
  parentGroup: THREE.Group,
  biome: BiomeDefinition
): ChunkSceneryBundle {
  const primaryMat = new THREE.MeshStandardMaterial({
    color: biome.decorPrimary,
    roughness: 0.72,
    metalness: 0.28,
  });
  const secondaryMat = new THREE.MeshStandardMaterial({
    color: biome.trackTint,
    roughness: 0.52,
    metalness: 0.58,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: biome.decorSecondary,
    emissive: biome.decorSecondary,
    emissiveIntensity: 0.95,
    roughness: 0.25,
  });

  const slots: BiomePropSlot[] = [];
  for (let i = 0; i < 6; i++) {
    const root = new THREE.Group();
    parentGroup.add(root);
    slots.push({ root, animatedParts: [] });
  }

  const archGroup = new THREE.Group();
  parentGroup.add(archGroup);

  return {
    slots,
    archGroup,
    archAnimatedParts: [],
    primaryMat,
    secondaryMat,
    accentMat,
    currentStyle: '',
  };
}

export function rebuildChunkSceneryForBiome(
  bundle: ChunkSceneryBundle,
  biome: BiomeDefinition,
  assets: SharedAssets,
  rng: () => number,
  chunkLength: number
): void {
  bundle.primaryMat.color.setHex(biome.decorPrimary);
  bundle.secondaryMat.color.setHex(biome.trackTint);
  bundle.accentMat.color.setHex(biome.decorSecondary);
  bundle.accentMat.emissive.setHex(biome.decorSecondary);

  const style = biome.decorStyle;
  bundle.currentStyle = style;

  for (let i = 0; i < bundle.slots.length; i++) {
    const slot = bundle.slots[i];
    clearGroupChildren(slot.root);
    slot.animatedParts.length = 0;

    const side = i % 2 === 0 ? -1 : 1;
    const zLocal = -chunkLength / 2 + 6 + Math.floor(i / 2) * (chunkLength / 3);
    const xPos = side * (9.5 + rng() * 6.5);
    slot.root.position.set(xPos, -0.5, zLocal);
    slot.root.rotation.set(0, 0, 0);

    switch (style) {
      case 'city':
        buildCityTower(slot, assets, bundle, rng, side);
        break;
      case 'factory':
        buildFactoryRig(slot, assets, bundle, rng, side);
        break;
      case 'crystals':
        buildCrystalCluster(slot, assets, bundle, rng);
        break;
      case 'space':
        buildSpaceArray(slot, assets, bundle, rng, side);
        break;
      case 'volcano':
        buildVolcanicSmelter(slot, assets, bundle, rng);
        break;
      case 'ice':
        buildGlacierSpire(slot, assets, bundle, rng);
        break;
      case 'cyber':
        buildCyberPylon(slot, assets, bundle, rng, side);
        break;
      case 'jungle':
        buildAlienTree(slot, assets, bundle, rng);
        break;
      case 'sky':
        buildFloatingPlatform(slot, assets, bundle, rng);
        break;
      case 'temple':
        buildClockworkObelisk(slot, assets, bundle, rng);
        break;
    }
  }

  // Overhead Biome Archway or Secondary Landmark every chunk
  clearGroupChildren(bundle.archGroup);
  bundle.archAnimatedParts.length = 0;
  if (rng() < 0.5) {
    buildBiomeSecondaryLandmark(
      bundle.archGroup,
      bundle.archAnimatedParts,
      style,
      assets,
      bundle,
      rng
    );
  } else {
    buildBiomeOverheadArch(bundle.archGroup, style, assets, bundle, rng);
  }
}

function buildCityTower(
  slot: BiomePropSlot,
  assets: SharedAssets,
  b: ChunkSceneryBundle,
  rng: () => number,
  side: number
): void {
  const h = 10 + rng() * 14;
  const w = 2.6 + rng() * 1.8;

  const base = new THREE.Mesh(assets.boxUnit, b.secondaryMat);
  base.scale.set(w + 0.6, 2.2, w + 0.6);
  base.position.y = 1.1;

  const tower = new THREE.Mesh(assets.boxUnit, b.primaryMat);
  tower.scale.set(w, h, w);
  tower.position.y = h * 0.5 + 1.5;

  // Vertical neon window strips facing track
  const strip1 = new THREE.Mesh(assets.boxUnit, b.accentMat);
  strip1.scale.set(0.22, h * 0.85, 0.25);
  strip1.position.set(-side * (w * 0.51), h * 0.52 + 1.5, -w * 0.25);

  const strip2 = new THREE.Mesh(assets.boxUnit, b.accentMat);
  strip2.scale.set(0.22, h * 0.85, 0.25);
  strip2.position.set(-side * (w * 0.51), h * 0.52 + 1.5, w * 0.25);

  const crown = new THREE.Mesh(assets.boxUnit, b.accentMat);
  crown.scale.set(w * 0.8, 0.45, w * 0.8);
  crown.position.y = h + 1.8;

  const spire = new THREE.Mesh(assets.cylUnit, b.secondaryMat);
  spire.scale.set(0.18, 3.6, 0.18);
  spire.position.y = h + 3.6;

  slot.root.add(base, tower, strip1, strip2, crown, spire);
}

function buildFactoryRig(
  slot: BiomePropSlot,
  assets: SharedAssets,
  b: ChunkSceneryBundle,
  rng: () => number,
  side: number
): void {
  const h = 8 + rng() * 6;
  const stanchion = new THREE.Mesh(assets.boxUnit, b.primaryMat);
  stanchion.scale.set(2.2, h, 2.2);
  stanchion.position.y = h * 0.5;

  const craneArm = new THREE.Mesh(assets.boxUnit, assets.hazardMetalMat);
  craneArm.scale.set(5.2, 0.9, 1.1);
  craneArm.position.set(-side * 1.8, h - 0.6, 0);

  const smokestack = new THREE.Mesh(assets.cylUnit, b.secondaryMat);
  smokestack.scale.set(1.2, h + 3, 1.2);
  smokestack.position.set(side * 1.1, (h + 3) * 0.5, 0);

  const furnaceGlow = new THREE.Mesh(assets.torusUnit, b.accentMat);
  furnaceGlow.scale.setScalar(1.3);
  furnaceGlow.rotation.x = Math.PI / 2;
  furnaceGlow.position.set(side * 1.1, h + 2.8, 0);

  const turbine = new THREE.Mesh(assets.octaUnit, assets.chromeMat);
  turbine.scale.setScalar(1.3);
  turbine.position.set(-side * 3.5, h - 1.5, 0);
  slot.animatedParts.push(turbine);

  slot.root.add(stanchion, craneArm, smokestack, furnaceGlow, turbine);
}

function buildCrystalCluster(
  slot: BiomePropSlot,
  assets: SharedAssets,
  b: ChunkSceneryBundle,
  rng: () => number
): void {
  const plinth = new THREE.Mesh(assets.octaUnit, b.secondaryMat);
  plinth.scale.set(4.5, 2.0, 4.5);
  plinth.position.y = 0.6;
  slot.root.add(plinth);

  const shards = 4 + Math.floor(rng() * 3);
  for (let k = 0; k < shards; k++) {
    const h = 4.5 + rng() * 9;
    const mat = k % 2 === 0 ? b.primaryMat : b.accentMat;
    const shard = new THREE.Mesh(assets.hexUnit, mat);
    shard.scale.set(0.9 + rng() * 0.9, h, 0.9 + rng() * 0.9);
    shard.position.set((rng() - 0.5) * 2.4, h * 0.45, (rng() - 0.5) * 2.4);
    shard.rotation.set((rng() - 0.5) * 0.45, rng() * Math.PI, (rng() - 0.5) * 0.45);

    const tip = new THREE.Mesh(assets.coneUnit, b.accentMat);
    tip.scale.set(shard.scale.x, 1.8, shard.scale.z);
    tip.position.copy(shard.position);
    tip.position.y += h * 0.5 + 0.6;
    tip.rotation.copy(shard.rotation);

    slot.root.add(shard, tip);
  }
}

function buildSpaceArray(
  slot: BiomePropSlot,
  assets: SharedAssets,
  b: ChunkSceneryBundle,
  rng: () => number,
  side: number
): void {
  const yCenter = 3.5 + rng() * 5.5;
  const hub = new THREE.Mesh(assets.cylUnit, b.secondaryMat);
  hub.scale.set(1.6, 5.5, 1.6);
  hub.position.y = yCenter;

  const wing = new THREE.Mesh(assets.boxUnit, b.primaryMat);
  wing.scale.set(6.2, 0.16, 2.2);
  wing.position.set(side * 1.4, yCenter + 1.2, 0);

  const wingTrim = new THREE.Mesh(assets.boxUnit, b.accentMat);
  wingTrim.scale.set(6.4, 0.2, 0.28);
  wingTrim.position.set(side * 1.4, yCenter + 1.2, 0);

  const radarRing = new THREE.Mesh(assets.torusUnit, b.accentMat);
  radarRing.scale.setScalar(2.4);
  radarRing.position.set(-side * 0.8, yCenter + 2.8, 0);
  slot.animatedParts.push(radarRing);

  const beacon = new THREE.Mesh(assets.sphereUnit, assets.enemyRedEyeMat);
  beacon.scale.setScalar(0.55);
  beacon.position.y = yCenter + 3.1;

  slot.root.add(hub, wing, wingTrim, radarRing, beacon);
}

function buildVolcanicSmelter(
  slot: BiomePropSlot,
  assets: SharedAssets,
  b: ChunkSceneryBundle,
  rng: () => number
): void {
  const h = 7 + rng() * 8;
  const spire = new THREE.Mesh(assets.coneUnit, b.primaryMat);
  spire.scale.set(4.5, h, 4.5);
  spire.position.y = h * 0.5;

  const caldera = new THREE.Mesh(assets.cylUnit, assets.lavaMat);
  caldera.scale.set(1.6, 1.0, 1.6);
  caldera.position.y = h * 0.82;

  const strut = new THREE.Mesh(assets.boxUnit, assets.rustMetalMat);
  strut.scale.set(2.4, h * 0.7, 0.6);
  strut.position.y = h * 0.35;

  const magmaRing = new THREE.Mesh(assets.torusUnit, b.accentMat);
  magmaRing.scale.setScalar(2.4);
  magmaRing.rotation.x = Math.PI / 2;
  magmaRing.position.y = 1.6;

  slot.root.add(spire, caldera, strut, magmaRing);
}

function buildGlacierSpire(
  slot: BiomePropSlot,
  assets: SharedAssets,
  b: ChunkSceneryBundle,
  rng: () => number
): void {
  const h = 7 + rng() * 10;
  const shard1 = new THREE.Mesh(assets.coneUnit, assets.iceMat);
  shard1.scale.set(3.4, h, 3.4);
  shard1.position.y = h * 0.45;
  shard1.rotation.z = (rng() - 0.5) * 0.25;

  const shard2 = new THREE.Mesh(assets.coneUnit, b.primaryMat);
  shard2.scale.set(2.4, h * 0.75, 2.4);
  shard2.position.set(1.5, h * 0.32, 0.8);
  shard2.rotation.x = 0.22;

  const relayMast = new THREE.Mesh(assets.cylUnit, b.secondaryMat);
  relayMast.scale.set(0.32, h + 2.5, 0.32);
  relayMast.position.set(-1.1, (h + 2.5) * 0.5, 0);

  const auroraCore = new THREE.Mesh(assets.octaUnit, b.accentMat);
  auroraCore.scale.setScalar(1.1);
  auroraCore.position.set(-1.1, h + 2.7, 0);
  slot.animatedParts.push(auroraCore);

  slot.root.add(shard1, shard2, relayMast, auroraCore);
}

function buildCyberPylon(
  slot: BiomePropSlot,
  assets: SharedAssets,
  b: ChunkSceneryBundle,
  rng: () => number,
  side: number
): void {
  const h = 9 + rng() * 9;
  const col = new THREE.Mesh(assets.boxUnit, b.primaryMat);
  col.scale.set(1.8, h, 2.2);
  col.position.y = h * 0.5;

  const holoBoard = new THREE.Mesh(assets.boxUnit, b.accentMat);
  holoBoard.scale.set(0.24, 3.2, 4.8);
  holoBoard.position.set(-side * 1.3, h * 0.7, 0);

  const bracketTop = new THREE.Mesh(assets.boxUnit, b.secondaryMat);
  bracketTop.scale.set(2.2, 0.45, 5.2);
  bracketTop.position.set(-side * 1.1, h * 0.7 + 1.8, 0);

  const bracketBot = new THREE.Mesh(assets.boxUnit, b.secondaryMat);
  bracketBot.scale.set(2.2, 0.45, 5.2);
  bracketBot.position.set(-side * 1.1, h * 0.7 - 1.8, 0);

  slot.root.add(col, holoBoard, bracketTop, bracketBot);
}

function buildAlienTree(
  slot: BiomePropSlot,
  assets: SharedAssets,
  b: ChunkSceneryBundle,
  rng: () => number
): void {
  const h = 6.5 + rng() * 5.5;
  const trunk = new THREE.Mesh(assets.cylUnit, assets.chromeMat);
  trunk.scale.set(0.95, h, 0.95);
  trunk.position.y = h * 0.5;

  const canopy1 = new THREE.Mesh(assets.sphereUnit, b.primaryMat);
  canopy1.scale.set(4.4, 1.8, 4.4);
  canopy1.position.y = h + 0.5;

  const canopy2 = new THREE.Mesh(assets.torusUnit, b.accentMat);
  canopy2.scale.setScalar(3.6);
  canopy2.rotation.x = Math.PI / 2;
  canopy2.position.y = h + 0.4;

  const pod = new THREE.Mesh(assets.octaUnit, b.accentMat);
  pod.scale.setScalar(1.2);
  pod.position.y = h + 1.9;
  slot.animatedParts.push(pod);

  slot.root.add(trunk, canopy1, canopy2, pod);
}

function buildFloatingPlatform(
  slot: BiomePropSlot,
  assets: SharedAssets,
  b: ChunkSceneryBundle,
  rng: () => number
): void {
  const yFloat = 2.5 + rng() * 5.5;
  const deck = new THREE.Mesh(assets.hexUnit, b.primaryMat);
  deck.scale.set(4.8, 1.3, 4.8);
  deck.position.y = yFloat;

  const thrusterRing = new THREE.Mesh(assets.torusUnit, b.accentMat);
  thrusterRing.scale.setScalar(3.6);
  thrusterRing.rotation.x = Math.PI / 2;
  thrusterRing.position.y = yFloat - 1.0;
  slot.animatedParts.push(thrusterRing);

  const spire = new THREE.Mesh(assets.coneUnit, b.secondaryMat);
  spire.scale.set(2.2, 4.2, 2.2);
  spire.rotation.x = Math.PI;
  spire.position.y = yFloat - 2.6;

  const pylon = new THREE.Mesh(assets.cylUnit, b.accentMat);
  pylon.scale.set(0.5, 3.2, 0.5);
  pylon.position.y = yFloat + 2.1;

  slot.root.add(deck, thrusterRing, spire, pylon);
}

function buildClockworkObelisk(
  slot: BiomePropSlot,
  assets: SharedAssets,
  b: ChunkSceneryBundle,
  rng: () => number
): void {
  const h = 8.5 + rng() * 6;
  const obelisk = new THREE.Mesh(assets.boxUnit, assets.brassMat);
  obelisk.scale.set(2.2, h, 2.2);
  obelisk.position.y = h * 0.5;

  const gear1 = new THREE.Mesh(assets.torusUnit, assets.brassMat);
  gear1.scale.setScalar(3.2);
  gear1.position.set(0, h * 0.65, 1.25);
  slot.animatedParts.push(gear1);

  const gear2 = new THREE.Mesh(assets.torusUnit, b.accentMat);
  gear2.scale.setScalar(2.1);
  gear2.position.set(0, h * 0.35, -1.25);
  slot.animatedParts.push(gear2);

  const apex = new THREE.Mesh(assets.octaUnit, b.accentMat);
  apex.scale.setScalar(1.6);
  apex.position.y = h + 1.4;
  slot.animatedParts.push(apex);

  slot.root.add(obelisk, gear1, gear2, apex);
}

function buildBiomeOverheadArch(
  archGroup: THREE.Group,
  style: string,
  assets: SharedAssets,
  b: ChunkSceneryBundle,
  rng: () => number
): void {
  if (rng() > 0.65) return; // Vary cadence so skyline breathes naturally

  const colL = new THREE.Mesh(assets.boxUnit, b.secondaryMat);
  colL.scale.set(0.9, 8.2, 0.9);
  colL.position.set(-6.4, 3.8, 0);

  const colR = new THREE.Mesh(assets.boxUnit, b.secondaryMat);
  colR.scale.set(0.9, 8.2, 0.9);
  colR.position.set(6.4, 3.8, 0);

  const crossMat = style === 'temple' ? assets.brassMat : b.primaryMat;
  const span = new THREE.Mesh(assets.boxUnit, crossMat);
  span.scale.set(13.8, 0.9, 1.2);
  span.position.set(0, 7.9, 0);

  const neonBar = new THREE.Mesh(assets.boxUnit, b.accentMat);
  neonBar.scale.set(11.4, 0.24, 1.32);
  neonBar.position.set(0, 7.35, 0);

  archGroup.add(colL, colR, span, neonBar);
}

export function animateChunkScenery(
  bundle: ChunkSceneryBundle,
  dt: number
): void {
  const t = performance.now() * 0.0014;
  for (const slot of bundle.slots) {
    for (let i = 0; i < slot.animatedParts.length; i++) {
      const part = slot.animatedParts[i];
      part.rotation.y += dt * (i % 2 === 0 ? 1.8 : -2.2);
      part.rotation.z += dt * 0.8;
    }
  }
  for (let i = 0; i < bundle.archAnimatedParts.length; i++) {
    const part = bundle.archAnimatedParts[i];
    if (part.userData.oscillateX) {
      part.position.x = Math.sin(t + i * 1.3) * 6.5;
    } else {
      part.rotation.y += dt * (i % 2 === 0 ? 1.4 : -1.8);
      part.rotation.z += dt * 1.1;
    }
  }
}
