import { LANE_X } from './player';
import { BossType, CollectibleType, EnemyType, ObstacleType } from './types';

export interface BossAttackSpawn {
  kind: 'enemy' | 'obstacle' | 'collectible';
  lane: 0 | 1 | 2;
  zOffset: number;
  enemyType?: EnemyType;
  obstacleType?: ObstacleType;
  collectibleType?: CollectibleType;
  isProjectile?: boolean;
  velZBoost?: number;
  velX?: number;
}

export interface BossWavePlan {
  label: string;
  tone: 'attract' | 'repel' | 'gold' | 'danger';
  spawns: BossAttackSpawn[];
  cooldown: number;
}

export function generateBossWave(
  bossType: BossType,
  stage: number,
  waveIndex: number,
  forwardSpeed: number
): BossWavePlan {
  const baseProjVel = forwardSpeed * 0.62 + 11;
  const phase = waveIndex % 5;

  if (bossType === BossType.MAGNO_TITAN) {
    if (phase === 0) {
      const centerOrEdge = waveIndex % 2 === 0 ? 1 : 0;
      const other = centerOrEdge === 1 ? 0 : 2;
      return {
        label: 'TITAN CROSSFIRE VOLLEY',
        tone: 'danger',
        cooldown: Math.max(0.95, 1.85 - stage * 0.28),
        spawns: [
          {
            kind: 'enemy',
            lane: centerOrEdge as 0 | 1 | 2,
            zOffset: 3.5,
            enemyType: EnemyType.ROLLING_BALL,
            isProjectile: true,
            velZBoost: baseProjVel,
          },
          {
            kind: 'enemy',
            lane: other as 0 | 1 | 2,
            zOffset: 5.5,
            enemyType: EnemyType.ROLLING_BALL,
            isProjectile: true,
            velZBoost: baseProjVel * 0.92,
          },
        ],
      };
    }
    if (phase === 1) {
      return {
        label: 'BARREL SALVO',
        tone: 'repel',
        cooldown: Math.max(1.0, 1.9 - stage * 0.25),
        spawns: [
          {
            kind: 'obstacle',
            lane: 0,
            zOffset: 3.2,
            obstacleType: ObstacleType.METAL_BARREL,
          },
          {
            kind: 'obstacle',
            lane: 2,
            zOffset: 3.2,
            obstacleType: ObstacleType.METAL_BARREL,
          },
          {
            kind: 'collectible',
            lane: 1,
            zOffset: 4.5,
            collectibleType: CollectibleType.ENERGY_ORB,
          },
        ],
      };
    }
    if (phase === 2) {
      return {
        label: 'MINE FIELD DEPLOYMENT',
        tone: 'danger',
        cooldown: Math.max(1.05, 2.0 - stage * 0.25),
        spawns: [
          {
            kind: 'obstacle',
            lane: 0,
            zOffset: 3.5,
            obstacleType: ObstacleType.MAGNETIC_MINE,
          },
          {
            kind: 'enemy',
            lane: 1,
            zOffset: 4.0,
            enemyType: EnemyType.ROLLING_BALL,
            isProjectile: true,
            velZBoost: baseProjVel,
          },
          {
            kind: 'obstacle',
            lane: 2,
            zOffset: 3.5,
            obstacleType: ObstacleType.MAGNETIC_MINE,
          },
        ],
      };
    }
    if (phase === 3) {
      return {
        label: 'TRIPLE ARTILLERY SWEEP',
        tone: 'danger',
        cooldown: Math.max(1.1, 2.1 - stage * 0.3),
        spawns: [
          {
            kind: 'enemy',
            lane: 0,
            zOffset: 2.5,
            enemyType: EnemyType.ROLLING_BALL,
            isProjectile: true,
            velZBoost: baseProjVel * 1.05,
          },
          {
            kind: 'enemy',
            lane: 1,
            zOffset: 5.5,
            enemyType: EnemyType.ROLLING_BALL,
            isProjectile: true,
            velZBoost: baseProjVel * 0.95,
          },
          {
            kind: 'enemy',
            lane: 2,
            zOffset: 8.5,
            enemyType: EnemyType.ROLLING_BALL,
            isProjectile: true,
            velZBoost: baseProjVel * 0.88,
          },
        ],
      };
    }
    return {
      label: 'TITAN SUPPLY OVERFLOW',
      tone: 'gold',
      cooldown: 1.45,
      spawns: [
        {
          kind: 'enemy',
          lane: 1,
          zOffset: 3.5,
          enemyType: EnemyType.ROLLING_BALL,
          isProjectile: true,
          velZBoost: baseProjVel,
        },
        {
          kind: 'collectible',
          lane: 0,
          zOffset: 4.0,
          collectibleType: CollectibleType.GOLDEN_COIN,
        },
        {
          kind: 'collectible',
          lane: 2,
          zOffset: 4.0,
          collectibleType: CollectibleType.GOLDEN_COIN,
        },
      ],
    };
  }

  if (bossType === BossType.POLARITY_DEVOURER) {
    if (phase === 0) {
      return {
        label: 'VORTEX SWARM ESCORT',
        tone: 'danger',
        cooldown: Math.max(0.95, 1.8 - stage * 0.25),
        spawns: [
          {
            kind: 'enemy',
            lane: 0,
            zOffset: 3.5,
            enemyType: EnemyType.MINI_BOT,
          },
          {
            kind: 'enemy',
            lane: 1,
            zOffset: 3.5,
            enemyType: EnemyType.ROLLING_BALL,
            isProjectile: true,
            velZBoost: baseProjVel,
          },
          {
            kind: 'enemy',
            lane: 2,
            zOffset: 3.5,
            enemyType: EnemyType.MINI_BOT,
          },
        ],
      };
    }
    if (phase === 1) {
      return {
        label: 'HUNTER LOCK-ON SURGE',
        tone: 'danger',
        cooldown: Math.max(1.0, 1.9 - stage * 0.25),
        spawns: [
          {
            kind: 'enemy',
            lane: (waveIndex % 3) as 0 | 1 | 2,
            zOffset: 3.5,
            enemyType: EnemyType.MAGNETIC_HUNTER,
          },
          {
            kind: 'enemy',
            lane: ((waveIndex + 1) % 3) as 0 | 1 | 2,
            zOffset: 4.2,
            enemyType: EnemyType.ROLLING_BALL,
            isProjectile: true,
            velZBoost: baseProjVel,
          },
        ],
      };
    }
    if (phase === 2) {
      return {
        label: 'DRONE INTERCEPTOR WING',
        tone: 'repel',
        cooldown: Math.max(1.0, 1.85 - stage * 0.25),
        spawns: [
          {
            kind: 'enemy',
            lane: 0,
            zOffset: 3.8,
            enemyType: EnemyType.FLYING_DRONE,
          },
          {
            kind: 'enemy',
            lane: 2,
            zOffset: 3.8,
            enemyType: EnemyType.FLYING_DRONE,
          },
          {
            kind: 'collectible',
            lane: 1,
            zOffset: 4.5,
            collectibleType: CollectibleType.METAL_CRYSTAL,
          },
        ],
      };
    }
    if (phase === 3) {
      return {
        label: 'GRAVITY WELL BARRAGE',
        tone: 'danger',
        cooldown: Math.max(0.9, 1.75 - stage * 0.28),
        spawns: [
          {
            kind: 'enemy',
            lane: 1,
            zOffset: 3.0,
            enemyType: EnemyType.ROLLING_BALL,
            isProjectile: true,
            velZBoost: baseProjVel * 1.1,
            velX: -2.2,
          },
          {
            kind: 'enemy',
            lane: 1,
            zOffset: 4.5,
            enemyType: EnemyType.ROLLING_BALL,
            isProjectile: true,
            velZBoost: baseProjVel * 1.1,
            velX: 2.2,
          },
        ],
      };
    }
    return {
      label: 'FLUX CORE HARVEST',
      tone: 'attract',
      cooldown: 1.5,
      spawns: [
        {
          kind: 'enemy',
          lane: 0,
          zOffset: 3.5,
          enemyType: EnemyType.SWARM_BOT,
        },
        {
          kind: 'enemy',
          lane: 2,
          zOffset: 3.5,
          enemyType: EnemyType.SWARM_BOT,
        },
        {
          kind: 'collectible',
          lane: 1,
          zOffset: 4.0,
          collectibleType: CollectibleType.ENERGY_ORB,
        },
      ],
    };
  }

  // IRON_COLOSSUS
  if (phase === 0) {
    return {
      label: 'COLOSSUS TWIN CANNON',
      tone: 'danger',
      cooldown: Math.max(0.9, 1.85 - stage * 0.3),
      spawns: [
        {
          kind: 'enemy',
          lane: 0,
          zOffset: 3.5,
          enemyType: EnemyType.ROLLING_BALL,
          isProjectile: true,
          velZBoost: baseProjVel * 1.05,
        },
        {
          kind: 'enemy',
          lane: 2,
          zOffset: 3.5,
          enemyType: EnemyType.ROLLING_BALL,
          isProjectile: true,
          velZBoost: baseProjVel * 1.05,
        },
      ],
    };
  }
  if (phase === 1) {
    return {
      label: 'FORTRESS WALL ADVANCE',
      tone: 'danger',
      cooldown: Math.max(1.05, 2.0 - stage * 0.25),
      spawns: [
        {
          kind: 'obstacle',
          lane: (waveIndex % 2 === 0 ? 0 : 2) as 0 | 1 | 2,
          zOffset: 3.5,
          obstacleType: ObstacleType.METAL_BARREL,
        },
        {
          kind: 'obstacle',
          lane: 1,
          zOffset: 4.0,
          obstacleType: ObstacleType.METAL_SPIKES,
        },
        {
          kind: 'enemy',
          lane: (waveIndex % 2 === 0 ? 2 : 0) as 0 | 1 | 2,
          zOffset: 4.2,
          enemyType: EnemyType.ROLLING_BALL,
          isProjectile: true,
          velZBoost: baseProjVel,
        },
      ],
    };
  }
  if (phase === 2) {
    return {
      label: 'ARMOR PLATED VANGUARD',
      tone: 'danger',
      cooldown: Math.max(1.1, 2.1 - stage * 0.28),
      spawns: [
        {
          kind: 'enemy',
          lane: 1,
          zOffset: 3.5,
          enemyType: stage >= 2 ? EnemyType.ELITE_MECH : EnemyType.HEAVY_ROBOT,
        },
        {
          kind: 'obstacle',
          lane: 0,
          zOffset: 4.5,
          obstacleType: ObstacleType.METAL_BARREL,
        },
        {
          kind: 'obstacle',
          lane: 2,
          zOffset: 4.5,
          obstacleType: ObstacleType.METAL_BARREL,
        },
      ],
    };
  }
  if (phase === 3) {
    return {
      label: 'SIEGE ORDNANCE RAIN',
      tone: 'repel',
      cooldown: Math.max(0.95, 1.85 - stage * 0.28),
      spawns: [
        {
          kind: 'enemy',
          lane: 0,
          zOffset: 2.5,
          enemyType: EnemyType.ROLLING_BALL,
          isProjectile: true,
          velZBoost: baseProjVel,
        },
        {
          kind: 'enemy',
          lane: 1,
          zOffset: 4.8,
          enemyType: EnemyType.ROLLING_BALL,
          isProjectile: true,
          velZBoost: baseProjVel * 1.12,
        },
        {
          kind: 'collectible',
          lane: 2,
          zOffset: 4.8,
          collectibleType: CollectibleType.GOLDEN_COIN,
        },
      ],
    };
  }
  if (stage >= 2 && waveIndex % 7 === 6) {
    return {
      label: 'OVERDRIVE TRIPLE ORDNANCE',
      tone: 'danger',
      cooldown: 1.25,
      spawns: [
        {
          kind: 'enemy',
          lane: 0,
          zOffset: 3.0,
          enemyType: EnemyType.ROLLING_BALL,
          isProjectile: true,
          velZBoost: baseProjVel * 1.15,
        },
        {
          kind: 'enemy',
          lane: 1,
          zOffset: 4.5,
          enemyType: EnemyType.MAGNETIC_HUNTER,
        },
        {
          kind: 'enemy',
          lane: 2,
          zOffset: 3.0,
          enemyType: EnemyType.ROLLING_BALL,
          isProjectile: true,
          velZBoost: baseProjVel * 1.15,
        },
      ],
    };
  }

  return {
    label: 'COLOSSUS COOLING CYCLE',
    tone: 'gold',
    cooldown: 1.5,
    spawns: [
      {
        kind: 'obstacle',
        lane: 1,
        zOffset: 3.5,
        obstacleType: ObstacleType.METAL_BARREL,
      },
      {
        kind: 'collectible',
        lane: 0,
        zOffset: 4.0,
        collectibleType: CollectibleType.ENERGY_ORB,
      },
      {
        kind: 'collectible',
        lane: 2,
        zOffset: 4.0,
        collectibleType: CollectibleType.KEY,
      },
    ],
  };
}

export function getBossLaneX(lane: 0 | 1 | 2): number {
  return LANE_X[lane];
}
