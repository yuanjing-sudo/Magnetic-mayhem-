import * as THREE from 'three';
import { SharedAssets } from './proceduralMaterials';

export interface LandmarkMaterialSet {
  primaryMat: THREE.MeshStandardMaterial;
  secondaryMat: THREE.MeshStandardMaterial;
  accentMat: THREE.MeshStandardMaterial;
}

export function buildBiomeSecondaryLandmark(
  group: THREE.Group,
  animatedParts: THREE.Object3D[],
  style: string,
  assets: SharedAssets,
  mats: LandmarkMaterialSet,
  rng: () => number
): void {
  switch (style) {
    case 'city':
      buildCityMaglevBridge(group, animatedParts, assets, mats, rng);
      break;
    case 'factory':
      buildFactoryAssemblyCrane(group, animatedParts, assets, mats, rng);
      break;
    case 'crystal':
      buildCrystalGeodeArch(group, animatedParts, assets, mats, rng);
      break;
    case 'space':
      buildSpaceTelemetryRing(group, animatedParts, assets, mats, rng);
      break;
    case 'volcano':
      buildVolcanoFoundryPylon(group, animatedParts, assets, mats, rng);
      break;
    case 'ice':
      buildCryoAuroraPylon(group, animatedParts, assets, mats, rng);
      break;
    case 'cyber':
      buildCyberTrafficPortal(group, animatedParts, assets, mats, rng);
      break;
    case 'jungle':
      buildJungleSporeBridge(group, animatedParts, assets, mats, rng);
      break;
    case 'sky':
      buildSkyCruiserHovercraft(group, animatedParts, assets, mats, rng);
      break;
    default:
      buildTempleAstrolabeGate(group, animatedParts, assets, mats, rng);
      break;
  }
}

function buildCityMaglevBridge(
  group: THREE.Group,
  animatedParts: THREE.Object3D[],
  assets: SharedAssets,
  mats: LandmarkMaterialSet,
  rng: () => number
): void {
  const height = 10 + rng() * 3;
  const beam = new THREE.Mesh(assets.boxUnit, mats.secondaryMat);
  beam.scale.set(28, 0.9, 2.4);
  beam.position.set(0, height, 0);

  const railL = new THREE.Mesh(assets.boxUnit, mats.accentMat);
  railL.scale.set(28, 0.16, 0.25);
  railL.position.set(0, height + 0.55, 0.8);

  const railR = new THREE.Mesh(assets.boxUnit, mats.accentMat);
  railR.scale.set(28, 0.16, 0.25);
  railR.position.set(0, height + 0.55, -0.8);

  const pod = new THREE.Group();
  const hull = new THREE.Mesh(assets.boxUnit, mats.primaryMat);
  hull.scale.set(5.4, 1.35, 1.8);
  const nose = new THREE.Mesh(assets.coneUnit, mats.accentMat);
  nose.scale.set(0.95, 1.6, 0.95);
  nose.rotation.z = -Math.PI / 2;
  nose.position.set(3.4, 0, 0);
  const tail = new THREE.Mesh(assets.coneUnit, mats.accentMat);
  tail.scale.set(0.95, 1.6, 0.95);
  tail.rotation.z = Math.PI / 2;
  tail.position.set(-3.4, 0, 0);
  pod.add(hull, nose, tail);
  pod.position.set(0, height + 1.3, 0);
  pod.userData.oscillateX = true;
  animatedParts.push(pod);

  const pillarL = new THREE.Mesh(assets.boxUnit, mats.primaryMat);
  pillarL.scale.set(1.4, height, 1.4);
  pillarL.position.set(-12.5, height * 0.5, 0);

  const pillarR = new THREE.Mesh(assets.boxUnit, mats.primaryMat);
  pillarR.scale.set(1.4, height, 1.4);
  pillarR.position.set(12.5, height * 0.5, 0);

  group.add(beam, railL, railR, pod, pillarL, pillarR);
}

function buildFactoryAssemblyCrane(
  group: THREE.Group,
  animatedParts: THREE.Object3D[],
  assets: SharedAssets,
  mats: LandmarkMaterialSet,
  rng: () => number
): void {
  const height = 9.2 + rng() * 1.5;
  const truss = new THREE.Mesh(assets.boxUnit, mats.secondaryMat);
  truss.scale.set(20, 1.1, 1.8);
  truss.position.set(0, height, 0);

  const hazardTrim = new THREE.Mesh(assets.boxUnit, assets.hazardMetalMat);
  hazardTrim.scale.set(18, 0.35, 1.9);
  hazardTrim.position.set(0, height - 0.6, 0);

  const trolley = new THREE.Group();
  const carriage = new THREE.Mesh(assets.boxUnit, assets.chromeMat);
  carriage.scale.set(2.4, 0.9, 2.2);
  const cable = new THREE.Mesh(assets.cylUnit, mats.primaryMat);
  cable.scale.set(0.14, 2.8, 0.14);
  cable.position.set(0, -1.7, 0);
  const magnetHook = new THREE.Mesh(assets.torusUnit, mats.accentMat);
  magnetHook.scale.setScalar(1.1);
  magnetHook.position.set(0, -3.2, 0);
  trolley.add(carriage, cable, magnetHook);
  trolley.position.set(0, height - 0.3, 0);
  trolley.userData.oscillateX = true;
  animatedParts.push(trolley);

  const legL = new THREE.Mesh(assets.boxUnit, mats.primaryMat);
  legL.scale.set(1.2, height, 1.2);
  legL.position.set(-9.2, height * 0.5, 0);
  const legR = new THREE.Mesh(assets.boxUnit, mats.primaryMat);
  legR.scale.set(1.2, height, 1.2);
  legR.position.set(9.2, height * 0.5, 0);

  group.add(truss, hazardTrim, trolley, legL, legR);
}

function buildCrystalGeodeArch(
  group: THREE.Group,
  animatedParts: THREE.Object3D[],
  assets: SharedAssets,
  mats: LandmarkMaterialSet,
  rng: () => number
): void {
  const crystalCount = 5;
  for (let i = 0; i < crystalCount; i++) {
    const t = i / (crystalCount - 1);
    const angle = -Math.PI * 0.42 + t * Math.PI * 0.84;
    const x = Math.sin(angle) * 9.5;
    const y = 3.2 + Math.cos(angle) * 6.8;
    const shard = new THREE.Mesh(assets.octaUnit, i % 2 === 0 ? mats.accentMat : mats.primaryMat);
    const s = 1.4 + rng() * 1.1;
    shard.scale.set(s * 0.65, s * 2.1, s * 0.65);
    shard.position.set(x, y, 0);
    shard.rotation.z = -angle * 0.9;
    group.add(shard);
  }

  const coreGem = new THREE.Mesh(assets.octaUnit, mats.accentMat);
  coreGem.scale.setScalar(1.35);
  coreGem.position.set(0, 10.6, 0);
  animatedParts.push(coreGem);
  group.add(coreGem);
}

function buildSpaceTelemetryRing(
  group: THREE.Group,
  animatedParts: THREE.Object3D[],
  assets: SharedAssets,
  mats: LandmarkMaterialSet,
  _rng: () => number
): void {
  const outerRing = new THREE.Mesh(assets.torusUnit, mats.secondaryMat);
  outerRing.scale.setScalar(10.8);
  outerRing.position.set(0, 3.2, 0);

  const innerSpin = new THREE.Mesh(assets.torusUnit, mats.accentMat);
  innerSpin.scale.setScalar(9.6);
  innerSpin.position.set(0, 3.2, 0);
  animatedParts.push(innerSpin);

  const beaconL = new THREE.Mesh(assets.sphereUnit, mats.accentMat);
  beaconL.scale.setScalar(0.55);
  beaconL.position.set(-10.5, 3.2, 0);
  const beaconR = new THREE.Mesh(assets.sphereUnit, mats.accentMat);
  beaconR.scale.setScalar(0.55);
  beaconR.position.set(10.5, 3.2, 0);

  const solarL = new THREE.Mesh(assets.boxUnit, mats.primaryMat);
  solarL.scale.set(4.8, 0.12, 1.8);
  solarL.position.set(-13.2, 5.2, 0);
  const solarR = new THREE.Mesh(assets.boxUnit, mats.primaryMat);
  solarR.scale.set(4.8, 0.12, 1.8);
  solarR.position.set(13.2, 5.2, 0);

  group.add(outerRing, innerSpin, beaconL, beaconR, solarL, solarR);
}

function buildVolcanoFoundryPylon(
  group: THREE.Group,
  animatedParts: THREE.Object3D[],
  assets: SharedAssets,
  mats: LandmarkMaterialSet,
  _rng: () => number
): void {
  const bridge = new THREE.Mesh(assets.boxUnit, mats.primaryMat);
  bridge.scale.set(22, 0.85, 2.2);
  bridge.position.set(0, 8.8, 0);

  const magmaPipe = new THREE.Mesh(assets.cylUnit, mats.accentMat);
  magmaPipe.scale.set(0.45, 22, 0.45);
  magmaPipe.rotation.z = Math.PI / 2;
  magmaPipe.position.set(0, 8.1, 0);

  const crucible = new THREE.Group();
  const pot = new THREE.Mesh(assets.cylUnit, mats.secondaryMat);
  pot.scale.set(1.2, 1.6, 1.2);
  const glow = new THREE.Mesh(assets.sphereUnit, mats.accentMat);
  glow.scale.setScalar(0.95);
  glow.position.y = 0.65;
  crucible.add(pot, glow);
  crucible.position.set(0, 6.8, 0);
  crucible.userData.oscillateX = true;
  animatedParts.push(crucible);

  const towerL = new THREE.Mesh(assets.coneUnit, mats.primaryMat);
  towerL.scale.set(2.4, 9.5, 2.4);
  towerL.position.set(-10.5, 4.75, 0);
  const towerR = new THREE.Mesh(assets.coneUnit, mats.primaryMat);
  towerR.scale.set(2.4, 9.5, 2.4);
  towerR.position.set(10.5, 4.75, 0);

  group.add(bridge, magmaPipe, crucible, towerL, towerR);
}

function buildCryoAuroraPylon(
  group: THREE.Group,
  animatedParts: THREE.Object3D[],
  assets: SharedAssets,
  mats: LandmarkMaterialSet,
  _rng: () => number
): void {
  const archSpan = new THREE.Mesh(assets.torusUnit, mats.accentMat);
  archSpan.scale.set(10.5, 6.2, 1.5);
  archSpan.position.set(0, 5.5, 0);

  const spireL = new THREE.Mesh(assets.coneUnit, mats.primaryMat);
  spireL.scale.set(1.8, 8.5, 1.8);
  spireL.position.set(-10.2, 4.2, 0);

  const spireR = new THREE.Mesh(assets.coneUnit, mats.primaryMat);
  spireR.scale.set(1.8, 8.5, 1.8);
  spireR.position.set(10.2, 4.2, 0);

  const cryoRing = new THREE.Mesh(assets.octaUnit, mats.accentMat);
  cryoRing.scale.setScalar(1.25);
  cryoRing.position.set(0, 11.4, 0);
  animatedParts.push(cryoRing);

  group.add(archSpan, spireL, spireR, cryoRing);
}

function buildCyberTrafficPortal(
  group: THREE.Group,
  animatedParts: THREE.Object3D[],
  assets: SharedAssets,
  mats: LandmarkMaterialSet,
  _rng: () => number
): void {
  const frameL = new THREE.Mesh(assets.boxUnit, mats.secondaryMat);
  frameL.scale.set(1.1, 9.4, 1.4);
  frameL.position.set(-8.6, 4.7, 0);

  const frameR = new THREE.Mesh(assets.boxUnit, mats.secondaryMat);
  frameR.scale.set(1.1, 9.4, 1.4);
  frameR.position.set(8.6, 4.7, 0);

  const topSign = new THREE.Mesh(assets.boxUnit, mats.primaryMat);
  topSign.scale.set(18.5, 1.6, 1.5);
  topSign.position.set(0, 9.2, 0);

  const chevronL = new THREE.Mesh(assets.boxUnit, mats.accentMat);
  chevronL.scale.set(2.8, 0.35, 1.7);
  chevronL.position.set(-3.2, 9.2, 0);
  chevronL.rotation.z = 0.35;

  const chevronR = new THREE.Mesh(assets.boxUnit, mats.accentMat);
  chevronR.scale.set(2.8, 0.35, 1.7);
  chevronR.position.set(3.2, 9.2, 0);
  chevronR.rotation.z = -0.35;

  const droneBeacon = new THREE.Mesh(assets.octaUnit, mats.accentMat);
  droneBeacon.scale.setScalar(0.9);
  droneBeacon.position.set(0, 10.7, 0);
  animatedParts.push(droneBeacon);

  group.add(frameL, frameR, topSign, chevronL, chevronR, droneBeacon);
}

function buildJungleSporeBridge(
  group: THREE.Group,
  animatedParts: THREE.Object3D[],
  assets: SharedAssets,
  mats: LandmarkMaterialSet,
  _rng: () => number
): void {
  const vine = new THREE.Mesh(assets.torusUnit, mats.primaryMat);
  vine.scale.set(9.2, 4.8, 1.2);
  vine.position.set(0, 6.2, 0);

  for (let i = -2; i <= 2; i++) {
    const lantern = new THREE.Mesh(assets.sphereUnit, mats.accentMat);
    lantern.scale.setScalar(0.55);
    lantern.position.set(i * 2.8, 10.2 - Math.abs(i) * 0.7, 0);
    animatedParts.push(lantern);
    group.add(lantern);
  }

  group.add(vine);
}

function buildSkyCruiserHovercraft(
  group: THREE.Group,
  animatedParts: THREE.Object3D[],
  assets: SharedAssets,
  mats: LandmarkMaterialSet,
  rng: () => number
): void {
  const hull = new THREE.Group();
  const body = new THREE.Mesh(assets.cylUnit, mats.primaryMat);
  body.scale.set(1.5, 6.2, 1.5);
  body.rotation.z = Math.PI / 2;

  const wing = new THREE.Mesh(assets.boxUnit, mats.secondaryMat);
  wing.scale.set(2.2, 0.2, 6.4);

  const rotorL = new THREE.Mesh(assets.torusUnit, mats.accentMat);
  rotorL.scale.setScalar(1.2);
  rotorL.rotation.x = Math.PI / 2;
  rotorL.position.set(0, 0.2, -3.2);
  animatedParts.push(rotorL);

  const rotorR = new THREE.Mesh(assets.torusUnit, mats.accentMat);
  rotorR.scale.setScalar(1.2);
  rotorR.rotation.x = Math.PI / 2;
  rotorR.position.set(0, 0.2, 3.2);
  animatedParts.push(rotorR);

  hull.add(body, wing, rotorL, rotorR);
  hull.position.set(0, 10.2 + rng() * 3, 0);
  hull.userData.oscillateX = true;
  animatedParts.push(hull);
  group.add(hull);
}

function buildTempleAstrolabeGate(
  group: THREE.Group,
  animatedParts: THREE.Object3D[],
  assets: SharedAssets,
  mats: LandmarkMaterialSet,
  _rng: () => number
): void {
  const colL = new THREE.Mesh(assets.cylUnit, assets.brassMat);
  colL.scale.set(0.95, 9.6, 0.95);
  colL.position.set(-8.8, 4.8, 0);

  const colR = new THREE.Mesh(assets.cylUnit, assets.brassMat);
  colR.scale.set(0.95, 9.6, 0.95);
  colR.position.set(8.8, 4.8, 0);

  const lintel = new THREE.Mesh(assets.boxUnit, assets.brassMat);
  lintel.scale.set(19.6, 1.1, 1.6);
  lintel.position.set(0, 9.6, 0);

  const outerAstrolabe = new THREE.Mesh(assets.torusUnit, assets.brassMat);
  outerAstrolabe.scale.setScalar(3.4);
  outerAstrolabe.position.set(0, 11.4, 0);
  animatedParts.push(outerAstrolabe);

  const innerAstrolabe = new THREE.Mesh(assets.torusUnit, mats.accentMat);
  innerAstrolabe.scale.setScalar(2.2);
  innerAstrolabe.position.set(0, 11.4, 0);
  animatedParts.push(innerAstrolabe);

  group.add(colL, colR, lintel, outerAstrolabe, innerAstrolabe);
}
