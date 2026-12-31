import { Biome, POINTS_PER_BIOME } from "./biomes";

export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 280;
export const GROUND_Y = 232;
export const DINO_X = 72;
export const DINO_W = 46;
export const DINO_H = 50;
export const DINO_DUCK_H = 28;
export const FIXED_STEP_MS = 1000 / 60;

export type Obstacle = {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "ground" | "bird";
  birdFrame?: number;
  variant: number;
};

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
};

export type GameState = {
  running: boolean;
  paused: boolean;
  over: boolean;
  score: number;
  best: number;
  beatBest: boolean;
  speed: number;
  dinoY: number;
  dinoVY: number;
  ducking: boolean;
  duckHeld: boolean;
  jumping: boolean;
  obstacles: Obstacle[];
  particles: Particle[];
  spawnTimer: number;
  bgOffset: number;
  bgOffset2: number;
  groundOffset: number;
  time: number;
  level: number;
  biomeBannerTimer: number;
  screenShake: number;
  lastMilestone: number;
  lastBiomeIdx: number;
};

export type UpdateEvents = {
  landed: boolean;
  milestone: boolean;
  biomeChanged: boolean;
  gameOver: boolean;
};

export function createState(best = 0): GameState {
  return {
    running: false,
    paused: false,
    over: false,
    score: 0,
    best,
    beatBest: false,
    speed: 6.2,
    dinoY: 0,
    dinoVY: 0,
    ducking: false,
    duckHeld: false,
    jumping: false,
    obstacles: [],
    particles: [],
    spawnTimer: 62,
    bgOffset: 0,
    bgOffset2: 0,
    groundOffset: 0,
    time: 0,
    level: 0,
    biomeBannerTimer: 0,
    screenShake: 0,
    lastMilestone: 0,
    lastBiomeIdx: 0,
  };
}

function spawnParticles(
  s: GameState,
  count: number,
  x: number,
  y: number,
  color: string,
  spreadX: number,
  minVy: number,
  maxVy: number,
  sizeBase = 3,
) {
  for (let i = 0; i < count; i++) {
    const life = 18 + Math.random() * 18;
    s.particles.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 4,
      vx: (Math.random() - 0.5) * spreadX - s.speed * 0.25,
      vy: minVy + Math.random() * (maxVy - minVy),
      size: sizeBase * (0.7 + Math.random() * 0.7),
      life,
      maxLife: life,
      color,
    });
  }
}

export function jump(s: GameState, groundColor = "#8a7040"): boolean {
  if (s.over || s.paused) return false;
  if (s.dinoY === 0 && !s.jumping) {
    s.dinoVY = -13.6;
    s.jumping = true;
    s.ducking = false;
    spawnParticles(s, 7, DINO_X + DINO_W * 0.45, GROUND_Y - 2, groundColor, 3.6, -2.8, -0.5, 3);
    return true;
  }
  return false;
}

export function duck(s: GameState, down: boolean) {
  if (s.over) return;
  s.duckHeld = down;
  s.ducking = down && s.dinoY === 0;
}

export function update(s: GameState, biome: Biome, biomeIdx: number): UpdateEvents {
  const events: UpdateEvents = {
    landed: false,
    milestone: false,
    biomeChanged: false,
    gameOver: false,
  };

  if (s.screenShake > 0) {
    s.screenShake = Math.max(0, s.screenShake - 0.9);
  }
  if (s.biomeBannerTimer > 0) {
    s.biomeBannerTimer = Math.max(0, s.biomeBannerTimer - 1);
  }

  // Update particles even briefly after game over for polish
  for (const p of s.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.16;
    p.life -= 1;
  }
  s.particles = s.particles.filter((p) => p.life > 0);

  if (!s.running || s.paused || s.over) return events;
  s.time += 1;

  // Physics
  const wasAirborne = s.dinoY < 0;
  const gravity = 0.72 * biome.gravityScale;
  s.dinoVY += gravity;
  // Fast-fall when duck is held mid-air
  if (s.duckHeld && s.dinoY < 0) s.dinoVY += 0.95;

  s.dinoY += s.dinoVY;
  if (s.dinoY >= 0) {
    s.dinoY = 0;
    s.dinoVY = 0;
    if (wasAirborne) {
      events.landed = true;
      spawnParticles(
        s,
        8,
        DINO_X + DINO_W * 0.45,
        GROUND_Y - 2,
        biome.groundLine,
        4.4,
        -2.6,
        -0.6,
        3.2,
      );
    }
    s.jumping = false;
    s.ducking = s.duckHeld;
  }

  // Subtle running dust
  if (s.dinoY === 0 && s.time % 8 === 0) {
    spawnParticles(s, 1, DINO_X + 12, GROUND_Y - 2, biome.groundLine, 1.4, -1.2, -0.2, 2.4);
  }

  // Smooth speed scaling
  s.speed = 6.2 + Math.min(8.5, s.score / 125);

  // Parallax scrolling
  s.bgOffset = (s.bgOffset + s.speed * 0.18) % 10000;
  s.bgOffset2 = (s.bgOffset2 + s.speed * 0.48) % 10000;
  s.groundOffset = (s.groundOffset + s.speed) % 48;

  // Obstacle spawning
  s.spawnTimer -= 1;
  if (s.spawnTimer <= 0) {
    const r = Math.random();
    const allowBirds = s.score >= 35;
    if (!allowBirds || r < 0.7) {
      const w = 22 + Math.random() * 20;
      const h = 34 + Math.random() * 24;
      s.obstacles.push({
        x: GAME_WIDTH + 24,
        y: GROUND_Y - h,
        w,
        h,
        kind: "ground",
        variant: Math.floor(Math.random() * 3),
      });
    } else {
      const heights = [GROUND_Y - 78, GROUND_Y - 46, GROUND_Y - 108];
      const y = heights[Math.floor(Math.random() * heights.length)];
      s.obstacles.push({
        x: GAME_WIDTH + 24,
        y,
        w: 40,
        h: 24,
        kind: "bird",
        birdFrame: 0,
        variant: Math.floor(Math.random() * 2),
      });
    }
    const base = 68 - Math.min(36, s.score / 32);
    s.spawnTimer = base + Math.random() * 54;
  }

  for (const o of s.obstacles) {
    o.x -= s.speed;
    if (o.kind === "bird") o.birdFrame = Math.floor(s.time / 6) % 2;
  }
  s.obstacles = s.obstacles.filter((o) => o.x + o.w > -20);

  // Forgiving hitbox collision
  const dy = GROUND_Y + s.dinoY;
  const dh = s.ducking ? DINO_DUCK_H : DINO_H;
  const dx = DINO_X;
  const dw = s.ducking ? DINO_W + 10 : DINO_W;
  const dyTop = dy - dh;

  for (const o of s.obstacles) {
    if (
      dx + dw - 9 > o.x + 5 &&
      dx + 9 < o.x + o.w - 5 &&
      dyTop + 8 < o.y + o.h - 5 &&
      dy - 5 > o.y + 5
    ) {
      s.over = true;
      s.running = false;
      s.screenShake = 9;
      events.gameOver = true;
      spawnParticles(s, 18, dx + dw * 0.5, dyTop + dh * 0.5, biome.accent, 6.5, -5.5, 1.5, 4);
      if (s.score > s.best) {
        s.best = s.score;
        s.beatBest = true;
      }
      break;
    }
  }

  if (!s.over) {
    s.score += 0.24 + s.speed * 0.022;
    s.level = Math.floor(s.score / POINTS_PER_BIOME);

    // Every 100 pts milestone chime
    const milestoneStep = Math.floor(s.score / 100);
    if (milestoneStep > s.lastMilestone && milestoneStep > 0) {
      s.lastMilestone = milestoneStep;
      events.milestone = true;
    }

    // Biome transition feedback
    if (biomeIdx !== s.lastBiomeIdx) {
      s.lastBiomeIdx = biomeIdx;
      s.biomeBannerTimer = 140;
      events.biomeChanged = true;
      spawnParticles(
        s,
        16,
        DINO_X + DINO_W * 0.5,
        GROUND_Y - DINO_H * 0.6,
        biome.accent,
        6,
        -5,
        -1,
        3.6,
      );
    }
  }

  return events;
}
