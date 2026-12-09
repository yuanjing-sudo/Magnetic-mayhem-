import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ActivePowerUpHUD,
  BossType,
  CollectibleType,
  EnemyType,
  GameMode,
  GameStatus,
  HUDState,
  ObstacleType,
  Polarity,
  PowerUpType,
  RunStats,
  SpecialEventType,
} from './types';
import {
  createProceduralTextures,
  createSharedAssets,
  ProceduralTexturePack,
  SharedAssets,
} from './proceduralMaterials';
import { EnvironmentController } from './environment';
import { LANE_X, PlayerMagnet } from './player';
import { MagneticBody, updateMagneticBodyPhysics } from './physics';
import { buildBossMesh } from './worldModels';
import {
  CHUNK_LENGTH,
  ChunkManager,
  hashStringToSeed,
} from './chunkManager';
import { EffectsSystem } from './effects';
import { BiomeAmbientParticles } from './biomeScenery';
import { MagneticFieldVisualizer } from './magneticFieldVisualizer';
import {
  GAME_MODES,
  saveManager,
  SHOP_ENVIRONMENTS,
  SHOP_TRAILS,
} from './saveManager';
import { soundEngine } from './audio';
import { generateBossWave, getBossLaneX } from './bossPatterns';
import {
  calculateMutatorMultipliers,
  getDailyChallengeSpec,
  MutatorId,
} from './mutators';
import { getBiomeAnomaly } from './biomeAnomalies';
import { TutorialCoach } from './tutorialSystem';
import { RunTelemetryRecorder, RunTelemetrySummary } from './replaySystem';
import { SkillTrickTracker, TrickId } from './magneticCombos';
import { personalRecords } from './personalRecords';

const POWERUP_LABELS: Record<PowerUpType, { label: string; color: string }> = {
  [PowerUpType.SUPERCHARGE]: { label: 'Magnetic Supercharge', color: '#38bdf8' },
  [PowerUpType.SHIELD]: { label: 'Flux Shield', color: '#60a5fa' },
  [PowerUpType.COIN_MAGNET]: { label: 'Coin Magnet', color: '#facc15' },
  [PowerUpType.DOUBLE_REWARDS]: { label: 'Double Rewards', color: '#f59e0b' },
  [PowerUpType.SLOW_MOTION]: { label: 'Time Dilation', color: '#a855f7' },
  [PowerUpType.ENERGY_BURST]: { label: 'Energy Burst', color: '#ef4444' },
  [PowerUpType.INVINCIBILITY]: { label: 'Invincibility', color: '#fde047' },
  [PowerUpType.LUCKY_MAGNET]: { label: 'Lucky Magnet', color: '#34d399' },
};

const EVENT_LABELS: Record<SpecialEventType, string> = {
  [SpecialEventType.NONE]: '',
  [SpecialEventType.METAL_STORM]: 'METAL STORM',
  [SpecialEventType.ROBOT_INVASION]: 'ROBOT INVASION',
  [SpecialEventType.GOLD_RUSH]: 'GOLD RUSH',
  [SpecialEventType.MAGNETIC_CHAOS]: 'MAGNETIC CHAOS (2x FORCE)',
  [SpecialEventType.GIANT_BOSS]: 'GIANT BOSS ENCOUNTER',
  [SpecialEventType.GRAVITY_FAILURE]: 'GRAVITY FAILURE',
  [SpecialEventType.TREASURE_CORRIDOR]: 'TREASURE CORRIDOR',
};

const MULTIPLIER_STEPS = [1, 2, 3, 4, 5, 10];
const ORIGIN_RECENTER_THRESHOLD = -1000;

export class MagnetMayhemEngine {
  private container: HTMLElement;
  private onHUDUpdate: (hud: HUDState) => void;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private hemiLight!: THREE.HemisphereLight;
  private keyLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private envRT: THREE.WebGLRenderTarget | null = null;

  private textures!: ProceduralTexturePack;
  private assets!: SharedAssets;
  private trackMaterial!: THREE.MeshStandardMaterial;
  private railMaterial!: THREE.MeshStandardMaterial;
  private envController = new EnvironmentController();
  private player!: PlayerMagnet;
  private chunkManager!: ChunkManager;
  private effects!: EffectsSystem;
  private ambientParticles!: BiomeAmbientParticles;
  private fieldVisualizer!: MagneticFieldVisualizer;

  private isSoftwareGl = false;
  private frameId = 0;
  private disposed = false;
  private lastTime = performance.now();

  // Game State
  private status: GameStatus = GameStatus.MENU;
  private mode: GameMode = GameMode.STANDARD;
  private totalDistance = 0;
  private score = 0;
  private runCoins = 0;
  private runKeys = 0;
  private health = 3;
  private maxHealth = 3;
  private hasShield = false;
  private invulnTimer = 0;

  private comboCount = 0;
  private comboTimer = 0;
  private comboMaxTime = 4.2;
  private multiplierIndex = 0;
  private highestMultiplier = 1;
  private enemiesRepelled = 0;
  private objectsCollected = 0;
  private chainReactions = 0;
  private switchesActivated = 0;
  private bossesDefeated = 0;
  private energyCharge = 40;

  private powerUpTimers = new Map<
    PowerUpType,
    { remaining: number; duration: number }
  >();

  private activeEvent: SpecialEventType = SpecialEventType.NONE;
  private eventTimer = 0;
  private nextEventDistance = 320;
  private nextBossDistance = 950;
  private bossGroup: THREE.Group | null = null;
  private bossType: BossType = BossType.MAGNO_TITAN;
  private bossHealth = 0;
  private bossMaxHealth = 6;
  private bossArmorPlates = 3;
  private bossStage = 1;
  private bossPos = new THREE.Vector3();
  private bossAttackTimer = 0;
  private bossWaveIndex = 0;
  private bossWaveLabel = '';
  private bossHitFlash = 0;

  private activeMutators: MutatorId[] = [];
  private isDailyChallengeRun = false;
  private tutorialCoach = new TutorialCoach();
  private telemetryRecorder = new RunTelemetryRecorder();
  private trickTracker = new SkillTrickTracker();
  private lastRunTelemetry: RunTelemetrySummary | null = null;
  private lastBiomeAnomalyIdx = -1;
  private currentAnomalyName = 'Grid Flux Boost';

  private screenShake = 0;
  private polarityFlashTime = 0;
  private calloutText = '';
  private calloutId = 0;
  private calloutTone: 'attract' | 'repel' | 'gold' | 'danger' = 'attract';
  private calloutTimer = 0;
  private trailAccum = 0;
  private hudAccum = 0;
  private activeFieldLinks = 0;
  private runStats: RunStats | null = null;
  private startBiomeIndex = 0;

  // Pre-allocated body buffer for field visualizer
  private fieldBodyScratch: MagneticBody[] = [];

  private touchStartX = 0;
  private touchStartY = 0;
  private touchActive = false;

  constructor(container: HTMLElement, onHUDUpdate: (hud: HUDState) => void) {
    this.container = container;
    this.onHUDUpdate = onHUDUpdate;
    this.initThree();
    this.bindEvents();
    this.applySavedAppearance();
    this.setupMenuScene();
    this.loop();
  }

  private detectSoftwareGl(): boolean {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private initThree(): void {
    this.isSoftwareGl = this.detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    this.renderer.setSize(
      this.container.clientWidth,
      this.container.clientHeight
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x071124);
    this.scene.fog = new THREE.FogExp2(0x0b1933, 0.0095);

    const aspect = Math.max(
      0.5,
      this.container.clientWidth / Math.max(1, this.container.clientHeight)
    );
    this.camera = new THREE.PerspectiveCamera(64, aspect, 0.1, 360);
    this.camera.position.set(0, 5.8, 9.2);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x1e1b4b, 0.92);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.82);
    this.keyLight.position.set(14, 24, 16);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 90;
    const d = 24;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    this.rimLight.position.set(-10, 8, -25);
    this.scene.add(this.rimLight);

    this.textures = createProceduralTextures(this.renderer);
    this.assets = createSharedAssets(this.textures);

    this.trackMaterial = new THREE.MeshStandardMaterial({
      map: this.textures.trackAlbedo,
      roughnessMap: this.textures.trackRoughness,
      bumpMap: this.textures.trackBump,
      bumpScale: 0.03,
      color: 0x334155,
      metalness: 0.48,
      roughness: 0.52,
    });
    this.railMaterial = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    });

    this.player = new PlayerMagnet(this.textures.contactShadow);
    this.scene.add(this.player.group);

    this.chunkManager = new ChunkManager(
      this.scene,
      this.assets,
      this.trackMaterial,
      this.railMaterial
    );
    this.effects = new EffectsSystem(this.scene);
    this.ambientParticles = new BiomeAmbientParticles(this.scene);
    this.fieldVisualizer = new MagneticFieldVisualizer(this.scene);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  public applySavedAppearance(): void {
    const data = saveManager.getData();
    this.player.applySkin(data.equippedSkin, data.equippedEffect);
    soundEngine.setSettings(data.settings.sfxEnabled, data.settings.musicEnabled);
    const envItem =
      SHOP_ENVIRONMENTS.find((e) => e.id === data.equippedStartEnvironment) ||
      SHOP_ENVIRONMENTS[0];
    this.startBiomeIndex = envItem.startBiomeIndex;
  }

  public previewBiomeIndex(biomeIndex: number): void {
    if (this.status !== GameStatus.MENU) return;
    this.envController.setBiomeImmediate(biomeIndex, 0);
    const biome = this.envController.getCurrentBiome();
    (this.scene.background as THREE.Color).setHex(biome.skyColor);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.setHex(biome.fogColor);
    }
    this.chunkManager.reset(12345, biome, true);
    this.publishHUD();
  }

  private setupMenuScene(): void {
    this.applySavedAppearance();
    this.status = GameStatus.MENU;
    this.player.reset();
    this.fieldVisualizer.clear();
    this.envController.setBiomeImmediate(this.startBiomeIndex, 0);
    const biome = this.envController.getCurrentBiome();
    (this.scene.background as THREE.Color).setHex(biome.skyColor);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.setHex(biome.fogColor);
    }
    this.chunkManager.reset(12345, biome, true);
    this.publishHUD();
  }

  public startRun(
    selectedModeOrOptions?:
      | GameMode
      | {
          mode?: GameMode;
          mutators?: MutatorId[];
          overrideStartBiome?: number;
          overrideSeed?: string;
          isDailyChallenge?: boolean;
        }
  ): void {
    this.applySavedAppearance();
    const save = saveManager.getData();

    let overrideBiome: number | undefined;
    let overrideSeed: string | undefined;

    if (typeof selectedModeOrOptions === 'string') {
      this.mode = selectedModeOrOptions;
      this.activeMutators = [];
      this.isDailyChallengeRun = false;
    } else if (selectedModeOrOptions) {
      if (selectedModeOrOptions.mode) this.mode = selectedModeOrOptions.mode;
      this.activeMutators = selectedModeOrOptions.mutators || [];
      overrideBiome = selectedModeOrOptions.overrideStartBiome;
      overrideSeed = selectedModeOrOptions.overrideSeed;
      this.isDailyChallengeRun = !!selectedModeOrOptions.isDailyChallenge;
    }

    if (typeof overrideBiome === 'number') {
      this.startBiomeIndex = overrideBiome;
    }

    this.status = GameStatus.PLAYING;
    this.totalDistance = 0;
    this.score = 0;
    this.runCoins = 0;
    this.runKeys = 0;

    if (this.mode === GameMode.HARDCORE_ONE_HP) {
      this.maxHealth = 1;
    } else {
      this.maxHealth = 3 + save.upgrades.startingHealth;
    }
    this.health = this.maxHealth;

    this.hasShield = false;
    this.invulnTimer = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.multiplierIndex = 0;
    this.highestMultiplier = 1;
    this.enemiesRepelled = 0;
    this.objectsCollected = 0;
    this.chainReactions = 0;
    this.switchesActivated = 0;
    this.bossesDefeated = 0;
    this.energyCharge = 45;
    this.powerUpTimers.clear();
    this.activeEvent = SpecialEventType.NONE;
    this.eventTimer = 0;
    this.nextEventDistance = 300;
    this.nextBossDistance = 950;
    this.bossWaveIndex = 0;
    this.bossWaveLabel = '';
    this.removeBoss();
    this.runStats = null;
    this.calloutText = '';
    this.screenShake = 0;
    this.lastBiomeAnomalyIdx = -1;
    this.lastRunTelemetry = null;
    this.telemetryRecorder.reset();
    this.trickTracker.reset();
    personalRecords.startRunTracking();
    this.tutorialCoach.reset();
    this.tutorialCoach.trigger('attract_collect', 4.5);

    this.player.reset();
    this.effects.clear();
    this.fieldVisualizer.clear();
    this.envController.setBiomeImmediate(this.startBiomeIndex, 0);
    const seedStr = overrideSeed ?? save.settings.seedInput;
    const seed = hashStringToSeed(seedStr);
    this.chunkManager.reset(seed, this.envController.getCurrentBiome(), false);

    soundEngine.startMusic();
    const modeMeta = GAME_MODES.find((m) => m.mode === this.mode);
    this.triggerCallout(
      this.isDailyChallengeRun
        ? 'DAILY CHALLENGE ENGAGED!'
        : this.mode === GameMode.STANDARD
          ? 'ATTRACT MODE ACTIVE'
          : `${(modeMeta?.name || 'MODE').toUpperCase()} ENGAGED!`,
      'attract'
    );
    this.publishHUD();
  }

  public pauseGame(): void {
    if (this.status === GameStatus.PLAYING) {
      this.status = GameStatus.PAUSED;
      soundEngine.stopMusic();
      this.publishHUD();
    }
  }

  public resumeGame(): void {
    if (this.status === GameStatus.PAUSED) {
      this.status = GameStatus.PLAYING;
      this.lastTime = performance.now();
      soundEngine.startMusic();
      this.publishHUD();
    }
  }

  public returnToMenu(): void {
    soundEngine.stopMusic();
    this.removeBoss();
    this.setupMenuScene();
  }

  public moveLeft(): void {
    if (this.status === GameStatus.PLAYING) this.player.moveLeft();
  }

  public moveRight(): void {
    if (this.status === GameStatus.PLAYING) this.player.moveRight();
  }

  public jump(): void {
    if (this.status !== GameStatus.PLAYING) return;
    const mutMods = calculateMutatorMultipliers(this.activeMutators);
    const lowGrav =
      this.activeEvent === SpecialEventType.GRAVITY_FAILURE || mutMods.lowGravity;
    if (this.player.jump(lowGrav)) {
      soundEngine.playJump();
    }
  }

  public slide(): void {
    if (this.status === GameStatus.PLAYING) {
      this.player.slide();
    }
  }

  public switchPolarity(explicit?: Polarity): void {
    if (this.status !== GameStatus.PLAYING) return;
    const next =
      explicit ??
      (this.player.polarity === Polarity.ATTRACT
        ? Polarity.REPEL
        : Polarity.ATTRACT);
    this.player.setPolarity(next);
    this.trickTracker.recordPolaritySwitch(next);
    this.polarityFlashTime = 0.25;
    soundEngine.playPolaritySwitch(next);

    if (next === Polarity.REPEL) {
      this.effects.triggerShockwave(
        this.player.pos.x,
        this.player.pos.y,
        this.player.pos.z,
        0xef4444
      );
      soundEngine.playRepelBlast();
      this.applyInstantRepelPulse(1.0);
    } else {
      this.effects.triggerShockwave(
        this.player.pos.x,
        this.player.pos.y,
        this.player.pos.z,
        0x38bdf8
      );
      soundEngine.playAttractPull();
    }
    this.publishHUD();
  }

  public triggerEnergyBurst(): void {
    if (this.status !== GameStatus.PLAYING) return;
    if (this.energyCharge < 100) return;

    this.energyCharge = 0;
    this.effects.triggerShockwave(
      this.player.pos.x,
      this.player.pos.y,
      this.player.pos.z,
      0xfacc15
    );
    soundEngine.playRepelBlast();
    soundEngine.playPowerUp();
    this.addShake(0.6);
    this.applyInstantRepelPulse(2.8);
    this.awardTrick('MEGA_SURGE_CLEAR');
    this.triggerCallout('MEGA ENERGY BURST!', 'gold');

    if (this.bossGroup && this.bossHealth > 0) {
      this.damageBoss(2);
    }
    this.publishHUD();
  }

  private applyInstantRepelPulse(mult: number): void {
    const save = saveManager.getData();
    const supercharged = this.powerUpTimers.has(PowerUpType.SUPERCHARGE);
    const pulseRange =
      (14 + save.upgrades.magneticRange * 2.5) * (supercharged ? 1.5 : 1.0);
    const pulseForce = (26 + save.upgrades.magneticStrength * 5) * mult;

    for (const enemy of this.chunkManager.enemies) {
      if (!enemy.body.active || !enemy.body.isMetallic) continue;
      const dx = enemy.body.position.x - this.player.pos.x;
      const dz = enemy.body.position.z - this.player.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < pulseRange) {
        const inv = 1 / Math.max(1, dist);
        const impulse = pulseForce / Math.sqrt(enemy.body.mass);
        enemy.body.velocity.x += dx * inv * impulse * 0.7;
        enemy.body.velocity.z += Math.min(-18, dz * inv * impulse - 18);
        enemy.body.velocity.y += 4.5;
        if (!enemy.body.wasRepelled) {
          enemy.body.wasRepelled = true;
          this.onEnemyRepelled(enemy.body.position);
        }
      }
    }

    for (const obs of this.chunkManager.obstacles) {
      if (!obs.body.active || !obs.body.isMetallic) continue;
      const dx = obs.body.position.x - this.player.pos.x;
      const dz = obs.body.position.z - this.player.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < pulseRange) {
        if (obs.type === ObstacleType.MAGNETIC_SWITCH && !obs.switchActivated) {
          this.triggerMagneticSwitch(obs);
          continue;
        }
        const inv = 1 / Math.max(1, dist);
        const impulse = pulseForce / Math.sqrt(obs.body.mass);
        obs.body.velocity.x += dx * inv * impulse * 0.8;
        obs.body.velocity.z += dz * inv * impulse - 14;
        obs.body.velocity.y += 3.5;
        obs.body.wasRepelled = true;
      }
    }
  }

  private triggerMagneticSwitch(switchObs: (typeof this.chunkManager.obstacles)[number]): void {
    this.chunkManager.activateSwitch(switchObs);
    this.switchesActivated += 1;
    soundEngine.playSwitchActivate();
    this.addCombo(110);
    this.awardTrick('SWITCH_TRICKSHOT');
    this.effects.spawnBurst(
      switchObs.body.position.x,
      1.6,
      switchObs.body.position.z,
      '#10b981',
      16,
      9,
      1.2
    );

    // Deactivate Energy Walls / Laser Beams within 35m ahead & reward coins!
    let clearedWalls = 0;
    for (const other of this.chunkManager.obstacles) {
      if (
        other.body.active &&
        (other.type === ObstacleType.ENERGY_WALL ||
          other.type === ObstacleType.LASER_BEAM) &&
        other.body.position.z < switchObs.body.position.z &&
        other.body.position.z > switchObs.body.position.z - 36
      ) {
        other.body.active = false;
        clearedWalls++;
        this.effects.spawnBurst(
          other.body.position.x,
          1.5,
          other.body.position.z,
          '#38bdf8',
          12,
          8,
          1.1
        );
      }
    }

    for (let k = 0; k < 3; k++) {
      this.chunkManager.spawnCollectible(
        CollectibleType.GOLDEN_COIN,
        switchObs.body.position.x,
        1.1,
        switchObs.body.position.z - 6 - k * 2.5
      );
    }

    this.triggerCallout(
      clearedWalls > 0
        ? 'SWITCH ACTIVATED: BARRIER DISABLED!'
        : 'SWITCH ACTIVATED: +BONUS GOLD!',
      'attract'
    );
  }

  private getDifficultyInfo(distance: number): {
    tier: string;
    speed: number;
  } {
    let tier = 'Beginner';
    if (distance >= 12000) tier = 'Insane';
    else if (distance >= 8000) tier = 'Extreme';
    else if (distance >= 5000) tier = 'Expert';
    else if (distance >= 3000) tier = 'Hard';
    else if (distance >= 1500) tier = 'Normal';
    else if (distance >= 500) tier = 'Easy';

    const modeMeta = GAME_MODES.find((m) => m.mode === this.mode);
    const mutMods = calculateMutatorMultipliers(this.activeMutators);
    const anomaly = getBiomeAnomaly(
      this.envController.getCurrentBiome().index,
      this.envController.getCycleNumber()
    );
    const modeSpeed =
      (modeMeta?.speedScale ?? 1.0) *
      mutMods.speedScale *
      anomaly.speedMultiplier;
    const baseSpeed = (19.5 + Math.min(25, Math.sqrt(distance) * 0.21)) * modeSpeed;
    const slowMo = this.powerUpTimers.has(PowerUpType.SLOW_MOTION) ? 0.65 : 1.0;
    return { tier, speed: baseSpeed * slowMo };
  }

  private addCombo(points: number): void {
    const modeMeta = GAME_MODES.find((m) => m.mode === this.mode);
    const mutMods = calculateMutatorMultipliers(this.activeMutators);
    const modeScoreMult = (modeMeta?.scoreMultiplier ?? 1.0) * mutMods.scoreBonus;

    this.comboCount += 1;
    this.comboTimer = this.comboMaxTime;
    const prevIdx = this.multiplierIndex;

    if (this.comboCount >= 40) this.multiplierIndex = 5;
    else if (this.comboCount >= 26) this.multiplierIndex = 4;
    else if (this.comboCount >= 16) this.multiplierIndex = 3;
    else if (this.comboCount >= 8) this.multiplierIndex = 2;
    else if (this.comboCount >= 3) this.multiplierIndex = 1;
    else this.multiplierIndex = 0;

    const mult = MULTIPLIER_STEPS[this.multiplierIndex];
    this.highestMultiplier = Math.max(this.highestMultiplier, mult);
    this.score += points * mult * modeScoreMult;

    if (this.multiplierIndex > prevIdx) {
      if (mult === 10) this.triggerCallout('MAGNET MASTER! x10', 'gold');
      else if (mult >= 4)
        this.triggerCallout(`MAGNETIC COMBO! x${mult}`, 'attract');
    }
  }

  private awardTrick(id: TrickId, extraScale = 1): void {
    const bonus = this.trickTracker.triggerTrick(
      id,
      MULTIPLIER_STEPS[this.multiplierIndex],
      0.45,
      extraScale
    );
    if (bonus > 0) {
      this.score += bonus;
    }
  }

  private onEnemyRepelled(pos: THREE.Vector3): void {
    const save = saveManager.getData();
    const capBoost = 1 + save.upgrades.energyCapacitor * 0.25;
    this.enemiesRepelled += 1;
    this.energyCharge = Math.min(100, this.energyCharge + 10 * capBoost);
    this.addCombo(50);
    if (this.player.pos.y > 0.35) {
      this.awardTrick('AIR_DEFLECT');
    } else if (this.trickTracker.isParryWindowOpen()) {
      this.awardTrick('ZERO_LATENCY_PARRY');
    }
    this.effects.spawnBurst(pos.x, pos.y + 0.8, pos.z, '#ef4444', 10, 8, 1.1);
    if (this.enemiesRepelled % 5 === 0) {
      this.triggerCallout('PERFECT REPULSION!', 'repel');
    }
  }

  private triggerCallout(
    text: string,
    tone: 'attract' | 'repel' | 'gold' | 'danger'
  ): void {
    this.calloutText = text;
    this.calloutTone = tone;
    this.calloutId += 1;
    this.calloutTimer = 1.9;
  }

  private addShake(amount: number): void {
    if (saveManager.getData().settings.screenShake) {
      this.screenShake = Math.min(1.1, this.screenShake + amount);
    }
  }

  private activatePowerUp(type: PowerUpType): void {
    soundEngine.playPowerUp();
    const save = saveManager.getData();
    const bonusSec = save.upgrades.powerUpDuration * 1.8;

    if (type === PowerUpType.ENERGY_BURST) {
      this.energyCharge = 100;
      this.triggerEnergyBurst();
      return;
    }

    if (type === PowerUpType.SHIELD) {
      this.hasShield = true;
      this.triggerCallout('FLUX SHIELD EQUIPPED', 'attract');
      return;
    }

    const baseDuration = 8.5 + bonusSec;
    this.powerUpTimers.set(type, {
      remaining: baseDuration,
      duration: baseDuration,
    });
    this.triggerCallout(`${POWERUP_LABELS[type].label.toUpperCase()}!`, 'gold');
  }

  private updateEventsAndBoss(dt: number, forwardSpeed: number): void {
    if (
      this.activeEvent !== SpecialEventType.NONE &&
      this.activeEvent !== SpecialEventType.GIANT_BOSS
    ) {
      this.eventTimer -= dt;
      if (this.eventTimer <= 0) {
        this.activeEvent = SpecialEventType.NONE;
      }
    }

    if (this.totalDistance >= this.nextBossDistance && !this.bossGroup) {
      this.spawnBoss();
      this.nextBossDistance = this.totalDistance + 1050;
    } else if (
      this.totalDistance >= this.nextEventDistance &&
      this.activeEvent === SpecialEventType.NONE &&
      !this.bossGroup
    ) {
      const eventPool = [
        SpecialEventType.METAL_STORM,
        SpecialEventType.ROBOT_INVASION,
        SpecialEventType.GOLD_RUSH,
        SpecialEventType.MAGNETIC_CHAOS,
        SpecialEventType.GRAVITY_FAILURE,
        SpecialEventType.TREASURE_CORRIDOR,
      ];
      const nextEv = eventPool[Math.floor(Math.random() * eventPool.length)];
      this.activeEvent = nextEv;
      this.eventTimer = 11.5;
      this.nextEventDistance = this.totalDistance + 360 + Math.random() * 140;
      this.triggerCallout(EVENT_LABELS[nextEv], 'gold');
      if (nextEv === SpecialEventType.GOLD_RUSH) {
        this.triggerCallout('COIN RUSH!', 'gold');
      }
    }

    if (this.bossGroup) {
      const bossZTarget = this.player.pos.z - 25;
      this.bossPos.z = THREE.MathUtils.damp(this.bossPos.z, bossZTarget, 10, dt);
      const swayX = Math.sin(this.totalDistance * 0.08) * 3.2;
      this.bossPos.x = THREE.MathUtils.damp(this.bossPos.x, swayX, 5, dt);
      this.bossGroup.position.copy(this.bossPos);

      const coreOrb = this.bossGroup.userData.coreOrb as THREE.Mesh | undefined;
      const coreRing = this.bossGroup.userData.coreRing as THREE.Mesh | undefined;
      if (coreOrb) coreOrb.rotation.y += dt * 3.5;
      if (coreRing) coreRing.rotation.z -= dt * 2.8;

      if (this.bossHitFlash > 0) {
        this.bossHitFlash -= dt;
        this.bossGroup.visible = Math.floor(this.bossHitFlash * 24) % 2 === 0;
      } else {
        this.bossGroup.visible = true;
      }

      this.bossAttackTimer -= dt;
      if (this.bossAttackTimer <= 0) {
        const wave = generateBossWave(
          this.bossType,
          this.bossStage,
          this.bossWaveIndex++,
          forwardSpeed
        );
        this.bossAttackTimer = wave.cooldown;
        this.bossWaveLabel = wave.label;

        for (const sp of wave.spawns) {
          const laneX = getBossLaneX(sp.lane);
          const spawnZ = this.bossPos.z + sp.zOffset;
          if (sp.kind === 'enemy' && sp.enemyType) {
            const spawned = this.chunkManager.spawnEnemy(
              sp.enemyType,
              laneX,
              spawnZ,
              !!sp.isProjectile
            );
            if (sp.velZBoost) spawned.body.velocity.z = sp.velZBoost;
            if (sp.velX) spawned.body.velocity.x = sp.velX;
          } else if (sp.kind === 'obstacle' && sp.obstacleType) {
            this.chunkManager.spawnObstacle(
              sp.obstacleType,
              laneX,
              spawnZ,
              Math.random
            );
          } else if (sp.kind === 'collectible' && sp.collectibleType) {
            this.chunkManager.spawnCollectible(
              sp.collectibleType,
              laneX,
              1.15,
              spawnZ
            );
          }
        }
      }

      for (const e of this.chunkManager.enemies) {
        if (!e.body.active || !e.body.wasRepelled) continue;
        if (e.body.velocity.z < -6) {
          const d = e.body.position.distanceTo(this.bossPos);
          if (d < 4.6) {
            e.body.active = false;
            this.effects.spawnBurst(
              e.body.position.x,
              2.2,
              e.body.position.z,
              '#facc15',
              16,
              12,
              1.3
            );
            this.damageBoss(1);
          }
        }
      }
      for (const o of this.chunkManager.obstacles) {
        if (!o.body.active || !o.body.wasRepelled) continue;
        if (o.body.velocity.z < -6) {
          const d = o.body.position.distanceTo(this.bossPos);
          if (d < 4.6) {
            o.body.active = false;
            this.effects.spawnBurst(
              o.body.position.x,
              2.2,
              o.body.position.z,
              '#f97316',
              14,
              11,
              1.2
            );
            this.damageBoss(1);
          }
        }
      }
    }
  }

  private spawnBoss(): void {
    const types = [
      BossType.MAGNO_TITAN,
      BossType.POLARITY_DEVOURER,
      BossType.IRON_COLOSSUS,
    ];
    this.bossType = types[this.bossesDefeated % types.length];
    this.bossMaxHealth = 6 + this.bossesDefeated * 2;
    this.bossHealth = this.bossMaxHealth;
    this.bossArmorPlates = 3;
    this.bossStage = 1;
    this.bossAttackTimer = 1.4;
    this.bossPos.set(0, 0, this.player.pos.z - 38);

    this.bossGroup = buildBossMesh(this.bossType, this.assets);
    this.bossGroup.position.copy(this.bossPos);
    this.scene.add(this.bossGroup);

    this.activeEvent = SpecialEventType.GIANT_BOSS;
    soundEngine.playBossIntro();
    this.addShake(0.5);
    this.triggerCallout('BOSS: REPEL MISSILES BACK!', 'danger');
  }

  private damageBoss(dmg: number): void {
    if (!this.bossGroup) return;
    this.bossHealth = Math.max(0, this.bossHealth - dmg);
    this.bossHitFlash = 0.45;
    this.addShake(0.4);
    soundEngine.playChainReaction();
    this.addCombo(150);

    // Strip armor plates visually as boss takes damage
    const plates = this.bossGroup.userData.armorPlates as THREE.Mesh[] | undefined;
    if (plates) {
      const ratio = this.bossHealth / Math.max(1, this.bossMaxHealth);
      const activePlates = Math.ceil(ratio * 3);
      if (activePlates < this.bossArmorPlates) {
        soundEngine.playArmorBreak();
        this.awardTrick('TITAN_ARMOR_CRACK');
      }
      this.bossArmorPlates = activePlates;
      plates.forEach((p, idx) => {
        p.visible = idx < activePlates;
      });
    }

    if (this.bossHealth <= this.bossMaxHealth * 0.5 && this.bossStage === 1) {
      this.bossStage = 2;
      this.triggerCallout('BOSS STAGE 2: CORE EXPOSED!', 'danger');
    }

    if (this.bossHealth <= 0) {
      this.effects.spawnBurst(
        this.bossPos.x,
        2.5,
        this.bossPos.z,
        '#facc15',
        36,
        16,
        1.6
      );
      for (let i = 0; i < 9; i++) {
        this.chunkManager.spawnCollectible(
          i === 4 ? CollectibleType.KEY : CollectibleType.GOLDEN_COIN,
          LANE_X[i % 3],
          1.2,
          this.player.pos.z - 14 - i * 2
        );
      }
      this.bossesDefeated += 1;
      personalRecords.recordBossClearedInBiome(
        this.envController.getCurrentBiome().index
      );
      this.score += 1500;
      this.player.triggerVictory();
      this.triggerCallout('BOSS DEFEATED! +1500', 'gold');
      this.removeBoss();
      this.activeEvent = SpecialEventType.NONE;
    }
  }

  private removeBoss(): void {
    if (this.bossGroup) {
      this.scene.remove(this.bossGroup);
      this.bossGroup = null;
    }
  }

  private takeDamage(): void {
    if (this.invulnTimer > 0) return;
    if (this.powerUpTimers.has(PowerUpType.INVINCIBILITY)) return;

    if (this.hasShield) {
      this.hasShield = false;
      this.invulnTimer = 1.1;
      this.effects.triggerShockwave(
        this.player.pos.x,
        this.player.pos.y,
        this.player.pos.z,
        0x60a5fa
      );
      soundEngine.playShieldBreak();
      this.triggerCallout('SHIELD ABSORBED HIT!', 'attract');
      return;
    }

    this.health -= 1;
    this.invulnTimer = 1.25;
    this.player.triggerDamage();
    soundEngine.playDamage();
    this.addShake(0.85);
    this.effects.spawnBurst(
      this.player.pos.x,
      this.player.pos.y + 1,
      this.player.pos.z,
      '#ef4444',
      18,
      10,
      1.2
    );

    this.multiplierIndex = Math.max(0, this.multiplierIndex - 2);
    this.comboCount = Math.floor(this.comboCount * 0.4);

    if (this.health <= 0) {
      this.finishRun();
    } else {
      this.triggerCallout('HULL DAMAGED!', 'danger');
    }
  }

  private finishRun(): void {
    this.status = GameStatus.GAMEOVER;
    this.removeBoss();
    soundEngine.playGameOver();

    const biomeReached = this.envController.getCurrentBiome().name;
    const outcome = saveManager.recordRunOutcome({
      mode: this.mode,
      biomeReached,
      distance: this.totalDistance,
      score: this.score,
      coinsEarned: this.runCoins,
      keysEarned: this.runKeys,
      enemiesRepelled: this.enemiesRepelled,
      objectsCollected: this.objectsCollected,
      chainReactions: this.chainReactions,
      switchesActivated: this.switchesActivated,
      bossesDefeated: this.bossesDefeated,
      highestMultiplier: this.highestMultiplier,
    });

    if (outcome.newlyUnlocked.length > 0) {
      soundEngine.playAchievementChime();
    }

    const { speed: endSpeed } = this.getDifficultyInfo(this.totalDistance);
    this.lastRunTelemetry = this.telemetryRecorder.finalize(
      this.totalDistance,
      endSpeed * 3.6,
      MULTIPLIER_STEPS[this.multiplierIndex],
      this.health,
      this.envController.getCurrentBiome().index,
      this.runCoins,
      this.enemiesRepelled,
      this.chainReactions
    );

    const trickSummary = this.trickTracker.finalizeSummary();
    personalRecords.finalizeRun(
      this.mode,
      this.totalDistance,
      this.score,
      trickSummary
    );

    if (this.isDailyChallengeRun) {
      const daily = getDailyChallengeSpec();
      saveManager.recordDailyChallengeResult(
        daily.dateKey,
        this.totalDistance,
        this.score,
        daily.targetDistance,
        daily.bonusCoins
      );
    }

    this.runStats = {
      mode: this.mode,
      distance: Math.floor(this.totalDistance),
      score: Math.floor(this.score),
      coinsEarned: this.runCoins,
      keysEarned: this.runKeys,
      enemiesRepelled: this.enemiesRepelled,
      objectsCollected: this.objectsCollected,
      chainReactions: this.chainReactions,
      switchesActivated: this.switchesActivated,
      bossesDefeated: this.bossesDefeated,
      highestMultiplier: this.highestMultiplier,
      isNewBestDistance: outcome.isNewBest,
      newlyUnlockedAchievements: outcome.newlyUnlocked,
      styleRank: trickSummary.styleRank,
      trickPoints: trickSummary.totalTrickPoints,
      bestTrickTitle: trickSummary.bestTrickTitle,
    };

    this.publishHUD();
  }

  private updateGameplay(dt: number): void {
    const save = saveManager.getData();
    const modeMeta = GAME_MODES.find((m) => m.mode === this.mode);
    const mutMods = calculateMutatorMultipliers(this.activeMutators);
    const anomaly = getBiomeAnomaly(
      this.envController.getCurrentBiome().index,
      this.envController.getCycleNumber()
    );
    this.currentAnomalyName = anomaly.name;
    if (this.lastBiomeAnomalyIdx !== this.envController.getCurrentBiome().index) {
      this.lastBiomeAnomalyIdx = this.envController.getCurrentBiome().index;
      this.triggerCallout(
        `SECTOR ANOMALY: ${anomaly.name.toUpperCase()}`,
        'attract'
      );
    }

    const modeCoinMult =
      (modeMeta?.coinMultiplier ?? 1.0) *
      mutMods.coinBonus *
      anomaly.coinBonusMultiplier;
    const modeScoreMult = (modeMeta?.scoreMultiplier ?? 1.0) * mutMods.scoreBonus;

    this.tutorialCoach.update(dt);
    this.trickTracker.update(dt);
    if (this.totalDistance > 95) {
      this.tutorialCoach.trigger('repel_defense', 4.2);
    }
    if (this.totalDistance > 210) {
      this.tutorialCoach.trigger('non_metallic', 4.0);
    }
    if (this.totalDistance > 360) {
      this.tutorialCoach.trigger('chain_reaction', 4.2);
    }
    if (this.totalDistance > 520) {
      this.tutorialCoach.trigger('switch_relay', 4.2);
    }
    if (this.energyCharge >= 100) {
      this.tutorialCoach.trigger('energy_burst', 4.2);
    }

    const { speed: forwardSpeed } = this.getDifficultyInfo(this.totalDistance);
    const lowGravity =
      this.activeEvent === SpecialEventType.GRAVITY_FAILURE || mutMods.lowGravity;
    const supercharged = this.powerUpTimers.has(PowerUpType.SUPERCHARGE);
    const isInvincible = this.powerUpTimers.has(PowerUpType.INVINCIBILITY);
    const coinMagnetActive = this.powerUpTimers.has(PowerUpType.COIN_MAGNET);
    const doubleRewards = this.powerUpTimers.has(PowerUpType.DOUBLE_REWARDS);

    for (const [key, timer] of this.powerUpTimers.entries()) {
      timer.remaining -= dt;
      if (timer.remaining <= 0) {
        this.powerUpTimers.delete(key);
      }
    }

    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.polarityFlashTime > 0)
      this.polarityFlashTime = Math.max(0, this.polarityFlashTime - dt);
    if (this.calloutTimer > 0) {
      this.calloutTimer -= dt;
      if (this.calloutTimer <= 0) this.calloutText = '';
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
        this.multiplierIndex = 0;
      }
    }

    const prevZ = this.player.pos.z;
    this.player.update(
      dt,
      forwardSpeed,
      lowGravity,
      this.hasShield,
      isInvincible,
      supercharged,
      false
    );
    const stepDist = prevZ - this.player.pos.z;
    this.totalDistance += stepDist;
    this.score +=
      stepDist * MULTIPLIER_STEPS[this.multiplierIndex] * 0.5 * modeScoreMult;

    const capRate =
      (1 + save.upgrades.energyCapacitor * 0.25) * mutMods.energyChargeScale;
    this.energyCharge = Math.min(100, this.energyCharge + dt * 2.2 * capRate);

    if (this.player.pos.z < ORIGIN_RECENTER_THRESHOLD) {
      const shift = -ORIGIN_RECENTER_THRESHOLD;
      this.player.pos.z += shift;
      this.player.group.position.z += shift;
      this.camera.position.z += shift;
      this.bossPos.z += shift;
      if (this.bossGroup) this.bossGroup.position.z += shift;
      this.chunkManager.shiftOriginZ(shift);
      this.effects.shiftOriginZ(shift);
      this.ambientParticles.shiftOriginZ(shift);
    }

    const biome = this.envController.update(
      dt,
      this.totalDistance,
      this.startBiomeIndex,
      this.scene,
      this.hemiLight,
      this.keyLight,
      this.trackMaterial,
      this.railMaterial
    );

    soundEngine.setMusicContext(
      1 + Math.min(1.2, this.totalDistance / 5500),
      biome.index
    );

    const splitUpdate = personalRecords.updateRunProgress(
      dt,
      this.totalDistance,
      this.score,
      biome.index
    );
    if (splitUpdate.splitCrossedLabel) {
      this.triggerCallout(
        splitUpdate.isNewSplitRecord
          ? `SPLIT RECORD: ${splitUpdate.splitCrossedLabel}!`
          : `CHECKPOINT: ${splitUpdate.splitCrossedLabel}`,
        'gold'
      );
    }

    this.ambientParticles.update(dt, this.player.pos.z, biome);

    this.chunkManager.update(
      dt,
      this.player.pos.z,
      this.totalDistance,
      biome,
      false,
      this.activeEvent,
      save.upgrades.magneticRange +
        (this.powerUpTimers.has(PowerUpType.LUCKY_MAGNET) ? 2 : 0)
    );

    this.updateEventsAndBoss(dt, forwardSpeed);

    const isChaosMode = this.mode === GameMode.MAGNETIC_CHAOS_MODE;
    const fieldConfig = {
      polarity: this.player.polarity,
      range:
        (12.5 + save.upgrades.magneticRange * 2.5) *
        (supercharged ? 1.6 : 1.0),
      strength:
        (340 + save.upgrades.magneticStrength * 75) *
        (supercharged ? 1.55 : 1.0) *
        mutMods.forceScale *
        anomaly.forceMultiplier,
      softeningFactor: 2.2,
      chaosMultiplier:
        (this.activeEvent === SpecialEventType.MAGNETIC_CHAOS ? 2.0 : 1.0) *
        (isChaosMode ? 1.85 : 1.0),
      lowGravity,
      coinMagnetActive,
    };

    const pX = this.player.pos.x;
    const pCenterY = this.player.getColliderCenterY();
    const pHalfH = this.player.getColliderHalfHeight();
    const pZ = this.player.pos.z;

    this.fieldBodyScratch.length = 0;

    // 1. Collectibles
    for (let i = this.chunkManager.collectibles.length - 1; i >= 0; i--) {
      const c = this.chunkManager.collectibles[i];
      if (!c.body.active) continue;

      updateMagneticBodyPhysics(c.body, this.player.pos, fieldConfig, dt, true);
      c.spinPhase += dt * 4.5;
      c.body.mesh.rotation.y = c.spinPhase;

      if (c.body.position.z < pZ + 5 && c.body.position.z > pZ - 26) {
        this.fieldBodyScratch.push(c.body);
      }

      const dx = c.body.position.x - pX;
      const dy = c.body.position.y - pCenterY;
      const dz = c.body.position.z - pZ;
      if (dx * dx + dy * dy + dz * dz < 2.25) {
        c.body.active = false;
        this.objectsCollected += 1;
        this.energyCharge = Math.min(100, this.energyCharge + 2.5 * capRate);
        const coinMult =
          (1 + save.upgrades.coinBonus * 0.2) *
          (doubleRewards ? 2 : 1) *
          modeCoinMult;

        if (c.type === CollectibleType.COIN) {
          const gained = Math.max(1, Math.round(1 * coinMult));
          this.runCoins += gained;
          this.addCombo(15);
          soundEngine.playCoin(this.comboCount, false);
          this.effects.spawnBurst(
            c.body.position.x,
            c.body.position.y,
            c.body.position.z,
            '#fbbf24',
            6,
            5,
            0.8
          );
        } else if (c.type === CollectibleType.GOLDEN_COIN) {
          const gained = Math.max(5, Math.round(5 * coinMult));
          this.runCoins += gained;
          this.addCombo(45);
          if (this.player.pos.y > 0.35) {
            this.awardTrick('SKY_MAGNET_SNAG');
          }
          soundEngine.playCoin(this.comboCount, true);
          this.effects.spawnBurst(
            c.body.position.x,
            c.body.position.y,
            c.body.position.z,
            '#fef08a',
            10,
            7,
            1.0
          );
        } else if (c.type === CollectibleType.KEY) {
          this.runKeys += doubleRewards ? 2 : 1;
          this.addCombo(120);
          if (this.player.pos.y > 0.35) {
            this.awardTrick('SKY_MAGNET_SNAG');
          }
          soundEngine.playKeyOrCrystal();
          this.triggerCallout('MAGNETIC KEY ACQUIRED!', 'gold');
          this.effects.spawnBurst(
            c.body.position.x,
            c.body.position.y,
            c.body.position.z,
            '#22d3ee',
            14,
            8,
            1.1
          );
        } else if (c.type === CollectibleType.ENERGY_ORB) {
          this.energyCharge = Math.min(100, this.energyCharge + 35);
          this.addCombo(40);
          soundEngine.playPowerUp();
          this.effects.spawnBurst(
            c.body.position.x,
            c.body.position.y,
            c.body.position.z,
            '#34d399',
            10,
            7,
            1.0
          );
        } else if (c.type === CollectibleType.METAL_CRYSTAL) {
          const gained = Math.round(15 * coinMult);
          this.runCoins += gained;
          this.addCombo(100);
          soundEngine.playKeyOrCrystal();
          this.effects.spawnBurst(
            c.body.position.x,
            c.body.position.y,
            c.body.position.z,
            '#f472b6',
            14,
            8,
            1.1
          );
        } else if (c.type === CollectibleType.MYSTERY_CAPSULE) {
          const bonus = Math.round(25 * coinMult);
          this.runCoins += bonus;
          this.health = Math.min(this.maxHealth, this.health + 1);
          soundEngine.playKeyOrCrystal();
          this.triggerCallout(`MYSTERY CAPSULE: +${bonus} & +1 HP!`, 'gold');
          this.effects.spawnBurst(
            c.body.position.x,
            c.body.position.y,
            c.body.position.z,
            '#c084fc',
            16,
            9,
            1.2
          );
        }
      }
    }

    // 2. PowerUps
    for (const p of this.chunkManager.powerUps) {
      if (!p.active) continue;
      p.phase += dt * 3;
      p.mesh.rotation.y = p.phase;
      p.mesh.position.y = p.position.y + Math.sin(p.phase * 1.5) * 0.22;

      const dx = p.position.x - pX;
      const dy = p.position.y - pCenterY;
      const dz = p.position.z - pZ;
      if (dx * dx + dy * dy + dz * dz < 2.6) {
        p.active = false;
        this.objectsCollected += 1;
        this.activatePowerUp(p.type);
        this.effects.spawnBurst(
          p.position.x,
          p.position.y,
          p.position.z,
          '#38bdf8',
          14,
          9,
          1.1
        );
      }
    }

    // 3. Obstacles & Switches
    for (const o of this.chunkManager.obstacles) {
      if (!o.body.active) continue;

      if (o.type === ObstacleType.ROTATING_GATE && o.body.mesh.userData.spinner) {
        (o.body.mesh.userData.spinner as THREE.Mesh).rotation.z += dt * 3.2;
      }
      if (o.type === ObstacleType.ROBOT_ARM && o.body.mesh.userData.arm) {
        o.movePhase += dt * 2.5;
        o.body.mesh.rotation.z = Math.sin(o.movePhase) * 0.45;
      }
      if (o.type === ObstacleType.MOVING_METAL_WALL) {
        o.movePhase += dt * 2.2;
        o.body.position.x += Math.cos(o.movePhase) * o.moveAmp * dt;
      }
      if (o.type === ObstacleType.METAL_BARREL) {
        o.body.position.z += 3.5 * dt;
        o.body.mesh.rotation.x += dt * 3;
      }

      // Magnetic Switches activate when player stays in Repel within range!
      if (
        o.type === ObstacleType.MAGNETIC_SWITCH &&
        !o.switchActivated &&
        this.player.polarity === Polarity.REPEL
      ) {
        const dSwitch = o.body.position.distanceTo(this.player.pos);
        if (dSwitch < fieldConfig.range * 0.85) {
          this.triggerMagneticSwitch(o);
        }
      }

      updateMagneticBodyPhysics(o.body, this.player.pos, fieldConfig, dt, false);

      if (
        o.body.isMetallic &&
        o.body.position.z < pZ + 5 &&
        o.body.position.z > pZ - 26
      ) {
        this.fieldBodyScratch.push(o.body);
      }

      if (!o.hitPlayer) {
        const obsCenterY = o.body.position.y + o.baseY + o.halfH;
        const hitX = Math.abs(o.body.position.x - pX) < o.halfW + 0.55;
        const hitY = Math.abs(obsCenterY - pCenterY) < o.halfH + pHalfH - 0.12;
        const hitZ = Math.abs(o.body.position.z - pZ) < o.halfD + 0.52;

        if (hitX && hitY && hitZ) {
          o.hitPlayer = true;
          if (isInvincible) {
            o.body.active = false;
            this.effects.spawnBurst(
              o.body.position.x,
              obsCenterY,
              o.body.position.z,
              '#fde047',
              12,
              9,
              1.1
            );
          } else if (o.type === ObstacleType.ICE_PATCH) {
            if (Math.random() < 0.5) this.player.moveLeft();
            else this.player.moveRight();
            this.triggerCallout('ICE PATCH SLIP!', 'attract');
          } else {
            this.takeDamage();
          }
        } else if (o.type !== ObstacleType.ICE_PATCH) {
          const trickBonus = this.trickTracker.tryRegisterNearMiss(
            `obs_${o.type}_${Math.round(o.body.position.z)}`,
            o.body.position.x - pX,
            o.body.position.z - pZ,
            MULTIPLIER_STEPS[this.multiplierIndex]
          );
          if (trickBonus > 0) this.score += trickBonus;
        }
      }
    }

    // 4. Enemies + Articulation + Magnetic Chain Reactions
    const enemies = this.chunkManager.enemies;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.body.active) continue;
      e.phase += dt * 4;

      // Animate articulated drone rotors / wheels / halo spinners
      const rotors = e.body.mesh.userData.rotors as THREE.Mesh[] | undefined;
      if (rotors) {
        rotors.forEach((r) => (r.rotation.y += dt * 24));
      }
      const wheels = e.body.mesh.userData.wheels as THREE.Mesh[] | undefined;
      if (wheels) {
        wheels.forEach((w) => (w.rotation.x += dt * 10));
      }
      const spinner = e.body.mesh.userData.spinner as THREE.Mesh | undefined;
      if (spinner) {
        spinner.rotation.z += dt * 4;
      }

      if (!e.body.wasRepelled && !e.isBossProjectile) {
        const dzToPlayer = pZ - e.body.position.z;
        if (dzToPlayer < 48 && dzToPlayer > -4) {
          e.body.position.z += e.speed * 0.45 * dt;

          if (
            e.type === EnemyType.MAGNETIC_HUNTER ||
            e.type === EnemyType.MINI_BOT
          ) {
            const dx = pX - e.body.position.x;
            e.body.position.x +=
              THREE.MathUtils.clamp(dx, -1, 1) *
              (e.type === EnemyType.MAGNETIC_HUNTER ? 3.8 : 1.6) *
              dt;
          } else if (e.type === EnemyType.FLYING_DRONE) {
            e.body.position.y = 1.6 + Math.sin(e.phase) * 0.45;
            e.body.position.x += Math.cos(e.phase * 0.7) * 2.4 * dt;
          } else if (e.type === EnemyType.ROLLING_BALL) {
            e.body.mesh.rotation.x += dt * 6;
          }
        }
      }

      const { enteredRepel } = updateMagneticBodyPhysics(
        e.body,
        this.player.pos,
        fieldConfig,
        dt,
        false
      );
      if (enteredRepel) {
        this.onEnemyRepelled(e.body.position);
      }

      if (e.body.position.z < pZ + 5 && e.body.position.z > pZ - 26) {
        this.fieldBodyScratch.push(e.body);
      }

      if (e.body.wasRepelled || e.body.velocity.lengthSq() > 36) {
        for (let j = i + 1; j < enemies.length; j++) {
          const other = enemies[j];
          if (!other.body.active) continue;
          const dist = e.body.position.distanceTo(other.body.position);
          if (dist < e.body.collisionRadius + other.body.collisionRadius) {
            e.hp -= 1;
            other.hp -= 1;
            this.chainReactions += 1;
            this.addCombo(120);
            this.awardTrick('FLUX_BOWLING');
            soundEngine.playChainReaction();
            this.effects.spawnBurst(
              other.body.position.x,
              1.0,
              other.body.position.z,
              '#f97316',
              16,
              11,
              1.3
            );
            this.triggerCallout('MASSIVE CHAIN REACTION!', 'gold');
            if (e.hp <= 0) e.body.active = false;
            if (other.hp <= 0) other.body.active = false;
          }
        }
      }

      if (!e.hitPlayer && e.body.active) {
        const enemyCenterY = e.body.position.y + e.body.collisionRadius;
        const dx = Math.abs(e.body.position.x - pX);
        const dy = Math.abs(enemyCenterY - pCenterY);
        const dz = Math.abs(e.body.position.z - pZ);
        const hitRad = e.body.collisionRadius + 0.55;
        if (dx < hitRad && dz < hitRad && dy < e.body.collisionRadius + pHalfH) {
          e.hitPlayer = true;
          if (isInvincible) {
            e.body.active = false;
            this.onEnemyRepelled(e.body.position);
          } else {
            e.body.active = false;
            this.takeDamage();
          }
        }
      }
    }

    for (const o of this.chunkManager.obstacles) {
      if (!o.body.active || !o.body.isMetallic || !o.body.wasRepelled) continue;
      if (o.body.velocity.lengthSq() < 16) continue;
      for (const e of enemies) {
        if (!e.body.active) continue;
        const dist = o.body.position.distanceTo(e.body.position);
        if (dist < o.body.collisionRadius + e.body.collisionRadius) {
          e.body.active = false;
          this.chainReactions += 1;
          this.addCombo(140);
          this.awardTrick('FLUX_BOWLING', 1.2);
          soundEngine.playChainReaction();
          this.effects.spawnBurst(
            e.body.position.x,
            1.0,
            e.body.position.z,
            '#facc15',
            16,
            11,
            1.3
          );
          this.triggerCallout('MASSIVE CHAIN REACTION!', 'gold');
        }
      }
    }

    // Update 3D Magnetic Force Field Arcs
    this.activeFieldLinks = this.fieldVisualizer.update(
      dt,
      save.settings.showFieldLines,
      this.player.pos,
      this.player.polarity,
      fieldConfig.range,
      this.fieldBodyScratch
    );

    this.telemetryRecorder.recordFrame(
      dt,
      this.player.polarity,
      this.totalDistance,
      forwardSpeed * 3.6,
      MULTIPLIER_STEPS[this.multiplierIndex],
      this.health,
      biome.index,
      this.runCoins,
      this.enemiesRepelled,
      this.chainReactions
    );

    // Equipped Player Trail
    this.trailAccum += dt;
    if (this.trailAccum > 0.045) {
      this.trailAccum = 0;
      const trail =
        SHOP_TRAILS.find((t) => t.id === save.equippedTrail) || SHOP_TRAILS[0];
      this.effects.spawnTrailParticle(
        this.player.pos.x,
        this.player.pos.y + 0.25,
        this.player.pos.z,
        trail.colorHex,
        trail.secondaryHex
      );
    }

    this.effects.update(dt);
    this.updateCamera(dt, forwardSpeed, false);

    this.hudAccum += dt;
    if (this.hudAccum >= 0.05) {
      this.hudAccum = 0;
      this.publishHUD();
    }
  }

  private updateCamera(dt: number, forwardSpeed: number, isMenu: boolean): void {
    if (isMenu) {
      const t = performance.now() * 0.0005;
      this.camera.position.set(Math.sin(t) * 2.5, 4.2, 6.2);
      this.camera.lookAt(0, 1.3, -4);
      this.keyLight.position.set(14, 24, 16);
      this.keyLight.target.position.set(0, 0, -6);
      return;
    }

    const targetX = this.player.pos.x * 0.58;
    const targetY = 5.4 + this.player.pos.y * 0.45;
    const targetZ = this.player.pos.z + 8.8;

    this.camera.position.x = THREE.MathUtils.damp(
      this.camera.position.x,
      targetX,
      10,
      dt
    );
    this.camera.position.y = THREE.MathUtils.damp(
      this.camera.position.y,
      targetY,
      8,
      dt
    );
    this.camera.position.z = targetZ;

    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 2.8);
      this.camera.position.x +=
        (Math.random() - 0.5) * this.screenShake * 0.9;
      this.camera.position.y +=
        (Math.random() - 0.5) * this.screenShake * 0.9;
    }

    const targetFov = THREE.MathUtils.clamp(
      62 + (forwardSpeed - 19) * 0.55,
      62,
      79
    );
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 6, dt);
      this.camera.updateProjectionMatrix();
    }

    this.camera.lookAt(
      this.player.pos.x * 0.35,
      1.35 + this.player.pos.y * 0.35,
      this.player.pos.z - 12
    );

    this.keyLight.position.set(
      this.player.pos.x + 14,
      24,
      this.player.pos.z + 10
    );
    this.keyLight.target.position.set(
      this.player.pos.x,
      0,
      this.player.pos.z - 12
    );
  }

  private loop = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    if (this.status === GameStatus.PLAYING) {
      this.updateGameplay(dt);
    } else if (this.status === GameStatus.MENU) {
      this.player.update(dt, 0, false, false, false, false, true);
      this.ambientParticles.update(
        dt,
        0,
        this.envController.getCurrentBiome()
      );
      this.updateCamera(dt, 18, true);
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.loop);
    } else {
      this.frameId = requestAnimationFrame(this.loop);
    }
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync
        ? gl.getSyncParameter(sync, gl.SYNC_STATUS)
        : gl.ALREADY_SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  public publishHUD(): void {
    const { tier, speed } = this.getDifficultyInfo(this.totalDistance);
    const activePowerUps: ActivePowerUpHUD[] = [];
    this.powerUpTimers.forEach((v, type) => {
      activePowerUps.push({
        type,
        label: POWERUP_LABELS[type].label,
        remaining: v.remaining,
        duration: v.duration,
        color: POWERUP_LABELS[type].color,
      });
    });

    const bossTitle =
      this.bossType === BossType.MAGNO_TITAN
        ? 'MAGNO-TITAN MK.I'
        : this.bossType === BossType.POLARITY_DEVOURER
          ? 'POLARITY DEVOURER'
          : 'IRON COLOSSUS';

    this.onHUDUpdate({
      status: this.status,
      mode: this.mode,
      distance: Math.floor(this.totalDistance),
      score: Math.floor(this.score),
      coins: this.runCoins,
      keys: this.runKeys,
      health: this.health,
      maxHealth: this.maxHealth,
      hasShield: this.hasShield,
      polarity: this.player.polarity,
      multiplier: MULTIPLIER_STEPS[this.multiplierIndex],
      comboCount: this.comboCount,
      comboProgress: Math.max(0, this.comboTimer / this.comboMaxTime),
      energyCharge: Math.floor(this.energyCharge),
      speed: Math.round(speed * 3.6),
      difficultyTier: tier,
      biomeIndex: this.envController.getCurrentBiome().index,
      biomeName: this.envController.getCurrentBiome().name,
      biomeCycle: this.envController.getCycleNumber() + 1,
      activeEvent: this.activeEvent,
      eventTimer: Math.max(0, this.eventTimer),
      eventLabel: EVENT_LABELS[this.activeEvent],
      activePowerUps,
      bossActive: !!this.bossGroup,
      bossName: bossTitle,
      bossWaveLabel: this.bossWaveLabel,
      bossHealth: this.bossHealth,
      bossMaxHealth: this.bossMaxHealth,
      bossArmorPlates: this.bossArmorPlates,
      bossStage: this.bossStage,
      calloutText: this.calloutText,
      calloutId: this.calloutId,
      calloutTone: this.calloutTone,
      polarityFlashTime: this.polarityFlashTime,
      activeFieldLinks: this.activeFieldLinks,
      activeMutators: [...this.activeMutators],
      biomeAnomalyName: this.currentAnomalyName,
      tacticalHint: this.tutorialCoach.getActiveHint(),
      styleRank: this.trickTracker.getStyleRank(),
      trickFeed: this.trickTracker.getVisibleFeed().map((f) => ({
        uid: f.uid,
        title: f.title,
        bonusScore: f.bonusScore,
        tone: f.tone,
      })),
      paceDeltaMeters:
        personalRecords.getPaceDelta(this.mode, this.totalDistance).targetBest > 0
          ? personalRecords.getPaceDelta(this.mode, this.totalDistance).deltaMeters
          : null,
      runStats: this.runStats,
    });
  }

  public getLastRunTelemetry(): RunTelemetrySummary | null {
    return this.lastRunTelemetry;
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.repeat) return;
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyA') {
      this.moveLeft();
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      this.moveRight();
    } else if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
      if (this.status === GameStatus.PLAYING) {
        e.preventDefault();
        this.jump();
      }
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      this.slide();
    } else if (
      code === 'KeyE' ||
      code === 'KeyQ' ||
      code === 'ShiftLeft' ||
      code === 'ShiftRight'
    ) {
      this.switchPolarity();
    } else if (code === 'KeyF') {
      this.triggerEnergyBurst();
    } else if (code === 'Escape' || code === 'KeyP') {
      if (this.status === GameStatus.PLAYING) this.pauseGame();
      else if (this.status === GameStatus.PAUSED) this.resumeGame();
    }
  };

  private handleTouchStart = (e: TouchEvent): void => {
    if (this.status !== GameStatus.PLAYING || e.touches.length === 0) return;
    if ((e.target as HTMLElement)?.closest('button')) return;
    this.touchStartX = e.touches[0].clientX;
    this.touchStartY = e.touches[0].clientY;
    this.touchActive = true;
  };

  private handleTouchEnd = (e: TouchEvent): void => {
    if (!this.touchActive || this.status !== GameStatus.PLAYING) return;
    this.touchActive = false;
    if (e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - this.touchStartX;
    const dy = e.changedTouches[0].clientY - this.touchStartY;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (Math.max(absX, absY) < 22) return;
    if (absX > absY) {
      if (dx > 0) this.moveRight();
      else this.moveLeft();
    } else {
      if (dy < 0) this.jump();
      else this.slide();
    }
  };

  private handleResize = (): void => {
    if (!this.container || this.disposed) return;
    const w = this.container.clientWidth;
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('resize', this.handleResize);
    this.container.addEventListener('touchstart', this.handleTouchStart, {
      passive: true,
    });
    this.container.addEventListener('touchend', this.handleTouchEnd, {
      passive: true,
    });
    this.renderer.domElement.addEventListener(
      'webglcontextlost',
      this.handleContextLost
    );
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    soundEngine.stopMusic();

    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('resize', this.handleResize);
    this.container.removeEventListener('touchstart', this.handleTouchStart);
    this.container.removeEventListener('touchend', this.handleTouchEnd);
    this.renderer.domElement.removeEventListener(
      'webglcontextlost',
      this.handleContextLost
    );

    this.removeBoss();
    this.chunkManager.dispose();
    this.effects.dispose(this.scene);
    this.ambientParticles.dispose(this.scene);
    this.fieldVisualizer.dispose(this.scene);
    this.assets.dispose();
    this.textures.dispose();
    this.trackMaterial.dispose();
    this.railMaterial.dispose();
    this.envRT?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
