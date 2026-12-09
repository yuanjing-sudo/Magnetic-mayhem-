import * as THREE from 'three';
import { BossType, EnemyType } from './types';
import { SharedAssets } from './proceduralMaterials';

export function buildDetailedEnemyMesh(
  type: EnemyType,
  assets: SharedAssets
): THREE.Group {
  const g = new THREE.Group();

  switch (type) {
    case EnemyType.MINI_BOT: {
      // 8-part scout chaser
      const chassis = new THREE.Mesh(assets.boxUnit, assets.darkMetalMat);
      chassis.scale.set(1.05, 0.72, 1.05);
      chassis.position.y = 0.62;
      chassis.castShadow = true;

      const dome = new THREE.Mesh(assets.sphereUnit, assets.chromeMat);
      dome.scale.set(0.78, 0.45, 0.78);
      dome.position.y = 1.02;

      const visor = new THREE.Mesh(assets.boxUnit, assets.enemyRedEyeMat);
      visor.scale.set(0.84, 0.2, 0.16);
      visor.position.set(0, 0.72, 0.54);

      const bumper = new THREE.Mesh(assets.boxUnit, assets.hazardMetalMat);
      bumper.scale.set(1.16, 0.2, 0.28);
      bumper.position.set(0, 0.34, 0.52);

      const wheelL = new THREE.Mesh(assets.cylUnit, assets.chromeMat);
      wheelL.scale.set(0.52, 0.24, 0.52);
      wheelL.rotation.z = Math.PI / 2;
      wheelL.position.set(-0.62, 0.26, 0);

      const wheelR = new THREE.Mesh(assets.cylUnit, assets.chromeMat);
      wheelR.scale.set(0.52, 0.24, 0.52);
      wheelR.rotation.z = Math.PI / 2;
      wheelR.position.set(0.62, 0.26, 0);

      const antenna = new THREE.Mesh(assets.cylUnit, assets.chromeMat);
      antenna.scale.set(0.07, 0.45, 0.07);
      antenna.position.set(0.24, 1.35, -0.15);

      const tip = new THREE.Mesh(assets.sphereUnit, assets.enemyOrangeMat);
      tip.scale.setScalar(0.18);
      tip.position.set(0.24, 1.6, -0.15);

      g.add(chassis, dome, visor, bumper, wheelL, wheelR, antenna, tip);
      g.userData.wheels = [wheelL, wheelR];
      break;
    }

    case EnemyType.SWARM_BOT: {
      // 7-part micro-interceptor
      const hull = new THREE.Mesh(assets.hexUnit, assets.carbonMat);
      hull.scale.set(0.88, 0.65, 0.88);
      hull.position.y = 0.55;
      hull.castShadow = true;

      const cap = new THREE.Mesh(assets.octaUnit, assets.enemyOrangeMat);
      cap.scale.setScalar(0.5);
      cap.position.y = 0.98;

      const eye = new THREE.Mesh(assets.sphereUnit, assets.enemyRedEyeMat);
      eye.scale.setScalar(0.28);
      eye.position.set(0, 0.58, 0.42);

      const finL = new THREE.Mesh(assets.boxUnit, assets.chromeMat);
      finL.scale.set(0.14, 0.55, 0.65);
      finL.position.set(-0.5, 0.58, -0.08);
      finL.rotation.z = 0.22;

      const finR = new THREE.Mesh(assets.boxUnit, assets.chromeMat);
      finR.scale.set(0.14, 0.55, 0.65);
      finR.position.set(0.5, 0.58, -0.08);
      finR.rotation.z = -0.22;

      const skids = new THREE.Mesh(assets.boxUnit, assets.darkMetalMat);
      skids.scale.set(0.95, 0.14, 0.92);
      skids.position.y = 0.14;

      g.add(hull, cap, eye, finL, finR, skids);
      g.userData.spinner = cap;
      break;
    }

    case EnemyType.HEAVY_ROBOT: {
      // 11-part armored juggernaut
      const treadsL = new THREE.Mesh(assets.boxUnit, assets.carbonMat);
      treadsL.scale.set(0.58, 0.56, 1.9);
      treadsL.position.set(-0.78, 0.28, 0);

      const treadsR = new THREE.Mesh(assets.boxUnit, assets.carbonMat);
      treadsR.scale.set(0.58, 0.56, 1.9);
      treadsR.position.set(0.78, 0.28, 0);

      const pelvis = new THREE.Mesh(assets.boxUnit, assets.darkMetalMat);
      pelvis.scale.set(1.6, 0.45, 1.2);
      pelvis.position.y = 0.68;

      const torso = new THREE.Mesh(assets.boxUnit, assets.rustMetalMat);
      torso.scale.set(1.95, 1.45, 1.45);
      torso.position.y = 1.55;
      torso.castShadow = true;

      const chestPlate = new THREE.Mesh(assets.boxUnit, assets.hazardMetalMat);
      chestPlate.scale.set(1.55, 0.85, 0.25);
      chestPlate.position.set(0, 1.55, 0.78);

      const shoulderL = new THREE.Mesh(assets.boxUnit, assets.chromeMat);
      shoulderL.scale.set(0.62, 0.92, 1.35);
      shoulderL.position.set(-1.26, 1.88, 0);

      const shoulderR = new THREE.Mesh(assets.boxUnit, assets.chromeMat);
      shoulderR.scale.set(0.62, 0.92, 1.35);
      shoulderR.position.set(1.26, 1.88, 0);

      const head = new THREE.Mesh(assets.boxUnit, assets.darkMetalMat);
      head.scale.set(0.95, 0.55, 0.95);
      head.position.y = 2.45;

      const eyeSlit = new THREE.Mesh(assets.boxUnit, assets.enemyRedEyeMat);
      eyeSlit.scale.set(0.82, 0.18, 0.18);
      eyeSlit.position.set(0, 2.46, 0.5);

      const exhaustL = new THREE.Mesh(assets.cylUnit, assets.chromeMat);
      exhaustL.scale.set(0.24, 0.85, 0.24);
      exhaustL.position.set(-0.62, 2.55, -0.58);

      const exhaustR = new THREE.Mesh(assets.cylUnit, assets.chromeMat);
      exhaustR.scale.set(0.24, 0.85, 0.24);
      exhaustR.position.set(0.62, 2.55, -0.58);

      g.add(
        treadsL,
        treadsR,
        pelvis,
        torso,
        chestPlate,
        shoulderL,
        shoulderR,
        head,
        eyeSlit,
        exhaustL,
        exhaustR
      );
      break;
    }

    case EnemyType.FLYING_DRONE: {
      // 9-part twin-rotor hunter drone
      const pod = new THREE.Mesh(assets.sphereUnit, assets.chromeMat);
      pod.scale.set(1.28, 0.72, 1.35);
      pod.position.y = 1.85;
      pod.castShadow = true;

      const belly = new THREE.Mesh(assets.cylUnit, assets.darkMetalMat);
      belly.scale.set(0.82, 0.28, 0.82);
      belly.position.y = 1.48;

      const eye = new THREE.Mesh(assets.sphereUnit, assets.enemyRedEyeMat);
      eye.scale.setScalar(0.42);
      eye.position.set(0, 1.82, 0.58);

      const armL = new THREE.Mesh(assets.boxUnit, assets.darkMetalMat);
      armL.scale.set(0.95, 0.14, 0.2);
      armL.position.set(-0.78, 1.98, 0);

      const armR = new THREE.Mesh(assets.boxUnit, assets.darkMetalMat);
      armR.scale.set(0.95, 0.14, 0.2);
      armR.position.set(0.78, 1.98, 0);

      const shroudL = new THREE.Mesh(assets.torusUnit, assets.enemyOrangeMat);
      shroudL.scale.setScalar(0.68);
      shroudL.rotation.x = Math.PI / 2;
      shroudL.position.set(-1.22, 2.02, 0);

      const shroudR = new THREE.Mesh(assets.torusUnit, assets.enemyOrangeMat);
      shroudR.scale.setScalar(0.68);
      shroudR.rotation.x = Math.PI / 2;
      shroudR.position.set(1.22, 2.02, 0);

      const bladeL = new THREE.Mesh(assets.boxUnit, assets.chromeMat);
      bladeL.scale.set(1.1, 0.04, 0.14);
      bladeL.position.set(-1.22, 2.04, 0);

      const bladeR = new THREE.Mesh(assets.boxUnit, assets.chromeMat);
      bladeR.scale.set(1.1, 0.04, 0.14);
      bladeR.position.set(1.22, 2.04, 0);

      g.add(pod, belly, eye, armL, armR, shroudL, shroudR, bladeL, bladeR);
      g.userData.rotors = [bladeL, bladeR];
      break;
    }

    case EnemyType.MAGNETIC_HUNTER: {
      // 8-part sleek interceptor
      const fuselage = new THREE.Mesh(assets.coneUnit, assets.enemyPurpleMat);
      fuselage.scale.set(1.28, 2.0, 1.28);
      fuselage.rotation.x = Math.PI / 2;
      fuselage.position.y = 1.05;
      fuselage.castShadow = true;

      const wingL = new THREE.Mesh(assets.boxUnit, assets.carbonMat);
      wingL.scale.set(1.15, 0.12, 0.85);
      wingL.position.set(-0.92, 0.98, -0.2);
      wingL.rotation.z = -0.25;

      const wingR = new THREE.Mesh(assets.boxUnit, assets.carbonMat);
      wingR.scale.set(1.15, 0.12, 0.85);
      wingR.position.set(0.92, 0.98, -0.2);
      wingR.rotation.z = 0.25;

      const ring = new THREE.Mesh(assets.torusUnit, assets.chromeMat);
      ring.scale.setScalar(1.38);
      ring.position.y = 1.05;

      const core = new THREE.Mesh(assets.octaUnit, assets.enemyRedEyeMat);
      core.scale.setScalar(0.55);
      core.position.set(0, 1.05, 0.82);

      const thruster = new THREE.Mesh(assets.cylUnit, assets.enemyCyanMat);
      thruster.scale.set(0.5, 0.4, 0.5);
      thruster.rotation.x = Math.PI / 2;
      thruster.position.set(0, 1.05, -1.05);

      g.add(fuselage, wingL, wingR, ring, core, thruster);
      g.userData.spinner = ring;
      break;
    }

    case EnemyType.ROLLING_BALL: {
      // 6-part spiked demolition orb
      const ball = new THREE.Mesh(assets.sphereUnit, assets.chromeMat);
      ball.scale.setScalar(1.72);
      ball.position.y = 0.86;
      ball.castShadow = true;

      const band1 = new THREE.Mesh(assets.torusUnit, assets.enemyRedEyeMat);
      band1.scale.setScalar(1.78);
      band1.position.y = 0.86;

      const band2 = new THREE.Mesh(assets.torusUnit, assets.darkMetalMat);
      band2.scale.setScalar(1.78);
      band2.rotation.y = Math.PI / 2;
      band2.position.y = 0.86;

      const spikes = new THREE.Mesh(assets.octaUnit, assets.darkMetalMat);
      spikes.scale.setScalar(2.05);
      spikes.position.y = 0.86;

      g.add(ball, band1, band2, spikes);
      break;
    }

    case EnemyType.ELITE_MECH: {
      // 10-part twin-blade vanguard mech
      const legs = new THREE.Mesh(assets.boxUnit, assets.carbonMat);
      legs.scale.set(1.2, 0.9, 0.9);
      legs.position.y = 0.45;

      const torso = new THREE.Mesh(assets.boxUnit, assets.darkMetalMat);
      torso.scale.set(1.55, 1.45, 1.25);
      torso.position.y = 1.55;
      torso.castShadow = true;

      const crest = new THREE.Mesh(assets.coneUnit, assets.enemyPurpleMat);
      crest.scale.set(0.9, 0.85, 0.9);
      crest.position.y = 2.65;

      const halo = new THREE.Mesh(assets.torusUnit, assets.enemyPurpleMat);
      halo.scale.setScalar(1.8);
      halo.position.set(0, 1.65, -0.35);

      const visor = new THREE.Mesh(assets.boxUnit, assets.enemyRedEyeMat);
      visor.scale.set(1.25, 0.24, 0.25);
      visor.position.set(0, 1.95, 0.66);

      const bladeL = new THREE.Mesh(assets.coneUnit, assets.chromeMat);
      bladeL.scale.set(0.42, 1.55, 0.42);
      bladeL.rotation.x = Math.PI / 3;
      bladeL.position.set(-1.12, 1.45, 0.45);

      const bladeR = new THREE.Mesh(assets.coneUnit, assets.chromeMat);
      bladeR.scale.set(0.42, 1.55, 0.42);
      bladeR.rotation.x = Math.PI / 3;
      bladeR.position.set(1.12, 1.45, 0.45);

      g.add(legs, torso, crest, halo, visor, bladeL, bladeR);
      g.userData.spinner = halo;
      break;
    }
  }

  return g;
}

export function buildDetailedBossMesh(
  type: BossType,
  assets: SharedAssets
): THREE.Group {
  const g = new THREE.Group();
  const primaryMat =
    type === BossType.MAGNO_TITAN
      ? assets.rustMetalMat
      : type === BossType.POLARITY_DEVOURER
        ? assets.enemyPurpleMat
        : assets.chromeMat;

  // Tracked Dreadnought Base
  const treadL = new THREE.Mesh(assets.boxUnit, assets.carbonMat);
  treadL.scale.set(1.4, 1.1, 4.4);
  treadL.position.set(-2.4, 0.55, 0);

  const treadR = new THREE.Mesh(assets.boxUnit, assets.carbonMat);
  treadR.scale.set(1.4, 1.1, 4.4);
  treadR.position.set(2.4, 0.55, 0);

  const chassis = new THREE.Mesh(assets.boxUnit, assets.darkMetalMat);
  chassis.scale.set(5.4, 3.8, 3.6);
  chassis.position.y = 3.0;
  chassis.castShadow = true;

  const chestArmor = new THREE.Mesh(assets.boxUnit, primaryMat);
  chestArmor.scale.set(5.8, 2.2, 3.9);
  chestArmor.position.y = 3.6;

  // Reactor Core
  const coreRing = new THREE.Mesh(assets.torusUnit, assets.enemyRedEyeMat);
  coreRing.scale.setScalar(2.35);
  coreRing.position.set(0, 3.3, 2.05);

  const coreOrb = new THREE.Mesh(assets.octaUnit, assets.enemyOrangeMat);
  coreOrb.scale.setScalar(1.45);
  coreOrb.position.set(0, 3.3, 2.15);

  // Dual Articulated Missile Cannons
  const turretL = new THREE.Mesh(assets.cylUnit, assets.chromeMat);
  turretL.scale.set(1.25, 2.8, 1.25);
  turretL.rotation.x = Math.PI / 2;
  turretL.position.set(-3.4, 3.8, 1.0);

  const turretR = new THREE.Mesh(assets.cylUnit, assets.chromeMat);
  turretR.scale.set(1.25, 2.8, 1.25);
  turretR.rotation.x = Math.PI / 2;
  turretR.position.set(3.4, 3.8, 1.0);

  const crown = new THREE.Mesh(assets.boxUnit, assets.hazardMetalMat);
  crown.scale.set(3.6, 0.95, 2.2);
  crown.position.y = 5.5;

  const visor = new THREE.Mesh(assets.boxUnit, assets.enemyRedEyeMat);
  visor.scale.set(2.6, 0.32, 0.3);
  visor.position.set(0, 5.45, 1.15);

  // Shoulder Missile Pods & Sensor Radar
  const podL = new THREE.Mesh(assets.boxUnit, assets.hazardMetalMat);
  podL.scale.set(1.4, 1.35, 2.2);
  podL.position.set(-3.45, 5.2, -0.4);

  const podR = new THREE.Mesh(assets.boxUnit, assets.hazardMetalMat);
  podR.scale.set(1.4, 1.35, 2.2);
  podR.position.set(3.45, 5.2, -0.4);

  const finL = new THREE.Mesh(assets.boxUnit, primaryMat);
  finL.scale.set(0.35, 2.8, 1.6);
  finL.position.set(-2.2, 6.2, -1.2);
  finL.rotation.z = 0.25;

  const finR = new THREE.Mesh(assets.boxUnit, primaryMat);
  finR.scale.set(0.35, 2.8, 1.6);
  finR.position.set(2.2, 6.2, -1.2);
  finR.rotation.z = -0.25;

  const radarMast = new THREE.Mesh(assets.cylUnit, assets.chromeMat);
  radarMast.scale.set(0.18, 1.6, 0.18);
  radarMast.position.set(0, 6.6, -0.6);

  const radarDish = new THREE.Mesh(assets.octaUnit, assets.enemyRedEyeMat);
  radarDish.scale.setScalar(0.65);
  radarDish.position.set(0, 7.5, -0.6);

  // Detachable Front Armor Plates (visible shield segments)
  const armorPlates: THREE.Mesh[] = [];
  for (let i = -1; i <= 1; i++) {
    const plate = new THREE.Mesh(assets.boxUnit, assets.brassMat);
    plate.scale.set(1.55, 1.85, 0.32);
    plate.position.set(i * 1.85, 2.6, 2.25);
    armorPlates.push(plate);
    g.add(plate);
  }

  g.add(
    treadL,
    treadR,
    chassis,
    chestArmor,
    coreRing,
    coreOrb,
    turretL,
    turretR,
    crown,
    visor,
    podL,
    podR,
    finL,
    finR,
    radarMast,
    radarDish
  );
  g.userData.coreOrb = coreOrb;
  g.userData.coreRing = coreRing;
  g.userData.armorPlates = armorPlates;
  return g;
}
