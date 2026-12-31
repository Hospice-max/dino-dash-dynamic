import type { BiomeId } from "@/lib/i18n";

export const POINTS_PER_BIOME = 150;

export type Biome = {
  id: BiomeId;
  accent: string;
  hudText: string;
  skyTop: string;
  skyBottom: string;
  ground: string;
  groundLine: string;
  dino: string;
  dinoAccent: string;
  obstacle: string;
  bird: string;
  bgFar: string;
  bgNear: string;
  isDark: boolean;
  obstacleType:
    | "cactus"
    | "tree"
    | "pine"
    | "duneCactus"
    | "silhouette"
    | "crater"
    | "coral"
    | "lava"
    | "crystal"
    | "mushroom";
  ambient:
    | "sun"
    | "clouds"
    | "snow"
    | "sunset"
    | "stars"
    | "space"
    | "bubbles"
    | "ember"
    | "aurora"
    | "spores";
  gravityScale: number;
};

export const BIOMES: Biome[] = [
  {
    id: "desert",
    accent: "#e29d3f",
    hudText: "#5a3d1a",
    skyTop: "#f3cb80",
    skyBottom: "#fdefd0",
    ground: "#e4c27d",
    groundLine: "#9f7b3e",
    dino: "#3d5434",
    dinoAccent: "#6b8a57",
    obstacle: "#2f6b36",
    bird: "#4e3c2c",
    bgFar: "#dfb16a",
    bgNear: "#c88d4b",
    isDark: false,
    obstacleType: "cactus",
    ambient: "sun",
    gravityScale: 1,
  },
  {
    id: "forest",
    accent: "#4ea854",
    hudText: "#1f3a18",
    skyTop: "#a8dbb2",
    skyBottom: "#e8f6e4",
    ground: "#537234",
    groundLine: "#31491b",
    dino: "#28361c",
    dinoAccent: "#6fa354",
    obstacle: "#1e4b17",
    bird: "#1a2410",
    bgFar: "#6c9159",
    bgNear: "#456834",
    isDark: false,
    obstacleType: "tree",
    ambient: "clouds",
    gravityScale: 1,
  },
  {
    id: "snow",
    accent: "#60a5fa",
    hudText: "#23364a",
    skyTop: "#bfd2e6",
    skyBottom: "#f2f7fc",
    ground: "#e7eef5",
    groundLine: "#8ea2b8",
    dino: "#2d3b4d",
    dinoAccent: "#6a8db3",
    obstacle: "#1c3d2d",
    bird: "#222f3d",
    bgFar: "#9eb2c7",
    bgNear: "#7289a1",
    isDark: false,
    obstacleType: "pine",
    ambient: "snow",
    gravityScale: 1,
  },
  {
    id: "sunset",
    accent: "#fb7185",
    hudText: "#3a1521",
    skyTop: "#f96f5d",
    skyBottom: "#ffd392",
    ground: "#6e3238",
    groundLine: "#32161c",
    dino: "#1d1022",
    dinoAccent: "#d95b6a",
    obstacle: "#240e1c",
    bird: "#240e1c",
    bgFar: "#a63d50",
    bgNear: "#5c1f34",
    isDark: false,
    obstacleType: "duneCactus",
    ambient: "sunset",
    gravityScale: 1,
  },
  {
    id: "night",
    accent: "#818cf8",
    hudText: "#e2e8f8",
    skyTop: "#09122b",
    skyBottom: "#1d2e5c",
    ground: "#0c162e",
    groundLine: "#3a4f80",
    dino: "#dbe4f5",
    dinoAccent: "#8da2e8",
    obstacle: "#1a2848",
    bird: "#b5c6e8",
    bgFar: "#1a284e",
    bgNear: "#101b38",
    isDark: true,
    obstacleType: "silhouette",
    ambient: "stars",
    gravityScale: 1,
  },
  {
    id: "moon",
    accent: "#94a3b8",
    hudText: "#e2e4ec",
    skyTop: "#04050d",
    skyBottom: "#12172b",
    ground: "#2f313b",
    groundLine: "#626678",
    dino: "#eceef5",
    dinoAccent: "#99a7c2",
    obstacle: "#676b7c",
    bird: "#d0d4e4",
    bgFar: "#1c1f2b",
    bgNear: "#3d404f",
    isDark: true,
    obstacleType: "crater",
    ambient: "space",
    gravityScale: 0.72,
  },
  {
    id: "reef",
    accent: "#22d3ee",
    hudText: "#e6faff",
    skyTop: "#074263",
    skyBottom: "#2ba4c9",
    ground: "#d2b67d",
    groundLine: "#967844",
    dino: "#173242",
    dinoAccent: "#38bdf8",
    obstacle: "#df4878",
    bird: "#f7bf4f",
    bgFar: "#146685",
    bgNear: "#238fae",
    isDark: true,
    obstacleType: "coral",
    ambient: "bubbles",
    gravityScale: 0.86,
  },
  {
    id: "volcano",
    accent: "#f97316",
    hudText: "#ffd7be",
    skyTop: "#24080d",
    skyBottom: "#8a241a",
    ground: "#1e100c",
    groundLine: "#642614",
    dino: "#f0d4a4",
    dinoAccent: "#ff7a33",
    obstacle: "#ff5a1f",
    bird: "#f4b183",
    bgFar: "#3c1014",
    bgNear: "#611b19",
    isDark: true,
    obstacleType: "lava",
    ambient: "ember",
    gravityScale: 1.08,
  },
  {
    id: "crystal",
    accent: "#c084fc",
    hudText: "#f0e6ff",
    skyTop: "#14082e",
    skyBottom: "#3e1d72",
    ground: "#261645",
    groundLine: "#6b48a3",
    dino: "#e6dcff",
    dinoAccent: "#67e8f9",
    obstacle: "#7dd3fc",
    bird: "#f0abfc",
    bgFar: "#27134b",
    bgNear: "#4a2880",
    isDark: true,
    obstacleType: "crystal",
    ambient: "aurora",
    gravityScale: 1,
  },
  {
    id: "fungal",
    accent: "#4ade80",
    hudText: "#e6fbd0",
    skyTop: "#142416",
    skyBottom: "#2f5734",
    ground: "#23331f",
    groundLine: "#5b7546",
    dino: "#f2ecd0",
    dinoAccent: "#86efac",
    obstacle: "#ec4899",
    bird: "#a3e635",
    bgFar: "#203d24",
    bgNear: "#325e35",
    isDark: true,
    obstacleType: "mushroom",
    ambient: "spores",
    gravityScale: 0.9,
  },
];

export function biomeForScore(score: number) {
  const idx = Math.min(BIOMES.length - 1, Math.floor(score / POINTS_PER_BIOME));
  return { index: idx, biome: BIOMES[idx] };
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number) {
  const c = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function lerpColor(a: string, b: string, t: number) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return rgbToHex(lerp(ca.r, cb.r, t), lerp(ca.g, cb.g, t), lerp(ca.b, cb.b, t));
}

export function blendBiomes(a: Biome, b: Biome, t: number): Biome {
  return {
    ...b,
    accent: lerpColor(a.accent, b.accent, t),
    hudText: lerpColor(a.hudText, b.hudText, t),
    skyTop: lerpColor(a.skyTop, b.skyTop, t),
    skyBottom: lerpColor(a.skyBottom, b.skyBottom, t),
    ground: lerpColor(a.ground, b.ground, t),
    groundLine: lerpColor(a.groundLine, b.groundLine, t),
    dino: lerpColor(a.dino, b.dino, t),
    dinoAccent: lerpColor(a.dinoAccent, b.dinoAccent, t),
    obstacle: lerpColor(a.obstacle, b.obstacle, t),
    bird: lerpColor(a.bird, b.bird, t),
    bgFar: lerpColor(a.bgFar, b.bgFar, t),
    bgNear: lerpColor(a.bgNear, b.bgNear, t),
    gravityScale: lerp(a.gravityScale, b.gravityScale, t),
  };
}
