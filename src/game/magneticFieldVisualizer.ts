import * as THREE from 'three';
import { Polarity } from './types';
import { MagneticBody } from './physics';

const MAX_LINKS = 28;
const SEGMENTS_PER_LINK = 6;
const TOTAL_VERTICES = MAX_LINKS * SEGMENTS_PER_LINK * 2;

const _nodeDummy = new THREE.Object3D();
const _zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);

export class MagneticFieldVisualizer {
  private lineGeometry: THREE.BufferGeometry;
  private linePositions: Float32Array;
  private lineMaterial: THREE.LineBasicMaterial;
  private lines: THREE.LineSegments;

  private pulseNodes: THREE.InstancedMesh;
  private pulseMat: THREE.MeshBasicMaterial;
  private rangeRing: THREE.Mesh;
  private rangeRingMat: THREE.MeshBasicMaterial;

  private phase = 0;
  public activeLinks = 0;

  constructor(scene: THREE.Scene) {
    this.linePositions = new Float32Array(TOTAL_VERTICES * 3);
    this.lineGeometry = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(this.linePositions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    this.lineGeometry.setAttribute('position', posAttr);

    this.lineMaterial = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
    });
    this.lines = new THREE.LineSegments(this.lineGeometry, this.lineMaterial);
    this.lines.frustumCulled = false;
    scene.add(this.lines);

    // Flowing energy beads traveling along active magnetic field arcs
    const nodeGeo = new THREE.OctahedronGeometry(0.14, 0);
    this.pulseMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.9,
    });
    this.pulseNodes = new THREE.InstancedMesh(nodeGeo, this.pulseMat, MAX_LINKS);
    this.pulseNodes.frustumCulled = false;
    this.pulseNodes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < MAX_LINKS; i++) {
      this.pulseNodes.setMatrixAt(i, _zeroMat);
    }
    scene.add(this.pulseNodes);

    // Ground-projected magnetic field range ring
    const ringGeo = new THREE.RingGeometry(0.97, 1.0, 48);
    this.rangeRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });
    this.rangeRing = new THREE.Mesh(ringGeo, this.rangeRingMat);
    this.rangeRing.rotation.x = -Math.PI / 2;
    this.rangeRing.position.y = 0.04;
    scene.add(this.rangeRing);
  }

  public update(
    dt: number,
    enabled: boolean,
    playerPos: THREE.Vector3,
    polarity: Polarity,
    range: number,
    bodies: MagneticBody[]
  ): number {
    this.phase += dt * 4.5;
    const isAttract = polarity === Polarity.ATTRACT;
    const hex = isAttract ? 0x38bdf8 : 0xef4444;
    const nodeHex = isAttract ? 0xbae6fd : 0xfca5a5;

    this.lineMaterial.color.setHex(hex);
    this.pulseMat.color.setHex(nodeHex);
    this.rangeRingMat.color.setHex(hex);

    this.rangeRing.visible = enabled;
    this.rangeRing.position.set(playerPos.x, 0.04, playerPos.z);
    this.rangeRing.scale.setScalar(Math.min(18, range * 0.65));

    if (!enabled) {
      this.lines.visible = false;
      this.pulseNodes.visible = false;
      this.activeLinks = 0;
      return 0;
    }

    this.lines.visible = true;
    this.pulseNodes.visible = true;

    const rangeSq = range * range;
    let linkCount = 0;

    const px = playerPos.x;
    const py = playerPos.y + 1.2;
    const pz = playerPos.z;

    for (let i = 0; i < bodies.length && linkCount < MAX_LINKS; i++) {
      const b = bodies[i];
      if (!b.active || !b.isMetallic) continue;

      const dx = b.position.x - px;
      const dy = b.position.y + 0.6 - py;
      const dz = b.position.z - pz;
      const distSq = dx * dx + dy * dy + dz * dz;
      if (distSq > rangeSq || distSq < 0.2) continue;

      // Control point arcs upward slightly for visual readability
      const midX = px + dx * 0.5 + Math.sin(this.phase + b.id) * 0.45;
      const midY = py + dy * 0.5 + 1.15;
      const midZ = pz + dz * 0.5;

      const tx = b.position.x;
      const ty = b.position.y + 0.6;
      const tz = b.position.z;

      let prevX = px;
      let prevY = py;
      let prevZ = pz;

      const baseOffset = linkCount * SEGMENTS_PER_LINK * 6;
      for (let s = 1; s <= SEGMENTS_PER_LINK; s++) {
        const t = s / SEGMENTS_PER_LINK;
        const omt = 1 - t;
        const curX = omt * omt * px + 2 * omt * t * midX + t * t * tx;
        const curY = omt * omt * py + 2 * omt * t * midY + t * t * ty;
        const curZ = omt * omt * pz + 2 * omt * t * midZ + t * t * tz;

        const vIdx = baseOffset + (s - 1) * 6;
        this.linePositions[vIdx] = prevX;
        this.linePositions[vIdx + 1] = prevY;
        this.linePositions[vIdx + 2] = prevZ;
        this.linePositions[vIdx + 3] = curX;
        this.linePositions[vIdx + 4] = curY;
        this.linePositions[vIdx + 5] = curZ;

        prevX = curX;
        prevY = curY;
        prevZ = curZ;
      }

      // Position animated bead flowing inward (Attract) or outward (Repel)
      const flowRaw = ((this.phase * 0.42 + (b.id % 7) * 0.14) % 1 + 1) % 1;
      const ft = isAttract ? 1 - flowRaw : flowRaw;
      const fomt = 1 - ft;
      _nodeDummy.position.set(
        fomt * fomt * px + 2 * fomt * ft * midX + ft * ft * tx,
        fomt * fomt * py + 2 * fomt * ft * midY + ft * ft * ty,
        fomt * fomt * pz + 2 * fomt * ft * midZ + ft * ft * tz
      );
      _nodeDummy.rotation.set(this.phase, this.phase * 0.7, 0);
      _nodeDummy.scale.setScalar(1.0);
      _nodeDummy.updateMatrix();
      this.pulseNodes.setMatrixAt(linkCount, _nodeDummy.matrix);

      linkCount++;
    }

    // Zero out unused segments & nodes
    const activeFloats = linkCount * SEGMENTS_PER_LINK * 6;
    for (let f = activeFloats; f < this.linePositions.length; f++) {
      this.linePositions[f] = 0;
    }
    for (let n = linkCount; n < MAX_LINKS; n++) {
      this.pulseNodes.setMatrixAt(n, _zeroMat);
    }

    (this.lineGeometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    this.pulseNodes.instanceMatrix.needsUpdate = true;
    this.activeLinks = linkCount;
    return linkCount;
  }

  public clear(): void {
    this.linePositions.fill(0);
    (this.lineGeometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    for (let n = 0; n < MAX_LINKS; n++) {
      this.pulseNodes.setMatrixAt(n, _zeroMat);
    }
    this.pulseNodes.instanceMatrix.needsUpdate = true;
    this.activeLinks = 0;
  }

  public dispose(scene: THREE.Scene): void {
    scene.remove(this.lines);
    scene.remove(this.pulseNodes);
    scene.remove(this.rangeRing);
    this.lineGeometry.dispose();
    this.lineMaterial.dispose();
    this.pulseNodes.geometry.dispose();
    this.pulseMat.dispose();
    this.rangeRing.geometry.dispose();
    this.rangeRingMat.dispose();
  }
}
