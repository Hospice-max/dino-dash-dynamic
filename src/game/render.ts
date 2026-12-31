import { Biome } from "./biomes";
import {
  DINO_DUCK_H,
  DINO_H,
  DINO_W,
  DINO_X,
  GAME_HEIGHT,
  GAME_WIDTH,
  GROUND_Y,
  GameState,
} from "./engine";

export interface RenderLabels {
  levelText: string;
  biomeName: string;
}

export function render(
  ctx: CanvasRenderingContext2D,
  s: GameState,
  b: Biome,
  labels: RenderLabels,
) {
  ctx.save();

  // Subtle screen shake on impact
  if (s.screenShake > 0) {
    const sx = (Math.random() - 0.5) * s.screenShake * 1.4;
    const sy = (Math.random() - 0.5) * s.screenShake;
    ctx.translate(sx, sy);
  }

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, b.skyTop);
  sky.addColorStop(1, b.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(-16, -16, GAME_WIDTH + 32, GAME_HEIGHT + 32);

  drawAmbient(ctx, s, b);
  drawBackground(ctx, s, b);
  drawGround(ctx, s, b);
  drawObstacles(ctx, s, b);
  drawDino(ctx, s, b);
  drawParticles(ctx, s);

  if (s.biomeBannerTimer > 0) {
    drawBiomeBanner(ctx, s.biomeBannerTimer, b, labels);
  }

  ctx.restore();
}

function drawAmbient(ctx: CanvasRenderingContext2D, s: GameState, b: Biome) {
  switch (b.ambient) {
    case "sun": {
      const sunX = GAME_WIDTH - 118;
      const sunY = 66;
      const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 72);
      glow.addColorStop(0, "rgba(255,244,196,0.95)");
      glow.addColorStop(0.4, "rgba(255,224,130,0.4)");
      glow.addColorStop(1, "rgba(255,224,130,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 72, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff5cc";
      ctx.beginPath();
      ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
      ctx.fill();
      drawCloud(
        ctx,
        wrapX(180 - s.bgOffset * 0.25, GAME_WIDTH + 180) - 90,
        58,
        "rgba(255,255,255,0.5)",
      );
      drawCloud(
        ctx,
        wrapX(600 - s.bgOffset * 0.18, GAME_WIDTH + 180) - 90,
        92,
        "rgba(255,255,255,0.4)",
      );
      break;
    }
    case "clouds": {
      drawCloud(
        ctx,
        wrapX(140 - s.bgOffset * 0.3, GAME_WIDTH + 220) - 110,
        54,
        "rgba(255,255,255,0.85)",
      );
      drawCloud(
        ctx,
        wrapX(490 - s.bgOffset * 0.22, GAME_WIDTH + 220) - 110,
        82,
        "rgba(255,255,255,0.75)",
      );
      drawCloud(
        ctx,
        wrapX(810 - s.bgOffset * 0.26, GAME_WIDTH + 220) - 110,
        44,
        "rgba(255,255,255,0.65)",
      );
      break;
    }
    case "snow": {
      drawCloud(
        ctx,
        wrapX(220 - s.bgOffset * 0.2, GAME_WIDTH + 200) - 100,
        48,
        "rgba(255,255,255,0.65)",
      );
      drawCloud(
        ctx,
        wrapX(680 - s.bgOffset * 0.18, GAME_WIDTH + 200) - 100,
        72,
        "rgba(255,255,255,0.55)",
      );
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      for (let i = 0; i < 46; i++) {
        const x = wrapX(i * 73 - s.time * (0.9 + (i % 3) * 0.4), GAME_WIDTH);
        const y = (i * 37 + s.time * (1.2 + (i % 3) * 0.4)) % GROUND_Y;
        const r = i % 4 === 0 ? 2.4 : 1.5;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "sunset": {
      const sunX = GAME_WIDTH / 2;
      const sunY = 148;
      const glow = ctx.createRadialGradient(sunX, sunY, 24, sunX, sunY, 128);
      glow.addColorStop(0, "rgba(255,235,175,0.9)");
      glow.addColorStop(0.55, "rgba(255,140,105,0.28)");
      glow.addColorStop(1, "rgba(255,140,105,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 128, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffeab5";
      ctx.beginPath();
      ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "stars": {
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 65; i++) {
        const x = (i * 137) % GAME_WIDTH;
        const y = (i * 53) % (GROUND_Y - 26);
        const tw = (Math.sin(s.time * 0.05 + i) + 1) * 0.5;
        ctx.globalAlpha = 0.35 + tw * 0.65;
        ctx.fillRect(x, y, i % 5 === 0 ? 2.5 : 1.5, i % 5 === 0 ? 2.5 : 1.5);
      }
      ctx.globalAlpha = 1;
      // Crescent moon
      const mx = GAME_WIDTH - 96;
      const my = 60;
      ctx.fillStyle = "#f4eedb";
      ctx.beginPath();
      ctx.arc(mx, my, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = b.skyTop;
      ctx.beginPath();
      ctx.arc(mx + 9, my - 5, 20, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "space": {
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 100; i++) {
        const x = wrapX(i * 91 - s.bgOffset * 0.08, GAME_WIDTH);
        const y = (i * 47) % (GROUND_Y - 14);
        ctx.globalAlpha = i % 3 === 0 ? 0.85 : 0.45;
        ctx.fillRect(x, y, i % 7 === 0 ? 2 : 1.2, i % 7 === 0 ? 2 : 1.2);
      }
      ctx.globalAlpha = 1;
      // Shooting star
      const ssX = wrapX(s.time * 3.8, GAME_WIDTH + 300) - 100;
      const grad = ctx.createLinearGradient(ssX, 42, ssX - 58, 66);
      grad.addColorStop(0, "rgba(255,255,255,0.95)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ssX, 42);
      ctx.lineTo(ssX - 58, 66);
      ctx.stroke();
      // Ringed planet
      const px = GAME_WIDTH - 108;
      const py = 74;
      ctx.strokeStyle = "rgba(180,206,240,0.45)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(px, py, 44, 10, -0.22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#6e92bd";
      ctx.beginPath();
      ctx.arc(px, py, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.beginPath();
      ctx.arc(px - 7, py - 7, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "bubbles": {
      // Sun rays underwater
      ctx.fillStyle = "rgba(255,255,255,0.07)";
      for (let i = 0; i < 6; i++) {
        const rx = wrapX(i * 180 - s.bgOffset * 0.2, GAME_WIDTH + 180) - 60;
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + 46, 0);
        ctx.lineTo(rx + 96, GROUND_Y);
        ctx.lineTo(rx + 36, GROUND_Y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 24; i++) {
        const x = wrapX(i * 71 - s.time * 0.4 + Math.sin(s.time * 0.05 + i) * 6, GAME_WIDTH);
        const y = GROUND_Y - ((i * 53 + s.time * 1.4) % GROUND_Y);
        const r = 2.5 + (i % 4);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case "ember": {
      const sunX = GAME_WIDTH - 104;
      const sunY = 66;
      const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 68);
      glow.addColorStop(0, "rgba(255,100,40,0.85)");
      glow.addColorStop(1, "rgba(255,60,20,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 68, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ff4e1a";
      ctx.beginPath();
      ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 34; i++) {
        const x = wrapX(i * 89 - s.time * 0.7, GAME_WIDTH);
        const y = GROUND_Y - ((i * 41 + s.time * 2.1) % GROUND_Y);
        ctx.fillStyle = i % 2 === 0 ? "#ffbe55" : "#ff6b35";
        ctx.globalAlpha = 0.45 + (i % 5) * 0.1;
        ctx.fillRect(x, y, 2.5, 2.5);
      }
      ctx.globalAlpha = 1;
      break;
    }
    case "aurora": {
      for (let i = 0; i < 3; i++) {
        const grad = ctx.createLinearGradient(0, 0, GAME_WIDTH, 0);
        const hue = (s.time * 0.35 + i * 70) % 360;
        grad.addColorStop(0, `hsla(${hue}, 82%, 64%, 0)`);
        grad.addColorStop(0.5, `hsla(${hue}, 82%, 64%, 0.24)`);
        grad.addColorStop(1, `hsla(${hue}, 82%, 64%, 0)`);
        ctx.fillStyle = grad;
        const wave = Math.sin(s.time * 0.02 + i * 2) * 8;
        ctx.fillRect(0, 26 + i * 26 + wave, GAME_WIDTH, 32);
      }
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 32; i++) {
        const x = (i * 97) % GAME_WIDTH;
        const y = (i * 41) % (GROUND_Y - 36);
        ctx.globalAlpha = (Math.sin(s.time * 0.08 + i) + 1) * 0.45;
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;
      break;
    }
    case "spores": {
      for (let i = 0; i < 38; i++) {
        const x = wrapX(i * 67 - s.time * 0.4 + Math.sin(s.time * 0.03 + i) * 5, GAME_WIDTH);
        const y = wrapX(i * 31 + s.time * 0.65, GROUND_Y);
        ctx.fillStyle = i % 2 === 0 ? "#d9f99d" : "#a7f3d0";
        ctx.globalAlpha = 0.35 + (Math.sin(s.time * 0.06 + i) + 1) * 0.25;
        ctx.beginPath();
        ctx.arc(x, y, 1.8 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      break;
    }
  }
}

function wrapX(value: number, span: number) {
  return ((value % span) + span) % span;
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 14, 0, Math.PI * 2);
  ctx.arc(x + 17, y - 5, 18, 0, Math.PI * 2);
  ctx.arc(x + 36, y, 13, 0, Math.PI * 2);
  ctx.fillRect(x - 1, y, 38, 14);
  ctx.fill();
}

function drawBackground(ctx: CanvasRenderingContext2D, s: GameState, b: Biome) {
  // Far mountains
  ctx.fillStyle = b.bgFar;
  for (let i = -1; i < 6; i++) {
    const x = i * 230 - (s.bgOffset % 230);
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x + 92, GROUND_Y - 88);
    ctx.lineTo(x + 135, GROUND_Y - 72);
    ctx.lineTo(x + 230, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // Subtle snow caps in snow biome
    if (b.ambient === "snow") {
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath();
      ctx.moveTo(x + 92, GROUND_Y - 88);
      ctx.lineTo(x + 70, GROUND_Y - 62);
      ctx.lineTo(x + 114, GROUND_Y - 62);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = b.bgFar;
    }
  }

  // Near rolling hills
  ctx.fillStyle = b.bgNear;
  for (let i = -1; i < 8; i++) {
    const x = i * 168 - (s.bgOffset2 % 168);
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.quadraticCurveTo(x + 84, GROUND_Y - 58, x + 168, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawGround(ctx: CanvasRenderingContext2D, s: GameState, b: Biome) {
  ctx.fillStyle = b.ground;
  ctx.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);

  // Horizon hairline
  ctx.fillStyle = b.groundLine;
  ctx.fillRect(0, GROUND_Y, GAME_WIDTH, 3);

  // Pebbles & texture dashes
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < GAME_WIDTH / 48 + 2; i++) {
    const x = i * 48 - s.groundOffset;
    ctx.fillRect(x, GROUND_Y + 11, 16, 3);
    ctx.fillRect(x + 26, GROUND_Y + 23, 8, 2.5);
    ctx.fillRect(x + 8, GROUND_Y + 34, 6, 2);
  }
  ctx.globalAlpha = 1;
}

function drawObstacles(ctx: CanvasRenderingContext2D, s: GameState, b: Biome) {
  for (const o of s.obstacles) {
    if (o.kind === "bird") {
      drawBird(ctx, o.x, o.y, o.w, o.h, o.birdFrame ?? 0, b);
    } else {
      drawGroundObstacle(ctx, o.x, o.y, o.w, o.h, o.variant, b);
    }
  }
}

function drawGroundObstacle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  variant: number,
  b: Biome,
) {
  ctx.fillStyle = b.obstacle;
  switch (b.obstacleType) {
    case "cactus":
    case "duneCactus":
    case "silhouette": {
      const trunkW = Math.max(8, Math.round(w * 0.36));
      const tx = x + (w - trunkW) / 2;
      ctx.beginPath();
      ctx.roundRect(tx, y, trunkW, h, [4, 4, 0, 0]);
      ctx.fill();
      if (variant !== 1) {
        ctx.beginPath();
        ctx.roundRect(x, y + h * 0.32, trunkW * 0.85, h * 0.28, 3);
        ctx.roundRect(x, y + h * 0.52, w * 0.5, trunkW * 0.65, 2);
        ctx.fill();
      }
      if (variant !== 2) {
        ctx.beginPath();
        ctx.roundRect(x + w - trunkW * 0.85, y + h * 0.22, trunkW * 0.85, h * 0.3, 3);
        ctx.roundRect(tx + trunkW * 0.2, y + h * 0.44, w * 0.46, trunkW * 0.65, 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fillRect(tx + 2, y + 4, 2, h - 8);
      break;
    }
    case "tree": {
      ctx.fillStyle = "#5c3b1e";
      ctx.fillRect(x + w / 2 - 4, y + h * 0.52, 8, h * 0.48);
      ctx.fillStyle = b.obstacle;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h * 0.36, w * 0.58, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.beginPath();
      ctx.arc(x + w / 2 - 4, y + h * 0.28, w * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "pine": {
      ctx.fillStyle = "#4d3219";
      ctx.fillRect(x + w / 2 - 3, y + h * 0.8, 6, h * 0.2);
      ctx.fillStyle = b.obstacle;
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x - 2, y + h * 0.55);
      ctx.lineTo(x + w + 2, y + h * 0.55);
      ctx.closePath();
      ctx.moveTo(x + w / 2, y + h * 0.26);
      ctx.lineTo(x - 4, y + h * 0.84);
      ctx.lineTo(x + w + 4, y + h * 0.84);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x + w / 2 - 6, y + 11);
      ctx.lineTo(x + w / 2 + 6, y + 11);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "crater": {
      ctx.fillStyle = b.obstacle;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x + w * 0.18, y + h * 0.32);
      ctx.lineTo(x + w * 0.52, y);
      ctx.lineTo(x + w * 0.86, y + h * 0.28);
      ctx.lineTo(x + w, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.18, y + h * 0.32);
      ctx.lineTo(x + w * 0.52, y);
      ctx.lineTo(x + w * 0.45, GROUND_Y);
      ctx.lineTo(x, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "coral": {
      ctx.strokeStyle = b.obstacle;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y + h);
      ctx.lineTo(x + w / 2, y + h * 0.12);
      ctx.moveTo(x + w / 2, y + h * 0.58);
      ctx.lineTo(x + w * 0.15, y + h * 0.2);
      ctx.moveTo(x + w / 2, y + h * 0.45);
      ctx.lineTo(x + w * 0.85, y + h * 0.15);
      ctx.stroke();
      break;
    }
    case "lava": {
      ctx.fillStyle = "#36140c";
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x + w * 0.22, y + h * 0.22);
      ctx.lineTo(x + w * 0.5, y);
      ctx.lineTo(x + w * 0.78, y + h * 0.18);
      ctx.lineTo(x + w, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = b.obstacle;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.25, y + h * 0.34);
      ctx.lineTo(x + w * 0.5, y + 3);
      ctx.lineTo(x + w * 0.72, y + h * 0.3);
      ctx.lineTo(x + w * 0.62, GROUND_Y);
      ctx.lineTo(x + w * 0.38, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "crystal": {
      ctx.fillStyle = b.obstacle;
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x + w, y + h * 0.42);
      ctx.lineTo(x + w * 0.72, y + h);
      ctx.lineTo(x + w * 0.28, y + h);
      ctx.lineTo(x, y + h * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x + w * 0.62, y + h * 0.5);
      ctx.lineTo(x + w * 0.42, y + h);
      ctx.lineTo(x + w * 0.28, y + h);
      ctx.lineTo(x, y + h * 0.42);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "mushroom": {
      ctx.fillStyle = "#f2ebd2";
      ctx.beginPath();
      ctx.roundRect(x + w / 2 - 4, y + h * 0.4, 8, h * 0.6, 2);
      ctx.fill();
      ctx.fillStyle = b.obstacle;
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h * 0.42, w * 0.64, h * 0.4, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.beginPath();
      ctx.arc(x + w * 0.36, y + h * 0.26, 2.5, 0, Math.PI * 2);
      ctx.arc(x + w * 0.66, y + h * 0.29, 3, 0, Math.PI * 2);
      ctx.arc(x + w * 0.52, y + h * 0.16, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
}

function drawBird(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  frame: number,
  b: Biome,
) {
  ctx.fillStyle = b.bird;
  // Body
  ctx.beginPath();
  ctx.roundRect(x + 8, y + 8, w - 16, 9, 4);
  ctx.fill();
  // Head & crest
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 10);
  ctx.lineTo(x + 12, y + 6);
  ctx.lineTo(x + 14, y + 13);
  ctx.closePath();
  ctx.fill();
  // Eye
  ctx.fillStyle = b.isDark ? "#0b1020" : "#ffffff";
  ctx.fillRect(x + 9, y + 8, 2, 2);
  // Wings
  ctx.fillStyle = b.bird;
  ctx.beginPath();
  if (frame === 0) {
    ctx.moveTo(x + 16, y + 10);
    ctx.lineTo(x + 24, y - 4);
    ctx.lineTo(x + w - 4, y + 10);
  } else {
    ctx.moveTo(x + 16, y + 14);
    ctx.lineTo(x + 24, y + h + 2);
    ctx.lineTo(x + w - 4, y + 14);
  }
  ctx.closePath();
  ctx.fill();
}

function drawDino(ctx: CanvasRenderingContext2D, s: GameState, b: Biome) {
  const x = DINO_X;
  const y = GROUND_Y + s.dinoY;

  // Ground shadow scaled with jump height
  const heightRatio = Math.max(0.25, 1 + s.dinoY / 150);
  ctx.fillStyle = b.isDark ? "rgba(0,0,0,0.45)" : "rgba(0,0,0,0.16)";
  ctx.beginPath();
  ctx.ellipse(
    x + DINO_W * 0.5,
    GROUND_Y + 3,
    DINO_W * 0.44 * heightRatio,
    3.5 * heightRatio,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  const legFrame = Math.floor(s.time / 5) % 2;

  if (s.ducking) {
    const h = DINO_DUCK_H;
    const w = DINO_W + 12;
    ctx.fillStyle = b.dino;
    // Tail + low torso
    ctx.beginPath();
    ctx.roundRect(x, y - h + 4, w - 12, h - 8, 5);
    ctx.fill();
    // Head
    ctx.beginPath();
    ctx.roundRect(x + w - 22, y - h - 2, 22, 16, 4);
    ctx.fill();
    // Accent ridge
    ctx.fillStyle = b.dinoAccent;
    ctx.fillRect(x + 10, y - h + 1, 18, 4);
    // Legs
    ctx.fillStyle = b.dino;
    if (legFrame === 0) {
      ctx.fillRect(x + 14, y - 6, 6, 6);
      ctx.fillRect(x + 28, y - 3, 8, 3);
    } else {
      ctx.fillRect(x + 14, y - 3, 8, 3);
      ctx.fillRect(x + 28, y - 6, 6, 6);
    }
    // Eye
    ctx.fillStyle = b.isDark ? "#0d1117" : "#ffffff";
    ctx.fillRect(x + w - 8, y - h + 2, 3.5, 3.5);
    return;
  }

  const h = DINO_H;
  const w = DINO_W;

  ctx.fillStyle = b.dino;
  // Tail
  ctx.beginPath();
  ctx.moveTo(x - 4, y - h + 20);
  ctx.lineTo(x + 10, y - h + 24);
  ctx.lineTo(x + 10, y - h + 34);
  ctx.closePath();
  ctx.fill();
  // Torso
  ctx.beginPath();
  ctx.roundRect(x + 8, y - h + 18, w - 14, h - 24, 5);
  ctx.fill();
  // Tiny arm
  ctx.fillRect(x + w - 10, y - h + 26, 7, 3);
  ctx.fillRect(x + w - 5, y - h + 26, 2.5, 6);
  // Head
  ctx.beginPath();
  ctx.roundRect(x + w - 20, y - h, 24, 21, 5);
  ctx.fill();
  // Accent crest on back
  ctx.fillStyle = b.dinoAccent;
  ctx.fillRect(x + 12, y - h + 16, 4, 4);
  ctx.fillRect(x + 18, y - h + 18, 4, 3);
  ctx.fillRect(x + w - 16, y - h - 2, 12, 3);

  // Legs
  ctx.fillStyle = b.dino;
  if (s.dinoY === 0 && !s.over) {
    if (legFrame === 0) {
      ctx.fillRect(x + 12, y - 8, 6, 8);
      ctx.fillRect(x + 24, y - 4, 8, 4);
    } else {
      ctx.fillRect(x + 12, y - 4, 8, 4);
      ctx.fillRect(x + 24, y - 8, 6, 8);
    }
  } else {
    ctx.fillRect(x + 12, y - 7, 6, 7);
    ctx.fillRect(x + 24, y - 7, 6, 7);
  }

  // Eye (surprised X on game over)
  ctx.fillStyle = b.isDark ? "#0d1117" : "#ffffff";
  if (s.over) {
    ctx.strokeStyle = b.isDark ? "#0d1117" : "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w - 8, y - h + 5);
    ctx.lineTo(x + w - 3, y - h + 10);
    ctx.moveTo(x + w - 3, y - h + 5);
    ctx.lineTo(x + w - 8, y - h + 10);
    ctx.stroke();
  } else {
    ctx.fillRect(x + w - 7, y - h + 5, 3.5, 3.5);
  }
}

function drawParticles(ctx: CanvasRenderingContext2D, s: GameState) {
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

function drawBiomeBanner(
  ctx: CanvasRenderingContext2D,
  timer: number,
  b: Biome,
  labels: RenderLabels,
) {
  const progress = timer / 140;
  const alpha = progress > 0.85 ? (1 - progress) / 0.15 : Math.min(1, progress / 0.25);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = "600 13px 'JetBrains Mono', ui-monospace, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = b.hudText;
  ctx.fillText(`${labels.levelText} · ${labels.biomeName}`, GAME_WIDTH / 2, 34);
  ctx.restore();
}
