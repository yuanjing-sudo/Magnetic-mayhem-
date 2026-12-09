import * as THREE from 'three';
import { CollectibleType, ObstacleType, PowerUpType } from './types';
import { SharedAssets } from './proceduralMaterials';

export function buildDetailedObstacleMesh(
  type: ObstacleType,
  assets: SharedAssets
): THREE.Group {
  const g = new THREE.Group();

  switch (type) {
    case ObstacleType.METAL_BARREL: {
      const body = new THREE.Mesh(assets.cylUnit, assets.hazardMetalMat);
      body.scale.set(1.28, 1.5, 1.28);
      body.position.y = 0.75;
      body.castShadow = true;

      const rimTop = new THREE.Mesh(assets.cylUnit, assets.chromeMat);
      rimTop.scale.set(1.36, 0.14, 1.36);
      rimTop.position.y = 1.44;

      const rimMid = new THREE.Mesh(assets.cylUnit, assets.darkMetalMat);
      rimMid.scale.set(1.34, 0.12, 1.34);
      rimMid.position.y = 0.75;

      const rimBot = new THREE.Mesh(assets.cylUnit, assets.chromeMat);
      rimBot.scale.set(1.36, 0.14, 1.36);
      rimBot.position.y = 0.08;

      g.add(body, rimTop, rimMid, rimBot);
      break;
    }

    case ObstacleType.METAL_PLATE: {
      const plate = new THREE.Mesh(assets.boxUnit, assets.chromeMat);
      plate.scale.set(2.35, 1.35, 0.28);
      plate.position.y = 1.28;
      plate.castShadow = true;

      const frame = new THREE.Mesh(assets.boxUnit, assets.darkMetalMat);
      frame.scale.set(2.5, 0.24, 0.38);
      frame.position.y = 1.28;

      const glowTop = new THREE.Mesh(assets.boxUnit, assets.enemyOrangeMat);
      glowTop.scale.set(1.9, 0.12, 0.4);
      glowTop.position.y = 1.85;

      const glowBot = new THREE.Mesh(assets.boxUnit, assets.enemyOrangeMat);
      glowBot.scale.set(1.9, 0.12, 0.4);
      glowBot.position.y = 0.72;

      const standL = new THREE.Mesh(assets.cylUnit, assets.darkMetalMat);
      standL.scale.set(0.18, 0.65, 0.18);
      standL.position.set(-0.95, 0.32, 0);

      const standR = new THREE.Mesh(assets.cylUnit, assets.darkMetalMat);
      standR.scale.set(0.18, 0.65, 0.18);
      standR.position.set(0.95, 0.32, 0);

      g.add(plate, frame, glowTop, glowBot, standL, standR);
      break;
    }

    case ObstacleType.ROTATING_GATE: {
      const base = new THREE.Mesh(assets.cylUnit, assets.carbonMat);
      base.scale.set(0.75, 0.32, 0.75);
      base.position.y = 0.16;

      const post = new THREE.Mesh(assets.cylUnit, assets.darkMetalMat);
      post.scale.set(0.36, 2.5, 0.36);
      post.position.y = 1.25;

      const bar = new THREE.Mesh(assets.boxUnit, assets.hazardMetalMat);
      bar.scale.set(2.75, 0.38, 0.32);
      bar.position.y = 1.35;
      bar.castShadow = true;

      const hub = new THREE.Mesh(assets.sphereUnit, assets.chromeMat);
      hub.scale.setScalar(0.58);
      hub.position.y = 1.35;

      const tipL = new THREE.Mesh(assets.coneUnit, assets.enemyRedEyeMat);
      tipL.scale.set(0.34, 0.45, 0.34);
      tipL.rotation.z = Math.PI / 2;
      tipL.position.set(-1.55, 1.35, 0);

      const tipR = new THREE.Mesh(assets.coneUnit, assets.enemyRedEyeMat);
      tipR.scale.set(0.34, 0.45, 0.34);
      tipR.rotation.z = -Math.PI / 2;
      tipR.position.set(1.55, 1.35, 0);

      g.add(base, post, bar, hub, tipL, tipR);
      g.userData.spinner = bar;
      break;
    }

    case ObstacleType.MOVING_METAL_WALL: {
      const wall = new THREE.Mesh(assets.boxUnit, assets.darkMetalMat);
      wall.scale.set(2.6, 2.2, 0.68);
      wall.position.y = 1.1;
      wall.castShadow = true;

      const stripe = new THREE.Mesh(assets.boxUnit, assets.hazardMetalMat);
      stripe.scale.set(2.65, 0.45, 0.74);
      stripe.position.y = 1.1;

      const trim = new THREE.Mesh(assets.boxUnit, assets.chromeMat);
      trim.scale.set(2.72, 0.22, 0.76);
      trim.position.y = 2.15;

      const sled = new THREE.Mesh(assets.boxUnit, assets.carbonMat);
      sled.scale.set(2.8, 0.2, 0.95);
      sled.position.y = 0.1;

      g.add(wall, stripe, trim, sled);
      break;
    }

    case ObstacleType.SUSPENDED_CONTAINER: {
      const box = new THREE.Mesh(assets.boxUnit, assets.rustMetalMat);
      box.scale.set(2.65, 1.42, 1.55);
      box.position.y = 2.28;
      box.castShadow = true;

      const trim = new THREE.Mesh(assets.boxUnit, assets.hazardMetalMat);
      trim.scale.set(2.72, 0.26, 1.62);
      trim.position.y = 1.68;

      const topFrame = new THREE.Mesh(assets.boxUnit, assets.chromeMat);
      topFrame.scale.set(2.72, 0.18, 1.62);
      topFrame.position.y = 2.95;

      const cableL = new THREE.Mesh(assets.cylUnit, assets.chromeMat);
      cableL.scale.set(0.1, 4.2, 0.1);
      cableL.position.set(-1.12, 4.3, 0);

      const cableR = new THREE.Mesh(assets.cylUnit, assets.chromeMat);
      cableR.scale.set(0.1, 4.2, 0.1);
      cableR.position.set(1.12, 4.3, 0);

      g.add(box, trim, topFrame, cableL, cableR);
      break;
    }

    case ObstacleType.MAGNETIC_MINE: {
      const core = new THREE.Mesh(assets.sphereUnit, assets.darkMetalMat);
      core.scale.setScalar(1.12);
      core.position.y = 0.88;
      core.castShadow = true;

      const ring = new THREE.Mesh(assets.torusUnit, assets.enemyRedEyeMat);
      ring.scale.setScalar(1.3);
      ring.position.y = 0.88;
      ring.rotation.x = Math.PI / 2;

      const ring2 = new THREE.Mesh(assets.torusUnit, assets.enemyRedEyeMat);
      ring2.scale.setScalar(1.3);
      ring2.position.y = 0.88;

      const spike = new THREE.Mesh(assets.octaUnit, assets.chromeMat);
      spike.scale.setScalar(1.52);
      spike.position.y = 0.88;

      g.add(core, ring, ring2, spike);
      break;
    }

    case ObstacleType.ROBOT_ARM: {
      const base = new THREE.Mesh(assets.cylUnit, assets.darkMetalMat);
      base.scale.set(0.92, 0.42, 0.92);
      base.position.y = 0.21;

      const arm = new THREE.Mesh(assets.boxUnit, assets.hazardMetalMat);
      arm.scale.set(0.42, 2.25, 0.42);
      arm.position.y = 1.32;
      arm.castShadow = true;

      const elbow = new THREE.Mesh(assets.sphereUnit, assets.chromeMat);
      elbow.scale.setScalar(0.55);
      elbow.position.y = 1.32;

      const claw = new THREE.Mesh(assets.boxUnit, assets.chromeMat);
      claw.scale.set(1.38, 0.36, 0.62);
      claw.position.y = 2.38;

      g.add(base, arm, elbow, claw);
      g.userData.arm = arm;
      break;
    }

    case ObstacleType.METAL_SPIKES: {
      const plate = new THREE.Mesh(assets.boxUnit, assets.darkMetalMat);
      plate.scale.set(2.45, 0.2, 1.25);
      plate.position.y = 0.1;
      g.add(plate);

      for (let i = -1; i <= 1; i++) {
        const collar = new THREE.Mesh(assets.cylUnit, assets.hazardMetalMat);
        collar.scale.set(0.62, 0.18, 0.62);
        collar.position.set(i * 0.72, 0.24, 0);
        const s = new THREE.Mesh(assets.coneUnit, assets.chromeMat);
        s.scale.set(0.55, 1.12, 0.55);
        s.position.set(i * 0.72, 0.78, 0);
        s.castShadow = true;
        g.add(collar, s);
      }
      break;
    }

    case ObstacleType.MAGNETIC_SWITCH: {
      const pedestal = new THREE.Mesh(assets.cylUnit, assets.darkMetalMat);
      pedestal.scale.set(0.9, 1.2, 0.9);
      pedestal.position.y = 0.6;

      const ring = new THREE.Mesh(assets.torusUnit, assets.chromeMat);
      ring.scale.setScalar(1.25);
      ring.position.y = 1.65;

      const bulb = new THREE.Mesh(assets.octaUnit, assets.switchIdleMat);
      bulb.scale.setScalar(0.85);
      bulb.position.y = 1.65;

      const collar = new THREE.Mesh(assets.boxUnit, assets.hazardMetalMat);
      collar.scale.set(1.2, 0.22, 1.2);
      collar.position.y = 0.12;

      g.add(pedestal, ring, bulb, collar);
      g.userData.switchBulb = bulb;
      break;
    }

    case ObstacleType.STONE_BARRIER: {
      const rock = new THREE.Mesh(assets.boxUnit, assets.stoneMat);
      rock.scale.set(2.45, 1.28, 0.92);
      rock.position.y = 0.64;
      rock.castShadow = true;

      const cap = new THREE.Mesh(assets.boxUnit, assets.stoneMat);
      cap.scale.set(1.95, 0.36, 0.76);
      cap.position.y = 1.38;

      const plinth = new THREE.Mesh(assets.boxUnit, assets.carbonMat);
      plinth.scale.set(2.6, 0.18, 1.05);
      plinth.position.y = 0.09;

      g.add(rock, cap, plinth);
      break;
    }

    case ObstacleType.WOODEN_CRATE: {
      const crate = new THREE.Mesh(assets.boxUnit, assets.woodMat);
      crate.scale.set(1.68, 1.48, 1.68);
      crate.position.y = 0.74;
      crate.castShadow = true;

      const brace1 = new THREE.Mesh(assets.boxUnit, assets.stoneMat);
      brace1.scale.set(1.74, 0.22, 1.74);
      brace1.position.y = 0.74;

      const braceTop = new THREE.Mesh(assets.boxUnit, assets.stoneMat);
      braceTop.scale.set(1.74, 0.14, 1.74);
      braceTop.position.y = 1.42;

      g.add(crate, brace1, braceTop);
      break;
    }

    case ObstacleType.ENERGY_WALL: {
      const pillarL = new THREE.Mesh(assets.boxUnit, assets.stoneMat);
      pillarL.scale.set(0.3, 3.0, 0.38);
      pillarL.position.set(-1.32, 1.5, 0);

      const pillarR = new THREE.Mesh(assets.boxUnit, assets.stoneMat);
      pillarR.scale.set(0.3, 3.0, 0.38);
      pillarR.position.set(1.32, 1.5, 0);

      const capL = new THREE.Mesh(assets.sphereUnit, assets.energyWallMat);
      capL.scale.setScalar(0.45);
      capL.position.set(-1.32, 3.05, 0);

      const capR = new THREE.Mesh(assets.sphereUnit, assets.energyWallMat);
      capR.scale.setScalar(0.45);
      capR.position.set(1.32, 3.05, 0);

      const field = new THREE.Mesh(assets.boxUnit, assets.energyWallMat);
      field.scale.set(2.4, 1.38, 0.16);
      field.position.y = 2.2;

      g.add(pillarL, pillarR, capL, capR, field);
      g.userData.energyField = field;
      break;
    }

    case ObstacleType.LAVA_PIT: {
      const rim = new THREE.Mesh(assets.boxUnit, assets.stoneMat);
      rim.scale.set(2.95, 0.14, 3.65);
      rim.position.y = 0.07;

      const pool = new THREE.Mesh(assets.boxUnit, assets.lavaMat);
      pool.scale.set(2.55, 0.18, 3.25);
      pool.position.y = 0.1;

      g.add(rim, pool);
      break;
    }

    case ObstacleType.ICE_PATCH: {
      const ice = new THREE.Mesh(assets.boxUnit, assets.iceMat);
      ice.scale.set(2.75, 0.14, 3.85);
      ice.position.y = 0.07;

      const shard1 = new THREE.Mesh(assets.coneUnit, assets.iceMat);
      shard1.scale.set(0.62, 1.15, 0.62);
      shard1.position.set(-0.75, 0.58, 0.4);

      const shard2 = new THREE.Mesh(assets.coneUnit, assets.iceMat);
      shard2.scale.set(0.5, 0.9, 0.5);
      shard2.position.set(0.8, 0.45, -0.5);

      g.add(ice, shard1, shard2);
      break;
    }

    case ObstacleType.COLLAPSING_BRIDGE: {
      const plank1 = new THREE.Mesh(assets.boxUnit, assets.woodMat);
      plank1.scale.set(2.62, 0.24, 1.42);
      plank1.position.set(0, 0.2, -0.92);
      plank1.rotation.z = 0.08;

      const plank2 = new THREE.Mesh(assets.boxUnit, assets.woodMat);
      plank2.scale.set(2.62, 0.24, 1.42);
      plank2.position.set(0, 0.2, 0.92);
      plank2.rotation.z = -0.1;

      const warn = new THREE.Mesh(assets.boxUnit, assets.laserMat);
      warn.scale.set(2.62, 0.08, 0.2);
      warn.position.set(0, 0.32, 0);

      g.add(plank1, plank2, warn);
      break;
    }

    case ObstacleType.LASER_BEAM: {
      const emitL = new THREE.Mesh(assets.cylUnit, assets.stoneMat);
      emitL.scale.set(0.34, 1.65, 0.34);
      emitL.position.set(-1.35, 0.82, 0);

      const emitR = new THREE.Mesh(assets.cylUnit, assets.stoneMat);
      emitR.scale.set(0.34, 1.65, 0.34);
      emitR.position.set(1.35, 0.82, 0);

      const headL = new THREE.Mesh(assets.sphereUnit, assets.laserMat);
      headL.scale.setScalar(0.42);
      headL.position.set(-1.35, 0.88, 0);

      const headR = new THREE.Mesh(assets.sphereUnit, assets.laserMat);
      headR.scale.setScalar(0.42);
      headR.position.set(1.35, 0.88, 0);

      const beam = new THREE.Mesh(assets.cylUnit, assets.laserMat);
      beam.scale.set(0.16, 2.7, 0.16);
      beam.rotation.z = Math.PI / 2;
      beam.position.y = 0.88;

      g.add(emitL, emitR, headL, headR, beam);
      g.userData.laserBeam = beam;
      break;
    }
  }

  return g;
}

export function buildDetailedCollectibleMesh(
  type: CollectibleType,
  assets: SharedAssets
): THREE.Group {
  const g = new THREE.Group();
  switch (type) {
    case CollectibleType.COIN: {
      const disc = new THREE.Mesh(assets.cylUnit, assets.coinMat);
      disc.scale.set(0.86, 0.16, 0.86);
      disc.rotation.x = Math.PI / 2;
      const ring = new THREE.Mesh(assets.torusUnit, assets.coinMat);
      ring.scale.setScalar(0.88);
      const inner = new THREE.Mesh(assets.octaUnit, assets.goldCoinMat);
      inner.scale.setScalar(0.32);
      g.add(disc, ring, inner);
      break;
    }
    case CollectibleType.GOLDEN_COIN: {
      const disc = new THREE.Mesh(assets.cylUnit, assets.goldCoinMat);
      disc.scale.set(1.14, 0.2, 1.14);
      disc.rotation.x = Math.PI / 2;
      const ring = new THREE.Mesh(assets.torusUnit, assets.goldCoinMat);
      ring.scale.setScalar(1.16);
      const gem = new THREE.Mesh(assets.octaUnit, assets.chromeMat);
      gem.scale.setScalar(0.48);
      g.add(disc, ring, gem);
      break;
    }
    case CollectibleType.KEY: {
      const bow = new THREE.Mesh(assets.torusUnit, assets.keyMat);
      bow.scale.setScalar(0.78);
      bow.position.y = 0.36;
      const gem = new THREE.Mesh(assets.octaUnit, assets.chromeMat);
      gem.scale.setScalar(0.35);
      gem.position.y = 0.36;
      const shaft = new THREE.Mesh(assets.boxUnit, assets.keyMat);
      shaft.scale.set(0.18, 0.88, 0.18);
      shaft.position.y = -0.24;
      const tooth = new THREE.Mesh(assets.boxUnit, assets.keyMat);
      tooth.scale.set(0.38, 0.16, 0.18);
      tooth.position.set(0.2, -0.52, 0);
      g.add(bow, gem, shaft, tooth);
      break;
    }
    case CollectibleType.ENERGY_ORB: {
      const core = new THREE.Mesh(assets.sphereUnit, assets.orbMat);
      core.scale.setScalar(0.86);
      const ring = new THREE.Mesh(assets.torusUnit, assets.chromeMat);
      ring.scale.setScalar(1.08);
      const ring2 = new THREE.Mesh(assets.torusUnit, assets.orbMat);
      ring2.scale.setScalar(1.22);
      ring2.rotation.y = Math.PI / 2;
      g.add(core, ring, ring2);
      break;
    }
    case CollectibleType.MYSTERY_CAPSULE: {
      const body = new THREE.Mesh(assets.cylUnit, assets.capsuleMat);
      body.scale.set(0.88, 1.0, 0.88);
      const cap = new THREE.Mesh(assets.sphereUnit, assets.goldCoinMat);
      cap.scale.setScalar(0.9);
      cap.position.y = 0.45;
      const bot = new THREE.Mesh(assets.sphereUnit, assets.chromeMat);
      bot.scale.setScalar(0.9);
      bot.position.y = -0.45;
      const belt = new THREE.Mesh(assets.torusUnit, assets.goldCoinMat);
      belt.scale.setScalar(0.95);
      belt.rotation.x = Math.PI / 2;
      g.add(body, cap, bot, belt);
      break;
    }
    case CollectibleType.METAL_CRYSTAL: {
      const shard = new THREE.Mesh(assets.octaUnit, assets.crystalMat);
      shard.scale.set(0.88, 1.45, 0.88);
      const halo = new THREE.Mesh(assets.torusUnit, assets.chromeMat);
      halo.scale.setScalar(1.15);
      halo.rotation.x = Math.PI / 3;
      const halo2 = new THREE.Mesh(assets.torusUnit, assets.crystalMat);
      halo2.scale.setScalar(1.25);
      halo2.rotation.y = Math.PI / 3;
      g.add(shard, halo, halo2);
      break;
    }
  }
  return g;
}

export function getPowerUpColor(type: PowerUpType): number {
  switch (type) {
    case PowerUpType.SUPERCHARGE:
      return 0x38bdf8;
    case PowerUpType.SHIELD:
      return 0x60a5fa;
    case PowerUpType.COIN_MAGNET:
      return 0xfacc15;
    case PowerUpType.DOUBLE_REWARDS:
      return 0xf59e0b;
    case PowerUpType.SLOW_MOTION:
      return 0xa855f7;
    case PowerUpType.ENERGY_BURST:
      return 0xef4444;
    case PowerUpType.INVINCIBILITY:
      return 0xfef08a;
    case PowerUpType.LUCKY_MAGNET:
      return 0x34d399;
  }
}

export function buildDetailedPowerUpMesh(
  type: PowerUpType,
  assets: SharedAssets
): THREE.Group {
  const g = new THREE.Group();
  const hex = getPowerUpColor(type);
  const mat = new THREE.MeshStandardMaterial({
    color: hex,
    emissive: hex,
    emissiveIntensity: 1.15,
    metalness: 0.45,
    roughness: 0.2,
  });
  const core = new THREE.Mesh(assets.octaUnit, mat);
  core.scale.setScalar(1.12);
  const ring1 = new THREE.Mesh(assets.torusUnit, assets.chromeMat);
  ring1.scale.setScalar(1.38);
  const ring2 = new THREE.Mesh(assets.torusUnit, mat);
  ring2.scale.setScalar(1.6);
  ring2.rotation.y = Math.PI / 2;
  const beacon = new THREE.Mesh(assets.cylUnit, mat);
  beacon.scale.set(0.12, 2.2, 0.12);
  g.add(core, ring1, ring2, beacon);
  g.userData.mat = mat;
  return g;
}
