import { Polarity } from './types';

export interface TelemetrySample {
  distance: number;
  speedKmh: number;
  multiplier: number;
  health: number;
  biomeIndex: number;
  polarity: Polarity;
  coins: number;
  repelled: number;
  chains: number;
}

export interface RunTelemetrySummary {
  samples: TelemetrySample[];
  attractSeconds: number;
  repelSeconds: number;
  peakSpeedKmh: number;
  peakMultiplier: number;
  biomeTransitions: { distance: number; biomeIndex: number }[];
}

export class RunTelemetryRecorder {
  private samples: TelemetrySample[] = [];
  private biomeTransitions: { distance: number; biomeIndex: number }[] = [];
  private nextSampleDistance = 0;
  private lastBiomeIndex = -1;
  private attractSeconds = 0;
  private repelSeconds = 0;
  private peakSpeedKmh = 0;
  private peakMultiplier = 1;

  public reset(): void {
    this.samples = [];
    this.biomeTransitions = [];
    this.nextSampleDistance = 0;
    this.lastBiomeIndex = -1;
    this.attractSeconds = 0;
    this.repelSeconds = 0;
    this.peakSpeedKmh = 0;
    this.peakMultiplier = 1;
  }

  public recordFrame(
    dt: number,
    polarity: Polarity,
    distance: number,
    speedKmh: number,
    multiplier: number,
    health: number,
    biomeIndex: number,
    coins: number,
    repelled: number,
    chains: number
  ): void {
    if (polarity === Polarity.ATTRACT) {
      this.attractSeconds += dt;
    } else {
      this.repelSeconds += dt;
    }

    if (speedKmh > this.peakSpeedKmh) this.peakSpeedKmh = speedKmh;
    if (multiplier > this.peakMultiplier) this.peakMultiplier = multiplier;

    if (biomeIndex !== this.lastBiomeIndex) {
      this.lastBiomeIndex = biomeIndex;
      this.biomeTransitions.push({
        distance: Math.floor(distance),
        biomeIndex,
      });
    }

    if (distance >= this.nextSampleDistance) {
      this.nextSampleDistance += 60;
      if (this.samples.length < 300) {
        this.samples.push({
          distance: Math.floor(distance),
          speedKmh: Math.round(speedKmh),
          multiplier,
          health,
          biomeIndex,
          polarity,
          coins,
          repelled,
          chains,
        });
      }
    }
  }

  public finalize(
    distance: number,
    speedKmh: number,
    multiplier: number,
    health: number,
    biomeIndex: number,
    coins: number,
    repelled: number,
    chains: number
  ): RunTelemetrySummary {
    if (
      this.samples.length === 0 ||
      distance - this.samples[this.samples.length - 1].distance >= 10
    ) {
      this.samples.push({
        distance: Math.floor(distance),
        speedKmh: Math.round(speedKmh),
        multiplier,
        health,
        biomeIndex,
        polarity: Polarity.ATTRACT,
        coins,
        repelled,
        chains,
      });
    }

    return {
      samples: [...this.samples],
      attractSeconds: this.attractSeconds,
      repelSeconds: this.repelSeconds,
      peakSpeedKmh: Math.round(this.peakSpeedKmh),
      peakMultiplier: this.peakMultiplier,
      biomeTransitions: [...this.biomeTransitions],
    };
  }
}
