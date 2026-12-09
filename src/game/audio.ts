import { Polarity } from './types';
import {
  synthesizeAchievementChime,
  synthesizeArmorBreak,
  synthesizeShieldBreak,
  synthesizeVaultFanfare,
} from './soundEffectsExtended';

// Biome-adaptive musical scales (Hz)
const BIOME_SCALES: number[][] = [
  [220, 261.63, 329.63, 392, 440, 392, 329.63, 293.66], // 0: City (Minor Pentatonic)
  [196, 233.08, 261.63, 293.66, 349.23, 293.66, 261.63, 233.08], // 1: Factory (Industrial)
  [293.66, 349.23, 440, 523.25, 659.25, 523.25, 440, 392], // 2: Crystal Caves (Shimmer)
  [164.81, 196, 246.94, 293.66, 329.63, 293.66, 246.94, 196], // 3: Space (Ambient Dorian)
  [146.83, 174.61, 220, 233.08, 293.66, 233.08, 220, 174.61], // 4: Volcanic (Phrygian)
  [329.63, 392, 493.88, 587.33, 659.25, 587.33, 493.88, 392], // 5: Frozen (Crystalline)
  [246.94, 293.66, 369.99, 440, 493.88, 440, 369.99, 329.63], // 6: Cyber (Synthwave)
  [261.63, 311.13, 392, 466.16, 523.25, 466.16, 392, 311.13], // 7: Jungle (Tribal Synth)
  [349.23, 440, 523.25, 659.25, 783.99, 659.25, 523.25, 440], // 8: Sky (Lydian Uplift)
  [174.61, 220, 261.63, 329.63, 349.23, 329.63, 261.63, 220], // 9: Temple (Harmonic)
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private sfxEnabled = true;
  private musicEnabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicIntensity = 1;
  private currentBiomeIdx = 0;
  private isPlayingRun = false;

  public init(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.36;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.24 : 0;
      this.musicGain.connect(this.masterGain);

      // Pre-build short noise buffer for percussion hi-hats & impacts
      const len = Math.floor(this.ctx.sampleRate * 0.12);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    } catch {
      // Web Audio unavailable
    }
  }

  public setSettings(sfx: boolean, music: boolean): void {
    this.sfxEnabled = sfx;
    this.musicEnabled = music;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        music ? 0.24 : 0,
        this.ctx.currentTime,
        0.05
      );
    }
    if (!music) {
      this.stopMusic();
    } else if (this.isPlayingRun && !this.musicTimer) {
      this.startMusic();
    }
  }

  public setMusicContext(intensity: number, biomeIndex: number): void {
    this.musicIntensity = Math.max(1, Math.min(2.4, intensity));
    this.currentBiomeIdx = biomeIndex % BIOME_SCALES.length;
  }

  public startMusic(): void {
    this.isPlayingRun = true;
    this.init();
    if (!this.musicEnabled || this.musicTimer !== null) return;

    const bassPattern = [55, 55, 65.41, 73.42, 55, 55, 82.41, 73.42];

    const stepTick = () => {
      if (
        !this.ctx ||
        !this.musicGain ||
        !this.musicEnabled ||
        !this.isPlayingRun
      )
        return;
      if (this.ctx.state === 'suspended') return;

      const now = this.ctx.currentTime;
      const step = this.musicStep % 8;
      const scale = BIOME_SCALES[this.currentBiomeIdx] || BIOME_SCALES[0];

      // 1. Driving Synth Bass
      const bassOsc = this.ctx.createOscillator();
      const bassEnv = this.ctx.createGain();
      const bassFilter = this.ctx.createBiquadFilter();
      bassOsc.type = 'sawtooth';
      const rootBoost = 1 + (this.currentBiomeIdx % 3) * 0.06;
      bassOsc.frequency.setValueAtTime(bassPattern[step] * rootBoost, now);
      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(300 * this.musicIntensity, now);
      bassEnv.gain.setValueAtTime(0.001, now);
      bassEnv.gain.exponentialRampToValueAtTime(0.24, now + 0.015);
      bassEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      bassOsc.connect(bassFilter);
      bassFilter.connect(bassEnv);
      bassEnv.connect(this.musicGain);
      bassOsc.start(now);
      bassOsc.stop(now + 0.16);

      // 2. Kick on beats 0 & 4
      if (step % 4 === 0) {
        const kick = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(128, now);
        kick.frequency.exponentialRampToValueAtTime(42, now + 0.11);
        kGain.gain.setValueAtTime(0.32, now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        kick.connect(kGain);
        kGain.connect(this.musicGain);
        kick.start(now);
        kick.stop(now + 0.13);
      }

      // 3. Crisp Hi-Hat on off-beats when intensity rises
      if (this.noiseBuffer && (step % 2 === 1 || this.musicIntensity > 1.35)) {
        const hat = this.ctx.createBufferSource();
        hat.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 6500;
        const hGain = this.ctx.createGain();
        hGain.gain.setValueAtTime(0.07 * Math.min(1.5, this.musicIntensity), now);
        hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        hat.connect(hp);
        hp.connect(hGain);
        hGain.connect(this.musicGain);
        hat.start(now);
        hat.stop(now + 0.05);
      }

      // 4. Biome-specific Lead Arpeggio
      if (step % 2 === 1 || this.musicIntensity > 1.25) {
        const arpOsc = this.ctx.createOscillator();
        const arpEnv = this.ctx.createGain();
        arpOsc.type = this.currentBiomeIdx % 2 === 0 ? 'triangle' : 'sine';
        const note = scale[(this.musicStep * 3) % scale.length];
        arpOsc.frequency.setValueAtTime(note, now);
        arpEnv.gain.setValueAtTime(0.001, now);
        arpEnv.gain.exponentialRampToValueAtTime(0.11, now + 0.01);
        arpEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        arpOsc.connect(arpEnv);
        arpEnv.connect(this.musicGain);
        arpOsc.start(now);
        arpOsc.stop(now + 0.14);
      }

      this.musicStep++;
    };

    this.musicTimer = window.setInterval(stepTick, 150);
  }

  public stopMusic(): void {
    this.isPlayingRun = false;
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public playUIClick(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.045);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playPolaritySwitch(polarity: Polarity): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = polarity === Polarity.ATTRACT ? 'sine' : 'sawtooth';
    if (polarity === Polarity.ATTRACT) {
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
    } else {
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(170, now + 0.11);
    }
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playRepelBlast(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.24);
    gain.gain.setValueAtTime(0.38, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playAttractPull(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.12);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playSwitchActivate(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [440, 660, 880].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.04;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  public playCoin(combo = 1, isGolden = false): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const pitchBoost = Math.min(12, combo) * 32;
    const base = (isGolden ? 880 : 660) + pitchBoost;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.setValueAtTime(base * 1.33, now + 0.05);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playKeyOrCrystal(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.045;
      osc.frequency.setValueAtTime(n, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  public playPowerUp(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.28);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  public playJump(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.11);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playDamage(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.28);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  public playChainReaction(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [330, 440, 660, 880].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      const t = now + idx * 0.03;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  public playBossIntro(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [0, 0.25, 0.5].forEach((offset) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now + offset);
      osc.frequency.linearRampToValueAtTime(75, now + offset + 0.2);
      gain.gain.setValueAtTime(0.28, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.23);
    });
  }

  public playGameOver(): void {
    this.stopMusic();
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [293.66, 261.63, 220, 146.83].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + idx * 0.14;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  }

  public playArmorBreak(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    synthesizeArmorBreak(this.ctx, this.masterGain);
  }

  public playShieldBreak(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    synthesizeShieldBreak(this.ctx, this.masterGain);
  }

  public playVaultFanfare(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    synthesizeVaultFanfare(this.ctx, this.masterGain);
  }

  public playAchievementChime(): void {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    synthesizeAchievementChime(this.ctx, this.masterGain);
  }
}

export const soundEngine = new SoundEngine();
