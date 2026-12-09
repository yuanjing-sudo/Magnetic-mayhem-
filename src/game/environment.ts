import * as THREE from 'three';

export interface BiomeDefinition {
  index: number;
  name: string;
  skyColor: number;
  fogColor: number;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  keyColor: number;
  trackTint: number;
  railGlow: number;
  decorPrimary: number;
  decorSecondary: number;
  decorStyle:
    | 'city'
    | 'factory'
    | 'crystals'
    | 'space'
    | 'volcano'
    | 'ice'
    | 'cyber'
    | 'jungle'
    | 'sky'
    | 'temple';
}

export const BIOMES: BiomeDefinition[] = [
  {
    index: 0,
    name: 'Neon Magnetic City',
    skyColor: 0x071124,
    fogColor: 0x0b1933,
    fogDensity: 0.0095,
    hemiSky: 0x38bdf8,
    hemiGround: 0x1e1b4b,
    keyColor: 0xe0f2fe,
    trackTint: 0x334155,
    railGlow: 0x06b6d4,
    decorPrimary: 0x0f172a,
    decorSecondary: 0x22d3ee,
    decorStyle: 'city',
  },
  {
    index: 1,
    name: 'Industrial Robot Factory',
    skyColor: 0x1a1410,
    fogColor: 0x241a12,
    fogDensity: 0.01,
    hemiSky: 0xfdba74,
    hemiGround: 0x292524,
    keyColor: 0xffedd5,
    trackTint: 0x44403c,
    railGlow: 0xf59e0b,
    decorPrimary: 0x57534e,
    decorSecondary: 0xfb923c,
    decorStyle: 'factory',
  },
  {
    index: 2,
    name: 'Crystal Caves',
    skyColor: 0x130b24,
    fogColor: 0x1d1035,
    fogDensity: 0.0105,
    hemiSky: 0xc084fc,
    hemiGround: 0x311042,
    keyColor: 0xf3e8ff,
    trackTint: 0x3b2d54,
    railGlow: 0xa855f7,
    decorPrimary: 0x6b21a8,
    decorSecondary: 0xe879f9,
    decorStyle: 'crystals',
  },
  {
    index: 3,
    name: 'Abandoned Space Station',
    skyColor: 0x030712,
    fogColor: 0x060d1f,
    fogDensity: 0.0075,
    hemiSky: 0x60a5fa,
    hemiGround: 0x0f172a,
    keyColor: 0xf8fafc,
    trackTint: 0x475569,
    railGlow: 0x38bdf8,
    decorPrimary: 0x1e293b,
    decorSecondary: 0x94a3b8,
    decorStyle: 'space',
  },
  {
    index: 4,
    name: 'Volcanic Metal Mines',
    skyColor: 0x1f0a06,
    fogColor: 0x2e0f08,
    fogDensity: 0.0105,
    hemiSky: 0xfb923c,
    hemiGround: 0x450a0a,
    keyColor: 0xfed7aa,
    trackTint: 0x3f2e2b,
    railGlow: 0xef4444,
    decorPrimary: 0x291815,
    decorSecondary: 0xf97316,
    decorStyle: 'volcano',
  },
  {
    index: 5,
    name: 'Frozen Magnetic Wasteland',
    skyColor: 0x0c2136,
    fogColor: 0x12324f,
    fogDensity: 0.009,
    hemiSky: 0xbae6fd,
    hemiGround: 0x1e3a5f,
    keyColor: 0xf0f9ff,
    trackTint: 0x64748b,
    railGlow: 0x67e8f9,
    decorPrimary: 0x93c5fd,
    decorSecondary: 0xe0f2fe,
    decorStyle: 'ice',
  },
  {
    index: 6,
    name: 'Futuristic Cyberpunk Highway',
    skyColor: 0x180826,
    fogColor: 0x240b38,
    fogDensity: 0.0095,
    hemiSky: 0xf472b6,
    hemiGround: 0x1e1b4b,
    keyColor: 0xfce7f3,
    trackTint: 0x1e293b,
    railGlow: 0xec4899,
    decorPrimary: 0x0f172a,
    decorSecondary: 0xf43f5e,
    decorStyle: 'cyber',
  },
  {
    index: 7,
    name: 'Alien Metallic Jungle',
    skyColor: 0x061d17,
    fogColor: 0x092b22,
    fogDensity: 0.01,
    hemiSky: 0x34d399,
    hemiGround: 0x064e3b,
    keyColor: 0xd1fae5,
    trackTint: 0x27403a,
    railGlow: 0x10b981,
    decorPrimary: 0x065f46,
    decorSecondary: 0xa3e635,
    decorStyle: 'jungle',
  },
  {
    index: 8,
    name: 'Floating Sky Platforms',
    skyColor: 0x17325c,
    fogColor: 0x254b82,
    fogDensity: 0.0078,
    hemiSky: 0xe0f2fe,
    hemiGround: 0x1d4ed8,
    keyColor: 0xffffff,
    trackTint: 0x64748b,
    railGlow: 0x3b82f6,
    decorPrimary: 0xcbd5e1,
    decorSecondary: 0x60a5fa,
    decorStyle: 'sky',
  },
  {
    index: 9,
    name: 'Ancient Mechanical Temple',
    skyColor: 0x1b1609,
    fogColor: 0x29210d,
    fogDensity: 0.0095,
    hemiSky: 0xfde047,
    hemiGround: 0x422006,
    keyColor: 0xfef08a,
    trackTint: 0x4a3f28,
    railGlow: 0xeab308,
    decorPrimary: 0x713f12,
    decorSecondary: 0xfacc15,
    decorStyle: 'temple',
  },
];

export class EnvironmentController {
  private currentSky = new THREE.Color(BIOMES[0].skyColor);
  private currentFog = new THREE.Color(BIOMES[0].fogColor);
  private currentHemiSky = new THREE.Color(BIOMES[0].hemiSky);
  private currentHemiGround = new THREE.Color(BIOMES[0].hemiGround);
  private currentKey = new THREE.Color(BIOMES[0].keyColor);
  private currentTrack = new THREE.Color(BIOMES[0].trackTint);
  private currentRail = new THREE.Color(BIOMES[0].railGlow);

  private targetSky = new THREE.Color();
  private targetFog = new THREE.Color();
  private targetHemiSky = new THREE.Color();
  private targetHemiGround = new THREE.Color();
  private targetKey = new THREE.Color();
  private targetTrack = new THREE.Color();
  private targetRail = new THREE.Color();

  private activeBiomeIdx = 0;
  private cycleNumber = 0;

  public setBiomeImmediate(index: number, cycle = 0): void {
    this.activeBiomeIdx = ((index % BIOMES.length) + BIOMES.length) % BIOMES.length;
    this.cycleNumber = cycle;
    const b = BIOMES[this.activeBiomeIdx];
    this.currentSky.setHex(b.skyColor);
    this.currentFog.setHex(b.fogColor);
    this.currentHemiSky.setHex(b.hemiSky);
    this.currentHemiGround.setHex(b.hemiGround);
    this.currentKey.setHex(b.keyColor);
    this.currentTrack.setHex(b.trackTint);
    this.currentRail.setHex(b.railGlow);
    if (cycle > 0) {
      this.applyCycleShift(this.currentSky, cycle);
      this.applyCycleShift(this.currentFog, cycle);
      this.applyCycleShift(this.currentRail, cycle);
    }
  }

  private applyCycleShift(c: THREE.Color, cycle: number): void {
    const hsl = { h: 0, s: 0, l: 0 };
    c.getHSL(hsl);
    c.setHSL((hsl.h + cycle * 0.13) % 1, Math.min(1, hsl.s * 1.05), hsl.l);
  }

  public getBiomeForDistance(distance: number, startBiomeOffset: number): {
    biome: BiomeDefinition;
    cycle: number;
  } {
    const sectorStep = Math.floor(distance / 500);
    const totalIndex = startBiomeOffset + sectorStep;
    const biomeIdx = totalIndex % BIOMES.length;
    const cycle = Math.floor(totalIndex / BIOMES.length);
    return { biome: BIOMES[biomeIdx], cycle };
  }

  public update(
    dt: number,
    distance: number,
    startBiomeOffset: number,
    scene: THREE.Scene,
    hemiLight: THREE.HemisphereLight,
    keyLight: THREE.DirectionalLight,
    trackMaterial: THREE.MeshStandardMaterial,
    railMaterial: THREE.MeshStandardMaterial
  ): BiomeDefinition {
    const { biome, cycle } = this.getBiomeForDistance(distance, startBiomeOffset);
    this.activeBiomeIdx = biome.index;
    this.cycleNumber = cycle;

    this.targetSky.setHex(biome.skyColor);
    this.targetFog.setHex(biome.fogColor);
    this.targetHemiSky.setHex(biome.hemiSky);
    this.targetHemiGround.setHex(biome.hemiGround);
    this.targetKey.setHex(biome.keyColor);
    this.targetTrack.setHex(biome.trackTint);
    this.targetRail.setHex(biome.railGlow);

    if (cycle > 0) {
      this.applyCycleShift(this.targetSky, cycle);
      this.applyCycleShift(this.targetFog, cycle);
      this.applyCycleShift(this.targetRail, cycle);
    }

    const alpha = 1 - Math.exp(-dt * 1.6);
    this.currentSky.lerp(this.targetSky, alpha);
    this.currentFog.lerp(this.targetFog, alpha);
    this.currentHemiSky.lerp(this.targetHemiSky, alpha);
    this.currentHemiGround.lerp(this.targetHemiGround, alpha);
    this.currentKey.lerp(this.targetKey, alpha);
    this.currentTrack.lerp(this.targetTrack, alpha);
    this.currentRail.lerp(this.targetRail, alpha);

    (scene.background as THREE.Color).copy(this.currentSky);
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(this.currentFog);
      scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, biome.fogDensity, alpha);
    }

    hemiLight.color.copy(this.currentHemiSky);
    hemiLight.groundColor.copy(this.currentHemiGround);
    keyLight.color.copy(this.currentKey);

    trackMaterial.color.copy(this.currentTrack);
    railMaterial.color.copy(this.currentRail);
    railMaterial.emissive.copy(this.currentRail);

    return biome;
  }

  public getCurrentBiome(): BiomeDefinition {
    return BIOMES[this.activeBiomeIdx];
  }

  public getCycleNumber(): number {
    return this.cycleNumber;
  }
}
