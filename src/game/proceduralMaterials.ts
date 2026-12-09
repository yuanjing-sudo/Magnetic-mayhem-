import * as THREE from 'three';

export interface ProceduralTexturePack {
  trackAlbedo: THREE.CanvasTexture;
  trackRoughness: THREE.CanvasTexture;
  trackBump: THREE.CanvasTexture;
  metalHazard: THREE.CanvasTexture;
  brushedMetalBump: THREE.CanvasTexture;
  carbonWeave: THREE.CanvasTexture;
  lavaCrust: THREE.CanvasTexture;
  crystalFacet: THREE.CanvasTexture;
  iceCrack: THREE.CanvasTexture;
  templeFiligree: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  particleGlow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  aniso: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = aniso;
  return tex;
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): ProceduralTexturePack {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // 1. Detailed Sci-Fi Track Deck Albedo + Roughness + Bump
  const [trackCanvas, tctx] = makeCanvas(512, 512);
  tctx.fillStyle = '#1e293b';
  tctx.fillRect(0, 0, 512, 512);

  // Subtle brushed horizontal grain
  for (let i = 0; i < 600; i++) {
    const y = (i * 37) % 512;
    const x = (i * 97) % 512;
    const len = 24 + (i % 64);
    tctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.06)';
    tctx.fillRect(x, y, len, 1);
  }

  // Plate panel seams & corner rivets
  tctx.strokeStyle = '#334155';
  tctx.lineWidth = 3;
  for (let y = 0; y < 512; y += 64) {
    tctx.beginPath();
    tctx.moveTo(0, y);
    tctx.lineTo(512, y);
    tctx.stroke();

    tctx.fillStyle = '#475569';
    for (const rx of [44, 152, 200, 312, 360, 468]) {
      tctx.beginPath();
      tctx.arc(rx, y + 10, 2.5, 0, Math.PI * 2);
      tctx.fill();
      tctx.beginPath();
      tctx.arc(rx, y + 54, 2.5, 0, Math.PI * 2);
      tctx.fill();
    }
  }

  // Induction coil conduits embedded along each of the 3 lanes
  const laneCenters = [104, 256, 408];
  for (const cx of laneCenters) {
    tctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    tctx.fillRect(cx - 18, 0, 36, 512);
    tctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
    tctx.lineWidth = 2;
    tctx.strokeRect(cx - 18, 0, 36, 512);

    // Copper/steel induction slats
    tctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
    for (let y = 8; y < 512; y += 32) {
      tctx.fillRect(cx - 12, y, 24, 6);
    }
  }

  // Side curbs with hazard notches
  tctx.fillStyle = '#0f172a';
  tctx.fillRect(0, 0, 30, 512);
  tctx.fillRect(482, 0, 30, 512);
  tctx.fillStyle = '#475569';
  for (let y = 0; y < 512; y += 32) {
    tctx.fillRect(4, y + 4, 20, 12);
    tctx.fillRect(488, y + 4, 20, 12);
  }

  // Lane divider dashed lines
  tctx.fillStyle = '#94a3b8';
  const laneX1 = Math.floor(512 * 0.35);
  const laneX2 = Math.floor(512 * 0.65);
  for (let y = 14; y < 512; y += 64) {
    tctx.fillRect(laneX1 - 3, y, 6, 36);
    tctx.fillRect(laneX2 - 3, y, 6, 36);
  }

  // Forward guide chevrons
  tctx.strokeStyle = 'rgba(203, 213, 225, 0.28)';
  tctx.lineWidth = 4;
  for (const cx of laneCenters) {
    for (let y = 24; y < 512; y += 128) {
      tctx.beginPath();
      tctx.moveTo(cx - 18, y + 16);
      tctx.lineTo(cx, y);
      tctx.lineTo(cx + 18, y + 16);
      tctx.stroke();
    }
  }

  const trackAlbedo = configureTexture(trackCanvas, true, maxAniso, 1, 4);

  // Track Roughness & Bump Map
  const [trCanvas, trCtx] = makeCanvas(256, 256);
  trCtx.fillStyle = '#888888';
  trCtx.fillRect(0, 0, 256, 256);
  trCtx.strokeStyle = '#333333';
  trCtx.lineWidth = 3;
  for (let y = 0; y < 256; y += 32) {
    trCtx.beginPath();
    trCtx.moveTo(0, y);
    trCtx.lineTo(256, y);
    trCtx.stroke();
  }
  for (const cx of [52, 128, 204]) {
    trCtx.fillStyle = '#c8c8c8';
    trCtx.fillRect(cx - 9, 0, 18, 256);
  }
  const trackRoughness = configureTexture(trCanvas, false, maxAniso, 1, 4);
  const trackBump = configureTexture(trCanvas, false, maxAniso, 1, 4);

  // 2. Industrial Hazard Stripe Texture with Grime & Rivets
  const [hazCanvas, hctx] = makeCanvas(256, 256);
  hctx.fillStyle = '#1e293b';
  hctx.fillRect(0, 0, 256, 256);
  hctx.fillStyle = '#f59e0b';
  for (let i = -256; i < 512; i += 48) {
    hctx.beginPath();
    hctx.moveTo(i, 0);
    hctx.lineTo(i + 24, 0);
    hctx.lineTo(i + 24 + 256, 256);
    hctx.lineTo(i + 256, 256);
    hctx.closePath();
    hctx.fill();
  }
  // Grime edge vignette
  hctx.strokeStyle = 'rgba(0,0,0,0.45)';
  hctx.lineWidth = 10;
  hctx.strokeRect(0, 0, 256, 256);
  const metalHazard = configureTexture(hazCanvas, true, maxAniso);

  // 3. Brushed Metal Anisotropic Bump Map
  const [bmCanvas, bmCtx] = makeCanvas(256, 256);
  bmCtx.fillStyle = '#808080';
  bmCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = 110 + ((y * 17 + (y % 7) * 13) % 40);
    bmCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    bmCtx.fillRect(0, y, 256, 1);
  }
  const brushedMetalBump = configureTexture(bmCanvas, false, maxAniso, 2, 2);

  // 4. Carbon Hexagonal Weave
  const [carbCanvas, cctx] = makeCanvas(128, 128);
  cctx.fillStyle = '#0f172a';
  cctx.fillRect(0, 0, 128, 128);
  cctx.fillStyle = '#1e293b';
  for (let y = 0; y < 128; y += 16) {
    for (let x = 0; x < 128; x += 16) {
      const off = (y / 16) % 2 === 0 ? 0 : 8;
      cctx.fillRect((x + off) % 128, y, 7, 7);
    }
  }
  const carbonWeave = configureTexture(carbCanvas, true, maxAniso, 4, 4);

  // 5. Volcanic Lava Magma Crust
  const [lavaCanvas, lctx] = makeCanvas(256, 256);
  const lGrad = lctx.createRadialGradient(128, 128, 15, 128, 128, 140);
  lGrad.addColorStop(0, '#fef08a');
  lGrad.addColorStop(0.45, '#f97316');
  lGrad.addColorStop(1, '#7c2d12');
  lctx.fillStyle = lGrad;
  lctx.fillRect(0, 0, 256, 256);
  lctx.strokeStyle = '#1c1917';
  lctx.lineWidth = 6;
  for (let i = 0; i < 18; i++) {
    lctx.beginPath();
    const sx = (i * 53) % 256;
    const sy = (i * 89) % 256;
    lctx.moveTo(sx, sy);
    lctx.lineTo((sx + 65) % 256, (sy + 42) % 256);
    lctx.lineTo((sx + 25) % 256, (sy + 98) % 256);
    lctx.stroke();
  }
  const lavaCrust = configureTexture(lavaCanvas, true, maxAniso, 2, 2);

  // 6. Crystal Facet Texture
  const [crysCanvas, crCtx] = makeCanvas(256, 256);
  crCtx.fillStyle = '#581c87';
  crCtx.fillRect(0, 0, 256, 256);
  const facetColors = ['#7e22ce', '#9333ea', '#a855f7', '#c084fc', '#6b21a8'];
  for (let i = 0; i < 40; i++) {
    crCtx.fillStyle = facetColors[i % facetColors.length];
    crCtx.beginPath();
    const px = (i * 67) % 256;
    const py = (i * 43) % 256;
    crCtx.moveTo(px, py);
    crCtx.lineTo(px + 48, py + 12);
    crCtx.lineTo(px + 22, py + 58);
    crCtx.closePath();
    crCtx.fill();
  }
  const crystalFacet = configureTexture(crysCanvas, true, maxAniso);

  // 7. Frozen Permafrost Ice Cracks
  const [iceCanvas, ictx] = makeCanvas(256, 256);
  ictx.fillStyle = '#bae6fd';
  ictx.fillRect(0, 0, 256, 256);
  ictx.strokeStyle = '#ffffff';
  ictx.lineWidth = 2.5;
  for (let i = 0; i < 24; i++) {
    ictx.beginPath();
    const x = (i * 71) % 256;
    const y = (i * 39) % 256;
    ictx.moveTo(x, y);
    ictx.lineTo(x + 40, y + 25);
    ictx.lineTo(x + 15, y + 70);
    ictx.stroke();
  }
  const iceCrack = configureTexture(iceCanvas, true, maxAniso, 2, 2);

  // 8. Ancient Mechanical Temple Filigree
  const [temCanvas, tmCtx] = makeCanvas(256, 256);
  tmCtx.fillStyle = '#451a03';
  tmCtx.fillRect(0, 0, 256, 256);
  tmCtx.strokeStyle = '#eab308';
  tmCtx.lineWidth = 4;
  tmCtx.strokeRect(12, 12, 232, 232);
  tmCtx.beginPath();
  tmCtx.arc(128, 128, 76, 0, Math.PI * 2);
  tmCtx.stroke();
  tmCtx.beginPath();
  tmCtx.arc(128, 128, 42, 0, Math.PI * 2);
  tmCtx.stroke();
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    tmCtx.beginPath();
    tmCtx.moveTo(128 + Math.cos(ang) * 42, 128 + Math.sin(ang) * 42);
    tmCtx.lineTo(128 + Math.cos(ang) * 86, 128 + Math.sin(ang) * 86);
    tmCtx.stroke();
  }
  const templeFiligree = configureTexture(temCanvas, true, maxAniso);

  // 9. Soft Radial Contact Shadow
  const [shadowCanvas, sctx] = makeCanvas(128, 128);
  const grad = sctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.3)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);

  // 10. Soft Particle Glow
  const [glowCanvas, gctx] = makeCanvas(64, 64);
  const pgrad = gctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  pgrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  pgrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.78)');
  pgrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  gctx.fillStyle = pgrad;
  gctx.fillRect(0, 0, 64, 64);
  const particleGlow = new THREE.CanvasTexture(glowCanvas);
  particleGlow.colorSpace = THREE.SRGBColorSpace;

  return {
    trackAlbedo,
    trackRoughness,
    trackBump,
    metalHazard,
    brushedMetalBump,
    carbonWeave,
    lavaCrust,
    crystalFacet,
    iceCrack,
    templeFiligree,
    contactShadow,
    particleGlow,
    dispose: () => {
      trackAlbedo.dispose();
      trackRoughness.dispose();
      trackBump.dispose();
      metalHazard.dispose();
      brushedMetalBump.dispose();
      carbonWeave.dispose();
      lavaCrust.dispose();
      crystalFacet.dispose();
      iceCrack.dispose();
      templeFiligree.dispose();
      contactShadow.dispose();
      particleGlow.dispose();
    },
  };
}

export interface SharedAssets {
  chromeMat: THREE.MeshPhysicalMaterial;
  darkMetalMat: THREE.MeshStandardMaterial;
  carbonMat: THREE.MeshStandardMaterial;
  hazardMetalMat: THREE.MeshStandardMaterial;
  rustMetalMat: THREE.MeshStandardMaterial;
  brassMat: THREE.MeshStandardMaterial;
  stoneMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  energyWallMat: THREE.MeshStandardMaterial;
  lavaMat: THREE.MeshStandardMaterial;
  iceMat: THREE.MeshStandardMaterial;
  laserMat: THREE.MeshStandardMaterial;
  coinMat: THREE.MeshPhysicalMaterial;
  goldCoinMat: THREE.MeshPhysicalMaterial;
  keyMat: THREE.MeshStandardMaterial;
  orbMat: THREE.MeshStandardMaterial;
  capsuleMat: THREE.MeshStandardMaterial;
  crystalMat: THREE.MeshStandardMaterial;
  switchIdleMat: THREE.MeshStandardMaterial;
  switchActiveMat: THREE.MeshStandardMaterial;
  enemyRedEyeMat: THREE.MeshStandardMaterial;
  enemyOrangeMat: THREE.MeshStandardMaterial;
  enemyPurpleMat: THREE.MeshStandardMaterial;
  enemyCyanMat: THREE.MeshStandardMaterial;
  // Shared Unit Geometries
  boxUnit: THREE.BoxGeometry;
  cylUnit: THREE.CylinderGeometry;
  hexUnit: THREE.CylinderGeometry;
  sphereUnit: THREE.SphereGeometry;
  octaUnit: THREE.OctahedronGeometry;
  torusUnit: THREE.TorusGeometry;
  coneUnit: THREE.ConeGeometry;
  dispose: () => void;
}

export function createSharedAssets(textures: ProceduralTexturePack): SharedAssets {
  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    metalness: 0.94,
    roughness: 0.14,
    anisotropy: 0.75,
    bumpMap: textures.brushedMetalBump,
    bumpScale: 0.015,
    clearcoat: 0.4,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.84,
    roughness: 0.34,
    bumpMap: textures.brushedMetalBump,
    bumpScale: 0.02,
  });

  const carbonMat = new THREE.MeshStandardMaterial({
    map: textures.carbonWeave,
    metalness: 0.45,
    roughness: 0.55,
  });

  const hazardMetalMat = new THREE.MeshStandardMaterial({
    map: textures.metalHazard,
    metalness: 0.65,
    roughness: 0.35,
  });

  const rustMetalMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    metalness: 0.72,
    roughness: 0.46,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    map: textures.templeFiligree,
    color: 0xfbbf24,
    metalness: 0.88,
    roughness: 0.24,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.04,
    roughness: 0.92,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x92400e,
    metalness: 0.02,
    roughness: 0.86,
  });

  const energyWallMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.45,
    transparent: true,
    opacity: 0.62,
    roughness: 0.18,
  });

  const lavaMat = new THREE.MeshStandardMaterial({
    map: textures.lavaCrust,
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 1.5,
    roughness: 0.52,
  });

  const iceMat = new THREE.MeshStandardMaterial({
    map: textures.iceCrack,
    color: 0xbae6fd,
    metalness: 0.12,
    roughness: 0.12,
    transparent: true,
    opacity: 0.86,
  });

  const laserMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 2.1,
    roughness: 0.2,
  });

  const coinMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    metalness: 0.92,
    roughness: 0.16,
    clearcoat: 0.6,
    emissive: 0x92400e,
    emissiveIntensity: 0.22,
  });

  const goldCoinMat = new THREE.MeshPhysicalMaterial({
    color: 0xfef08a,
    metalness: 0.96,
    roughness: 0.1,
    clearcoat: 0.85,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
  });

  const keyMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    metalness: 0.9,
    roughness: 0.15,
    emissive: 0x0891b2,
    emissiveIntensity: 0.75,
  });

  const orbMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 1.3,
    roughness: 0.15,
    metalness: 0.3,
  });

  const capsuleMat = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    metalness: 0.78,
    roughness: 0.2,
    emissive: 0x7e22ce,
    emissiveIntensity: 0.6,
  });

  const crystalMat = new THREE.MeshStandardMaterial({
    map: textures.crystalFacet,
    color: 0xf472b6,
    metalness: 0.85,
    roughness: 0.12,
    emissive: 0xdb2777,
    emissiveIntensity: 0.68,
  });

  const switchIdleMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.3,
    roughness: 0.25,
  });

  const switchActiveMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });

  const enemyRedEyeMat = new THREE.MeshStandardMaterial({
    color: 0xff2244,
    emissive: 0xff0033,
    emissiveIntensity: 1.9,
    roughness: 0.18,
  });

  const enemyOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.95,
    metalness: 0.5,
    roughness: 0.3,
  });

  const enemyPurpleMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x7e22ce,
    emissiveIntensity: 0.85,
    metalness: 0.72,
    roughness: 0.25,
  });

  const enemyCyanMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0891b2,
    emissiveIntensity: 0.9,
    metalness: 0.65,
    roughness: 0.25,
  });

  const boxUnit = new THREE.BoxGeometry(1, 1, 1);
  const cylUnit = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
  const hexUnit = new THREE.CylinderGeometry(0.5, 0.5, 1, 6);
  const sphereUnit = new THREE.SphereGeometry(0.5, 16, 12);
  const octaUnit = new THREE.OctahedronGeometry(0.5, 0);
  const torusUnit = new THREE.TorusGeometry(0.5, 0.14, 10, 20);
  const coneUnit = new THREE.ConeGeometry(0.5, 1, 12);

  return {
    chromeMat,
    darkMetalMat,
    carbonMat,
    hazardMetalMat,
    rustMetalMat,
    brassMat,
    stoneMat,
    woodMat,
    energyWallMat,
    lavaMat,
    iceMat,
    laserMat,
    coinMat,
    goldCoinMat,
    keyMat,
    orbMat,
    capsuleMat,
    crystalMat,
    switchIdleMat,
    switchActiveMat,
    enemyRedEyeMat,
    enemyOrangeMat,
    enemyPurpleMat,
    enemyCyanMat,
    boxUnit,
    cylUnit,
    hexUnit,
    sphereUnit,
    octaUnit,
    torusUnit,
    coneUnit,
    dispose: () => {
      chromeMat.dispose();
      darkMetalMat.dispose();
      carbonMat.dispose();
      hazardMetalMat.dispose();
      rustMetalMat.dispose();
      brassMat.dispose();
      stoneMat.dispose();
      woodMat.dispose();
      energyWallMat.dispose();
      lavaMat.dispose();
      iceMat.dispose();
      laserMat.dispose();
      coinMat.dispose();
      goldCoinMat.dispose();
      keyMat.dispose();
      orbMat.dispose();
      capsuleMat.dispose();
      crystalMat.dispose();
      switchIdleMat.dispose();
      switchActiveMat.dispose();
      enemyRedEyeMat.dispose();
      enemyOrangeMat.dispose();
      enemyPurpleMat.dispose();
      enemyCyanMat.dispose();
      boxUnit.dispose();
      cylUnit.dispose();
      hexUnit.dispose();
      sphereUnit.dispose();
      octaUnit.dispose();
      torusUnit.dispose();
      coneUnit.dispose();
    },
  };
}
