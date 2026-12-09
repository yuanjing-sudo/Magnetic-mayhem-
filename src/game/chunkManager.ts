import * as THREE from 'three';
import {
  CollectibleType,
  EnemyType,
  ObstacleType,
  PowerUpType,
  SpecialEventType,
} from './types';
import { LANE_X } from './player';
import { MagneticBody } from './physics';
import {
  SharedAssets,
  buildCollectibleMesh,
  buildEnemyMesh,
  buildObstacleMesh,
  buildPowerUpMesh,
} from './worldModels';
import { BiomeDefinition } from './environment';
import {
  animateChunkScenery,
  ChunkSceneryBundle,
  createChunkSceneryBundle,
  rebuildChunkSceneryForBiome,
} from './biomeScenery';
import { selectPatternForDistance } from './patternLibrary';

export const CHUNK_LENGTH = 40;
export const CHUNKS_AHEAD = 8;
export const CHUNKS_BEHIND = 2;

export interface ActiveCollectible {
  body: MagneticBody;
  type: CollectibleType;
  value: number;
  spinPhase: number;
}

export interface ActivePowerUpPickup {
  id: number;
  active: boolean;
  type: PowerUpType;
  position: THREE.Vector3;
  mesh: THREE.Group;
  phase: number;
}

export interface ActiveObstacle {
  body: MagneticBody;
  type: ObstacleType;
  halfW: number;
  halfH: number;
  halfD: number;
  baseY: number;
  movePhase: number;
  moveAmp: number;
  hitPlayer: boolean;
  switchActivated?: boolean;
}

export interface ActiveEnemy {
  body: MagneticBody;
  type: EnemyType;
  hp: number;
  speed: number;
  phase: number;
  hitPlayer: boolean;
  isBossProjectile?: boolean;
}

interface TrackChunk {
  index: number;
  zStart: number;
  group: THREE.Group;
  scenery: ChunkSceneryBundle;
}

export function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStringToSeed(str: string): number {
  if (!str.trim()) return Math.floor(Math.random() * 1e9);
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const METALLIC_OBSTACLES: ObstacleType[] = [
  ObstacleType.METAL_BARREL,
  ObstacleType.METAL_PLATE,
  ObstacleType.ROTATING_GATE,
  ObstacleType.MOVING_METAL_WALL,
  ObstacleType.SUSPENDED_CONTAINER,
  ObstacleType.MAGNETIC_MINE,
  ObstacleType.ROBOT_ARM,
  ObstacleType.METAL_SPIKES,
  ObstacleType.MAGNETIC_SWITCH,
];

const NON_METALLIC_OBSTACLES: ObstacleType[] = [
  ObstacleType.STONE_BARRIER,
  ObstacleType.WOODEN_CRATE,
  ObstacleType.ENERGY_WALL,
  ObstacleType.LAVA_PIT,
  ObstacleType.ICE_PATCH,
  ObstacleType.COLLAPSING_BRIDGE,
  ObstacleType.LASER_BEAM,
];

export class ChunkManager {
  private readonly scene: THREE.Scene;
  private readonly assets: SharedAssets;
  private readonly trackMaterial: THREE.MeshStandardMaterial;
  private readonly railMaterial: THREE.MeshStandardMaterial;

  private chunks: TrackChunk[] = [];
  private nextChunkIndex = 0;
  private runSeed = 1337;
  private nextEntityId = 1;

  public readonly obstacles: ActiveObstacle[] = [];
  public readonly collectibles: ActiveCollectible[] = [];
  public readonly powerUps: ActivePowerUpPickup[] = [];
  public readonly enemies: ActiveEnemy[] = [];

  private obstaclePool = new Map<ObstacleType, THREE.Group[]>();
  private collectiblePool = new Map<CollectibleType, THREE.Group[]>();
  private powerUpPool = new Map<PowerUpType, THREE.Group[]>();
  private enemyPool = new Map<EnemyType, THREE.Group[]>();

  private deckGeo: THREE.BoxGeometry;
  private railGeo: THREE.BoxGeometry;
  private shoulderGeo: THREE.PlaneGeometry;
  private shoulderMat: THREE.MeshStandardMaterial;

  constructor(
    scene: THREE.Scene,
    assets: SharedAssets,
    trackMaterial: THREE.MeshStandardMaterial,
    railMaterial: THREE.MeshStandardMaterial
  ) {
    this.scene = scene;
    this.assets = assets;
    this.trackMaterial = trackMaterial;
    this.railMaterial = railMaterial;

    this.deckGeo = new THREE.BoxGeometry(11.4, 0.6, CHUNK_LENGTH);
    this.railGeo = new THREE.BoxGeometry(0.32, 0.55, CHUNK_LENGTH);
    this.shoulderGeo = new THREE.PlaneGeometry(78, CHUNK_LENGTH);
    this.shoulderMat = new THREE.MeshStandardMaterial({
      color: 0x0b1324,
      roughness: 0.92,
      metalness: 0.08,
    });
  }

  public reset(
    seed: number,
    initialBiome: BiomeDefinition,
    isMenuPreview: boolean
  ): void {
    this.clearAllEntities();
    for (const c of this.chunks) {
      this.scene.remove(c.group);
      c.scenery.primaryMat.dispose();
      c.scenery.secondaryMat.dispose();
      c.scenery.accentMat.dispose();
    }
    this.chunks = [];
    this.runSeed = seed;
    this.nextChunkIndex = -CHUNKS_BEHIND;

    for (let i = 0; i < CHUNKS_BEHIND + CHUNKS_AHEAD; i++) {
      this.spawnChunk(
        this.nextChunkIndex++,
        initialBiome,
        0,
        isMenuPreview,
        SpecialEventType.NONE,
        0
      );
    }
  }

  public shiftOriginZ(offsetZ: number): void {
    for (const c of this.chunks) {
      c.zStart += offsetZ;
      c.group.position.z = c.zStart - CHUNK_LENGTH / 2;
    }
    for (const o of this.obstacles) {
      o.body.position.z += offsetZ;
      o.body.mesh.position.z = o.body.position.z;
    }
    for (const c of this.collectibles) {
      c.body.position.z += offsetZ;
      c.body.mesh.position.z = c.body.position.z;
    }
    for (const p of this.powerUps) {
      p.position.z += offsetZ;
      p.mesh.position.z = p.position.z;
    }
    for (const e of this.enemies) {
      e.body.position.z += offsetZ;
      e.body.mesh.position.z = e.body.position.z;
    }
  }

  public update(
    dt: number,
    playerZ: number,
    totalDistance: number,
    biome: BiomeDefinition,
    isMenuPreview: boolean,
    activeEvent: SpecialEventType,
    luckyLevel: number
  ): void {
    const recycleThresholdZ = playerZ + CHUNK_LENGTH * CHUNKS_BEHIND;
    const neededAheadZ = playerZ - CHUNK_LENGTH * CHUNKS_AHEAD;

    while (
      this.chunks.length > 0 &&
      this.chunks[0].zStart - CHUNK_LENGTH > recycleThresholdZ
    ) {
      const oldChunk = this.chunks.shift()!;
      this.recycleChunk(
        oldChunk,
        this.nextChunkIndex++,
        biome,
        totalDistance,
        isMenuPreview,
        activeEvent,
        luckyLevel
      );
      this.chunks.push(oldChunk);
    }

    while (
      this.chunks.length === 0 ||
      this.chunks[this.chunks.length - 1].zStart - CHUNK_LENGTH > neededAheadZ
    ) {
      this.spawnChunk(
        this.nextChunkIndex++,
        biome,
        totalDistance,
        isMenuPreview,
        activeEvent,
        luckyLevel
      );
    }

    for (const c of this.chunks) {
      animateChunkScenery(c.scenery, dt);
    }

    this.cleanupBehind(recycleThresholdZ);
  }

  private cleanupBehind(limitZ: number): void {
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      if (
        this.obstacles[i].body.position.z > limitZ ||
        !this.obstacles[i].body.active
      ) {
        this.releaseObstacle(i);
      }
    }
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      if (
        this.collectibles[i].body.position.z > limitZ ||
        !this.collectibles[i].body.active
      ) {
        this.releaseCollectible(i);
      }
    }
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      if (
        this.powerUps[i].position.z > limitZ ||
        !this.powerUps[i].active
      ) {
        this.releasePowerUp(i);
      }
    }
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      if (
        this.enemies[i].body.position.z > limitZ ||
        this.enemies[i].body.position.z <
          limitZ - CHUNK_LENGTH * (CHUNKS_AHEAD + 4) ||
        !this.enemies[i].body.active
      ) {
        this.releaseEnemy(i);
      }
    }
  }

  private createEmptyChunk(biome: BiomeDefinition): TrackChunk {
    const group = new THREE.Group();

    const deck = new THREE.Mesh(this.deckGeo, this.trackMaterial);
    deck.position.y = -0.3;
    deck.receiveShadow = true;
    group.add(deck);

    const leftRail = new THREE.Mesh(this.railGeo, this.railMaterial);
    leftRail.position.set(-5.7, 0.25, 0);
    const rightRail = new THREE.Mesh(this.railGeo, this.railMaterial);
    rightRail.position.set(5.7, 0.25, 0);
    group.add(leftRail, rightRail);

    const leftWing = new THREE.Mesh(this.shoulderGeo, this.shoulderMat);
    leftWing.rotation.x = -Math.PI / 2;
    leftWing.position.set(-45, -0.5, 0);
    const rightWing = new THREE.Mesh(this.shoulderGeo, this.shoulderMat);
    rightWing.rotation.x = -Math.PI / 2;
    rightWing.position.set(45, -0.5, 0);
    group.add(leftWing, rightWing);

    const scenery = createChunkSceneryBundle(group, biome);
    this.scene.add(group);

    return {
      index: 0,
      zStart: 0,
      group,
      scenery,
    };
  }

  private spawnChunk(
    index: number,
    biome: BiomeDefinition,
    totalDistance: number,
    isMenuPreview: boolean,
    activeEvent: SpecialEventType,
    luckyLevel: number
  ): void {
    const chunk = this.createEmptyChunk(biome);
    this.recycleChunk(
      chunk,
      index,
      biome,
      totalDistance,
      isMenuPreview,
      activeEvent,
      luckyLevel
    );
    this.chunks.push(chunk);
  }

  private recycleChunk(
    chunk: TrackChunk,
    index: number,
    biome: BiomeDefinition,
    totalDistance: number,
    isMenuPreview: boolean,
    activeEvent: SpecialEventType,
    luckyLevel: number
  ): void {
    chunk.index = index;
    if (
      this.chunks.length > 0 &&
      index > this.chunks[this.chunks.length - 1].index
    ) {
      const last = this.chunks[this.chunks.length - 1];
      chunk.zStart = last.zStart - CHUNK_LENGTH;
    } else {
      chunk.zStart = -index * CHUNK_LENGTH;
    }
    chunk.group.position.z = chunk.zStart - CHUNK_LENGTH / 2;

    const rng = mulberry32(this.runSeed ^ (index * 73856093));
    rebuildChunkSceneryForBiome(
      chunk.scenery,
      biome,
      this.assets,
      rng,
      CHUNK_LENGTH
    );

    if (isMenuPreview || index < 1) {
      if (!isMenuPreview && index === 0) {
        for (let step = 0; step < 6; step++) {
          this.spawnCollectible(
            CollectibleType.COIN,
            LANE_X[1],
            1.0,
            chunk.zStart - 10 - step * 4.2
          );
        }
      }
      return;
    }

    this.populateChunkContent(
      chunk.zStart,
      rng,
      totalDistance,
      activeEvent,
      luckyLevel
    );
  }

  private populateChunkContent(
    zStart: number,
    rng: () => number,
    distance: number,
    activeEvent: SpecialEventType,
    luckyLevel: number
  ): void {
    const isSpecialEvent = activeEvent !== SpecialEventType.NONE;

    // 45% chance to deploy a choreographed tactical pattern outside special events
    if (!isSpecialEvent && rng() < 0.48) {
      const pattern = selectPatternForDistance(distance, rng);
      if (pattern) {
        for (const slot of pattern.slots) {
          const x = LANE_X[slot.lane];
          const z = zStart + slot.zOffset;
          if (slot.obstacle) {
            this.spawnObstacle(slot.obstacle, x, z, rng);
          }
          if (slot.enemy) {
            this.spawnEnemy(slot.enemy, x, z);
          }
          if (slot.collectible) {
            this.spawnCollectible(
              slot.collectible,
              x,
              slot.yOffset ?? 1.0,
              z
            );
          }
        }
        if (rng() < 0.24) {
          const pTypes = Object.values(PowerUpType);
          const pType = pTypes[Math.floor(rng() * pTypes.length)];
          this.spawnPowerUp(pType, LANE_X[Math.floor(rng() * 3)], 1.25, zStart - 35);
        }
        return;
      }
    }

    const diff = Math.min(3.5, 0.4 + distance / 3600);
    const isGoldRush = activeEvent === SpecialEventType.GOLD_RUSH;
    const isMetalStorm = activeEvent === SpecialEventType.METAL_STORM;
    const isRobotInvasion = activeEvent === SpecialEventType.ROBOT_INVASION;
    const isTreasure = activeEvent === SpecialEventType.TREASURE_CORRIDOR;
    const isBoss = activeEvent === SpecialEventType.GIANT_BOSS;

    const rowOffsets = [-10, -28];

    for (const zOff of rowOffsets) {
      const rowZ = zStart + zOff;

      if (isGoldRush) {
        const lane = Math.floor(rng() * 3);
        for (let k = 0; k < 5; k++) {
          const cType =
            rng() < 0.35 ? CollectibleType.GOLDEN_COIN : CollectibleType.COIN;
          this.spawnCollectible(cType, LANE_X[lane], 1.0, rowZ - k * 2.5);
        }
        continue;
      }

      const safeLane = Math.floor(rng() * 3);
      const blockCount = rng() < 0.35 + diff * 0.18 ? 2 : 1;
      const lanes = [0, 1, 2].filter((l) => l !== safeLane);
      if (blockCount === 1 && lanes.length > 1) {
        lanes.splice(Math.floor(rng() * lanes.length), 1);
      }

      for (const lane of lanes) {
        const x = LANE_X[lane];
        const roll = rng();

        if (isRobotInvasion || (roll < 0.29 + diff * 0.08 && !isBoss)) {
          this.spawnEnemyForDifficulty(x, rowZ, distance, rng);
        } else {
          const useMetallic = isMetalStorm || rng() < 0.64;
          const pool = useMetallic ? METALLIC_OBSTACLES : NON_METALLIC_OBSTACLES;
          const oType = pool[Math.floor(rng() * pool.length)];
          this.spawnObstacle(oType, x, rowZ, rng);
        }
      }

      const colLane = safeLane;
      if (isTreasure) {
        for (let k = 0; k < 4; k++) {
          const cRoll = rng();
          const cType =
            cRoll < 0.15
              ? CollectibleType.KEY
              : cRoll < 0.45
                ? CollectibleType.METAL_CRYSTAL
                : CollectibleType.GOLDEN_COIN;
          this.spawnCollectible(cType, LANE_X[colLane], 1.05, rowZ - k * 2.8);
        }
      } else if (rng() < 0.85) {
        for (let k = 0; k < 3; k++) {
          let cType = CollectibleType.COIN;
          const rareBoost = 1 + luckyLevel * 0.25;
          const r = rng();
          if (r < 0.03 * rareBoost) cType = CollectibleType.KEY;
          else if (r < 0.065 * rareBoost) cType = CollectibleType.METAL_CRYSTAL;
          else if (r < 0.095) cType = CollectibleType.ENERGY_ORB;
          else if (r < 0.115) cType = CollectibleType.MYSTERY_CAPSULE;
          else if (r < 0.24 * rareBoost) cType = CollectibleType.GOLDEN_COIN;

          this.spawnCollectible(cType, LANE_X[colLane], 1.0, rowZ - k * 2.6);
        }
      }
    }

    if (isMetalStorm) {
      for (let i = 0; i < 4; i++) {
        const lane = Math.floor(rng() * 3);
        const obs = this.spawnObstacle(
          i % 2 === 0 ? ObstacleType.METAL_BARREL : ObstacleType.METAL_PLATE,
          LANE_X[lane],
          zStart - 6 - i * 8,
          rng
        );
        obs.body.velocity.set((rng() - 0.5) * 4, 2, 4);
      }
    }

    if (rng() < 0.22) {
      const pTypes = Object.values(PowerUpType);
      const pType = pTypes[Math.floor(rng() * pTypes.length)];
      const lane = Math.floor(rng() * 3);
      this.spawnPowerUp(pType, LANE_X[lane], 1.25, zStart - 19);
    }
  }

  private acquireObstacleMesh(type: ObstacleType): THREE.Group {
    const pool = this.obstaclePool.get(type);
    if (pool && pool.length > 0) {
      const m = pool.pop()!;
      m.visible = true;
      return m;
    }
    const created = buildObstacleMesh(type, this.assets);
    this.scene.add(created);
    return created;
  }

  public spawnObstacle(
    type: ObstacleType,
    x: number,
    z: number,
    rng: () => number
  ): ActiveObstacle {
    const mesh = this.acquireObstacleMesh(type);
    const isMetallic = METALLIC_OBSTACLES.includes(type);
    let mass = 3.2;
    let susceptibility = isMetallic ? 1.0 : 0;
    let halfW = 1.1;
    let halfH = 0.85;
    let halfD = 0.7;
    let baseY = 0;
    let moveAmp = 0;

    if (type === ObstacleType.MAGNETIC_SWITCH && mesh.userData.switchBulb) {
      (mesh.userData.switchBulb as THREE.Mesh).material = this.assets.switchIdleMat;
    }

    switch (type) {
      case ObstacleType.METAL_BARREL:
        mass = 2.0;
        susceptibility = 1.2;
        halfW = 0.7;
        halfH = 0.75;
        halfD = 0.7;
        break;
      case ObstacleType.METAL_PLATE:
        mass = 1.6;
        susceptibility = 1.35;
        halfW = 1.15;
        halfH = 0.7;
        halfD = 0.3;
        break;
      case ObstacleType.ROTATING_GATE:
        mass = 6.0;
        susceptibility = 0.65;
        halfW = 1.25;
        halfH = 1.0;
        halfD = 0.35;
        break;
      case ObstacleType.MOVING_METAL_WALL:
        mass = 7.5;
        susceptibility = 0.55;
        halfW = 1.25;
        halfH = 1.1;
        halfD = 0.45;
        moveAmp = 2.6;
        break;
      case ObstacleType.SUSPENDED_CONTAINER:
        mass = 4.5;
        susceptibility = 0.9;
        halfW = 1.25;
        halfH = 0.7;
        halfD = 0.75;
        baseY = 1.45;
        break;
      case ObstacleType.MAGNETIC_MINE:
        mass = 1.4;
        susceptibility = 1.6;
        halfW = 0.7;
        halfH = 0.75;
        halfD = 0.7;
        break;
      case ObstacleType.ROBOT_ARM:
        mass = 5.0;
        susceptibility = 0.8;
        halfW = 0.75;
        halfH = 1.2;
        halfD = 0.45;
        break;
      case ObstacleType.METAL_SPIKES:
        mass = 2.5;
        susceptibility = 1.1;
        halfW = 1.15;
        halfH = 0.55;
        halfD = 0.6;
        break;
      case ObstacleType.MAGNETIC_SWITCH:
        mass = 99;
        susceptibility = 0; // Pylon stays bolted, responds via Repel trigger
        halfW = 0.65;
        halfH = 0.95;
        halfD = 0.65;
        break;
      case ObstacleType.ENERGY_WALL:
        halfW = 1.25;
        halfH = 0.7;
        halfD = 0.3;
        baseY = 1.45;
        break;
      case ObstacleType.LAVA_PIT:
      case ObstacleType.ICE_PATCH:
      case ObstacleType.COLLAPSING_BRIDGE:
        halfW = 1.3;
        halfH = 0.28;
        halfD = 1.5;
        break;
      default:
        halfW = 1.1;
        halfH = 0.75;
        halfD = 0.65;
        break;
    }

    mesh.position.set(x, 0, z);
    mesh.rotation.set(0, 0, 0);

    const obs: ActiveObstacle = {
      type,
      halfW,
      halfH,
      halfD,
      baseY,
      movePhase: rng() * Math.PI * 2,
      moveAmp,
      hitPlayer: false,
      switchActivated: false,
      body: {
        id: this.nextEntityId++,
        active: true,
        isMetallic,
        kind: 'obstacle',
        mass,
        susceptibility,
        attractMult: type === ObstacleType.MAGNETIC_SWITCH ? 0 : 0.95,
        repelMult: type === ObstacleType.MAGNETIC_SWITCH ? 0 : 1.25,
        collisionRadius: Math.max(halfW, halfD),
        maxSpeed: 28,
        position: new THREE.Vector3(x, 0, z),
        velocity: new THREE.Vector3(),
        affectedByGravity:
          type !== ObstacleType.SUSPENDED_CONTAINER &&
          type !== ObstacleType.ENERGY_WALL &&
          type !== ObstacleType.MAGNETIC_SWITCH,
        wasRepelled: false,
        repelCooldown: 0,
        groundedY: 0,
        mesh,
      },
    };
    this.obstacles.push(obs);
    return obs;
  }

  public activateSwitch(obs: ActiveObstacle): void {
    if (obs.type !== ObstacleType.MAGNETIC_SWITCH || obs.switchActivated) return;
    obs.switchActivated = true;
    obs.hitPlayer = true; // Safe once triggered
    const bulb = obs.body.mesh.userData.switchBulb as THREE.Mesh | undefined;
    if (bulb) {
      bulb.material = this.assets.switchActiveMat;
    }
  }

  public spawnCollectible(
    type: CollectibleType,
    x: number,
    y: number,
    z: number
  ): ActiveCollectible {
    const pool = this.collectiblePool.get(type);
    let mesh: THREE.Group;
    if (pool && pool.length > 0) {
      mesh = pool.pop()!;
      mesh.visible = true;
    } else {
      mesh = buildCollectibleMesh(type, this.assets);
      this.scene.add(mesh);
    }
    mesh.position.set(x, y, z);

    const value =
      type === CollectibleType.GOLDEN_COIN
        ? 5
        : type === CollectibleType.METAL_CRYSTAL
          ? 15
          : type === CollectibleType.COIN
            ? 1
            : 0;

    const item: ActiveCollectible = {
      type,
      value,
      spinPhase: Math.random() * Math.PI * 2,
      body: {
        id: this.nextEntityId++,
        active: true,
        isMetallic: true,
        kind: 'collectible',
        mass: 0.42,
        susceptibility: 2.2,
        attractMult: 1.65,
        repelMult: 0.35,
        collisionRadius: 0.75,
        maxSpeed: 46,
        position: new THREE.Vector3(x, y, z),
        velocity: new THREE.Vector3(),
        affectedByGravity: false,
        wasRepelled: false,
        repelCooldown: 0,
        groundedY: 0.55,
        mesh,
      },
    };
    this.collectibles.push(item);
    return item;
  }

  public spawnPowerUp(
    type: PowerUpType,
    x: number,
    y: number,
    z: number
  ): void {
    const pool = this.powerUpPool.get(type);
    let mesh: THREE.Group;
    if (pool && pool.length > 0) {
      mesh = pool.pop()!;
      mesh.visible = true;
    } else {
      mesh = buildPowerUpMesh(type, this.assets);
      this.scene.add(mesh);
    }
    mesh.position.set(x, y, z);
    this.powerUps.push({
      id: this.nextEntityId++,
      active: true,
      type,
      position: new THREE.Vector3(x, y, z),
      mesh,
      phase: Math.random() * Math.PI * 2,
    });
  }

  private spawnEnemyForDifficulty(
    x: number,
    z: number,
    distance: number,
    rng: () => number
  ): void {
    const r = rng();
    if (r < 0.28) {
      this.spawnEnemy(EnemyType.MINI_BOT, x, z);
    } else if (r < 0.45) {
      this.spawnEnemy(EnemyType.FLYING_DRONE, x, z);
    } else if (r < 0.6) {
      this.spawnEnemy(EnemyType.ROLLING_BALL, x, z);
    } else if (r < 0.75 && distance > 400) {
      this.spawnEnemy(EnemyType.MAGNETIC_HUNTER, x, z);
    } else if (r < 0.88 && distance > 600) {
      this.spawnEnemy(EnemyType.HEAVY_ROBOT, x, z);
    } else if (distance > 1200 && r >= 0.88) {
      this.spawnEnemy(EnemyType.ELITE_MECH, x, z);
    } else {
      this.spawnEnemy(EnemyType.SWARM_BOT, LANE_X[0], z);
      this.spawnEnemy(EnemyType.SWARM_BOT, LANE_X[1], z - 1.5);
      this.spawnEnemy(EnemyType.SWARM_BOT, LANE_X[2], z);
    }
  }

  public spawnEnemy(
    type: EnemyType,
    x: number,
    z: number,
    isBossProjectile = false
  ): ActiveEnemy {
    const pool = this.enemyPool.get(type);
    let mesh: THREE.Group;
    if (pool && pool.length > 0) {
      mesh = pool.pop()!;
      mesh.visible = true;
    } else {
      mesh = buildEnemyMesh(type, this.assets);
      this.scene.add(mesh);
    }
    const y = type === EnemyType.FLYING_DRONE ? 1.5 : 0;
    mesh.position.set(x, y, z);
    mesh.rotation.set(0, 0, 0);

    let mass = 1.6;
    let susceptibility = 1.4;
    let radius = 0.85;
    let speed = 5.5;
    let hp = 1;

    switch (type) {
      case EnemyType.MINI_BOT:
        mass = 1.1;
        susceptibility = 1.65;
        radius = 0.75;
        speed = 6.5;
        break;
      case EnemyType.SWARM_BOT:
        mass = 0.9;
        susceptibility = 1.8;
        radius = 0.65;
        speed = 7.2;
        break;
      case EnemyType.HEAVY_ROBOT:
        mass = 6.5;
        susceptibility = 0.7;
        radius = 1.25;
        speed = 2.8;
        hp = 2;
        break;
      case EnemyType.FLYING_DRONE:
        mass = 1.4;
        susceptibility = 1.5;
        radius = 0.9;
        speed = 7.5;
        break;
      case EnemyType.MAGNETIC_HUNTER:
        mass = 1.8;
        susceptibility = 1.4;
        radius = 0.95;
        speed = 8.2;
        break;
      case EnemyType.ROLLING_BALL:
        mass = 2.6;
        susceptibility = 1.25;
        radius = 0.95;
        speed = isBossProjectile ? 16 : 9.0;
        break;
      case EnemyType.ELITE_MECH:
        mass = 4.0;
        susceptibility = 0.95;
        radius = 1.15;
        speed = 5.5;
        hp = 2;
        break;
    }

    const enemy: ActiveEnemy = {
      type,
      hp,
      speed,
      phase: Math.random() * Math.PI * 2,
      hitPlayer: false,
      isBossProjectile,
      body: {
        id: this.nextEntityId++,
        active: true,
        isMetallic: true,
        kind: isBossProjectile ? 'projectile' : 'enemy',
        mass,
        susceptibility,
        attractMult: 1.15,
        repelMult: 1.55,
        collisionRadius: radius,
        maxSpeed: 34,
        position: new THREE.Vector3(x, y, z),
        velocity: new THREE.Vector3(0, 0, isBossProjectile ? 16 : 0),
        affectedByGravity: type !== EnemyType.FLYING_DRONE,
        wasRepelled: false,
        repelCooldown: 0,
        groundedY: type === EnemyType.FLYING_DRONE ? 1.5 : 0,
        mesh,
      },
    };
    this.enemies.push(enemy);
    return enemy;
  }

  public releaseObstacle(idx: number): void {
    const o = this.obstacles[idx];
    o.body.active = false;
    o.body.mesh.visible = false;
    const pool = this.obstaclePool.get(o.type) || [];
    pool.push(o.body.mesh as THREE.Group);
    this.obstaclePool.set(o.type, pool);
    this.obstacles.splice(idx, 1);
  }

  public releaseCollectible(idx: number): void {
    const c = this.collectibles[idx];
    c.body.active = false;
    c.body.mesh.visible = false;
    const pool = this.collectiblePool.get(c.type) || [];
    pool.push(c.body.mesh as THREE.Group);
    this.collectiblePool.set(c.type, pool);
    this.collectibles.splice(idx, 1);
  }

  public releasePowerUp(idx: number): void {
    const p = this.powerUps[idx];
    p.active = false;
    p.mesh.visible = false;
    const pool = this.powerUpPool.get(p.type) || [];
    pool.push(p.mesh);
    this.powerUpPool.set(p.type, pool);
    this.powerUps.splice(idx, 1);
  }

  public releaseEnemy(idx: number): void {
    const e = this.enemies[idx];
    e.body.active = false;
    e.body.mesh.visible = false;
    const pool = this.enemyPool.get(e.type) || [];
    pool.push(e.body.mesh as THREE.Group);
    this.enemyPool.set(e.type, pool);
    this.enemies.splice(idx, 1);
  }

  public clearAllEntities(): void {
    while (this.obstacles.length > 0) this.releaseObstacle(this.obstacles.length - 1);
    while (this.collectibles.length > 0) this.releaseCollectible(this.collectibles.length - 1);
    while (this.powerUps.length > 0) this.releasePowerUp(this.powerUps.length - 1);
    while (this.enemies.length > 0) this.releaseEnemy(this.enemies.length - 1);
  }

  public dispose(): void {
    this.clearAllEntities();
    for (const c of this.chunks) {
      this.scene.remove(c.group);
      c.scenery.primaryMat.dispose();
      c.scenery.secondaryMat.dispose();
      c.scenery.accentMat.dispose();
    }
    this.chunks = [];
    this.obstaclePool.forEach((arr) => arr.forEach((m) => this.scene.remove(m)));
    this.collectiblePool.forEach((arr) => arr.forEach((m) => this.scene.remove(m)));
    this.powerUpPool.forEach((arr) => arr.forEach((m) => this.scene.remove(m)));
    this.enemyPool.forEach((arr) => arr.forEach((m) => this.scene.remove(m)));
    this.deckGeo.dispose();
    this.railGeo.dispose();
    this.shoulderGeo.dispose();
    this.shoulderMat.dispose();
  }
}
