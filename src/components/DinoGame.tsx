import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { BIOMES, POINTS_PER_BIOME, biomeForScore, blendBiomes, type Biome } from "@/game/biomes";
import {
  FIXED_STEP_MS,
  GAME_HEIGHT,
  GAME_WIDTH,
  createState,
  duck,
  jump,
  update,
} from "@/game/engine";
import { render } from "@/game/render";
import {
  playBiomeShiftSound,
  playGameOverSound,
  playJumpSound,
  playMilestoneSound,
  unlockAudio,
} from "@/game/sound";
import type { DeviceState } from "@/hooks/useDeviceOrientation";
import type { Translations } from "@/lib/i18n";

const BEST_KEY = "dino-best-score";

export type GameMode = "TITLE" | "PLAYING" | "PAUSED" | "GAME_OVER";

export interface HudSnapshot {
  mode: GameMode;
  score: number;
  best: number;
  level: number;
  biomeIndex: number;
  beatBest: boolean;
}

interface DinoGameProps {
  t: Translations;
  device: DeviceState;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  onSnapshot: (snapshot: HudSnapshot) => void;
  wrapRef: React.RefObject<HTMLDivElement | null>;
}

export default function DinoGame({
  t,
  device,
  fullscreen,
  onToggleFullscreen,
  onSnapshot,
  wrapRef,
}: DinoGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(createState(0));
  const currentBiomeRef = useRef<Biome>(BIOMES[0]);
  const tRef = useRef(t);
  const onSnapshotRef = useRef(onSnapshot);
  const requiresRotationRef = useRef(device.requiresRotation);

  tRef.current = t;
  onSnapshotRef.current = onSnapshot;
  requiresRotationRef.current = device.requiresRotation;

  const [hud, setHud] = useState<HudSnapshot>({
    mode: "TITLE",
    score: 0,
    best: 0,
    level: 1,
    biomeIndex: 0,
    beatBest: false,
  });

  const [duckPressed, setDuckPressed] = useState(false);
  const [jumpPressed, setJumpPressed] = useState(false);

  const emitSnapshot = useCallback((force = false) => {
    const s = stateRef.current;
    const mode: GameMode = s.over
      ? "GAME_OVER"
      : s.paused
        ? "PAUSED"
        : s.running
          ? "PLAYING"
          : "TITLE";
    const { index } = biomeForScore(s.score);
    const next: HudSnapshot = {
      mode,
      score: Math.floor(s.score),
      best: Math.floor(s.best),
      level: s.level + 1,
      biomeIndex: index,
      beatBest: s.beatBest,
    };
    setHud((prev) => {
      if (
        !force &&
        prev.mode === next.mode &&
        prev.score === next.score &&
        prev.best === next.best &&
        prev.biomeIndex === next.biomeIndex &&
        prev.beatBest === next.beatBest
      ) {
        return prev;
      }
      return next;
    });
    onSnapshotRef.current(next);
  }, []);

  const handleStartOrJump = useCallback(() => {
    unlockAudio();
    if (requiresRotationRef.current) return;

    const s = stateRef.current;
    if (s.over) {
      const best = s.best;
      stateRef.current = createState(best);
      stateRef.current.running = true;
      stateRef.current.biomeBannerTimer = 110;
      const didJump = jump(stateRef.current, currentBiomeRef.current.groundLine);
      if (didJump) playJumpSound();
      emitSnapshot(true);
      return;
    }
    if (s.paused) {
      s.paused = false;
      emitSnapshot(true);
      return;
    }
    if (!s.running) {
      s.running = true;
      s.biomeBannerTimer = 110;
      emitSnapshot(true);
    }
    if (jump(s, currentBiomeRef.current.groundLine)) {
      playJumpSound();
    }
  }, [emitSnapshot]);

  const handleRestart = useCallback(() => {
    unlockAudio();
    const best = stateRef.current.best;
    stateRef.current = createState(best);
    stateRef.current.running = true;
    stateRef.current.biomeBannerTimer = 110;
    setDuckPressed(false);
    setJumpPressed(false);
    emitSnapshot(true);
  }, [emitSnapshot]);

  const handleTogglePause = useCallback(() => {
    const s = stateRef.current;
    if (!s.running || s.over) return;
    s.paused = !s.paused;
    if (s.paused) {
      duck(s, false);
      setDuckPressed(false);
    }
    emitSnapshot(true);
  }, [emitSnapshot]);

  const handleDuck = useCallback((down: boolean) => {
    if (requiresRotationRef.current) return;
    setDuckPressed(down);
    duck(stateRef.current, down);
  }, []);

  // Automatically pause if device rotates to portrait during active run
  useEffect(() => {
    const s = stateRef.current;
    if (device.requiresRotation && s.running && !s.over && !s.paused) {
      s.paused = true;
      duck(s, false);
      setDuckPressed(false);
      emitSnapshot(true);
    }
  }, [device.requiresRotation, emitSnapshot]);

  // Load persisted high score & run fixed-timestep DPR game loop
  useEffect(() => {
    let savedBest = 0;
    try {
      savedBest = Number(window.localStorage.getItem(BEST_KEY) || 0) || 0;
    } catch {
      savedBest = 0;
    }
    stateRef.current.best = savedBest;
    emitSnapshot(true);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeBackingStore = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(GAME_WIDTH * dpr);
      canvas.height = Math.round(GAME_HEIGHT * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeBackingStore();

    let raf = 0;
    let lastTime = performance.now();
    let accumulator = 0;
    let transitionT = 1;
    let lastIdx = 0;
    let prevBiome = BIOMES[0];
    let lastHudEmit = 0;

    const loop = (now: number) => {
      const rawDt = now - lastTime;
      lastTime = now;
      // Clamp dt to prevent spiral of death after tab switch
      const dt = Math.min(rawDt, 50);
      accumulator += dt;

      const s = stateRef.current;

      while (accumulator >= FIXED_STEP_MS) {
        accumulator -= FIXED_STEP_MS;
        const { index, biome } = biomeForScore(s.score);
        if (index !== lastIdx) {
          prevBiome = currentBiomeRef.current;
          transitionT = 0;
          lastIdx = index;
        }
        transitionT = Math.min(1, transitionT + 1 / 110);
        const blended = blendBiomes(prevBiome, biome, transitionT);
        currentBiomeRef.current = blended;

        const events = update(s, blended, index);
        if (events.milestone) playMilestoneSound();
        if (events.biomeChanged) playBiomeShiftSound();
        if (events.gameOver) {
          playGameOverSound();
          try {
            window.localStorage.setItem(BEST_KEY, String(Math.floor(s.best)));
          } catch {
            // Ignore storage errors
          }
          emitSnapshot(true);
        }
      }

      const { index, biome } = biomeForScore(s.score);
      const currentT = tRef.current;
      render(ctx, s, currentBiomeRef.current, {
        levelText: `${currentT.level} ${index + 1}`,
        biomeName: currentT.biomes[biome.id],
      });

      if (now - lastHudEmit > 85) {
        lastHudEmit = now;
        emitSnapshot(false);
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    const onVisibility = () => {
      if (document.hidden) {
        const s = stateRef.current;
        if (s.running && !s.over && !s.paused) {
          s.paused = true;
          duck(s, false);
          setDuckPressed(false);
          emitSnapshot(true);
        }
      } else {
        lastTime = performance.now();
        accumulator = 0;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        if (e.repeat) return;
        handleStartOrJump();
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        e.preventDefault();
        handleDuck(true);
      } else if (e.code === "KeyP" || e.code === "Escape") {
        if (e.code === "Escape" && document.fullscreenElement) return;
        if (stateRef.current.running && !stateRef.current.over) {
          e.preventDefault();
          handleTogglePause();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowDown" || e.code === "KeyS") {
        handleDuck(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("resize", resizeBackingStore);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", resizeBackingStore);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [emitSnapshot, handleDuck, handleStartOrJump, handleTogglePause]);

  // Direct canvas touch support (tap to jump, swipe down to duck)
  const touchStartYRef = useRef(0);
  const touchStartTRef = useRef(0);
  const touchDuckTimeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (touchDuckTimeoutRef.current) window.clearTimeout(touchDuckTimeoutRef.current);
    };
  }, []);

  const onCanvasTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (hud.mode !== "PLAYING") return;
    touchStartYRef.current = e.touches[0].clientY;
    touchStartTRef.current = Date.now();
  };

  const onCanvasTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (hud.mode !== "PLAYING") return;
    e.preventDefault();
    const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
    const dy = endY - touchStartYRef.current;
    const dt = Date.now() - touchStartTRef.current;

    if (dy > 38 && dt < 450) {
      handleDuck(true);
      if (touchDuckTimeoutRef.current) window.clearTimeout(touchDuckTimeoutRef.current);
      touchDuckTimeoutRef.current = window.setTimeout(() => handleDuck(false), 460);
    } else {
      handleStartOrJump();
    }
  };

  const activeBiome = BIOMES[hud.biomeIndex];
  const isFinalBiome = hud.biomeIndex >= BIOMES.length - 1;
  const biomeProgressPct = isFinalBiome
    ? 100
    : Math.max(
        0,
        Math.min(100, ((hud.score - hud.biomeIndex * POINTS_PER_BIOME) / POINTS_PER_BIOME) * 100),
      );
  const showTouchPads = device.isTouch && !device.requiresRotation && hud.mode === "PLAYING";

  return (
    <div
      ref={wrapRef}
      className={
        fullscreen
          ? "fixed inset-0 z-40 flex h-[100dvh] w-screen flex-col items-center justify-center bg-[#090d14] safe-area-pad no-select-touch"
          : "relative w-full max-w-5xl"
      }
    >
      <div
        className={`relative overflow-hidden border border-border bg-card shadow-2xl shadow-black/45 no-select-touch ${
          fullscreen
            ? "flex h-full w-full items-center justify-center rounded-none border-0"
            : "w-full rounded-2xl"
        }`}
        style={{
          aspectRatio: fullscreen ? undefined : `${GAME_WIDTH} / ${GAME_HEIGHT}`,
          maxHeight: fullscreen
            ? "100dvh"
            : device.isCompactLandscape
              ? "calc(100dvh - 76px)"
              : undefined,
        }}
      >
        <canvas
          ref={canvasRef}
          onTouchStart={onCanvasTouchStart}
          onTouchEnd={onCanvasTouchEnd}
          onClick={() => {
            if (hud.mode === "PLAYING" && !device.isTouch) handleStartOrJump();
          }}
          className={
            fullscreen ? "block max-h-full max-w-full w-full h-auto" : "block h-full w-full"
          }
          style={{
            aspectRatio: `${GAME_WIDTH} / ${GAME_HEIGHT}`,
          }}
        />

        {/* In-canvas top HUD (score, best, biome, quick controls) */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 px-3 py-2.5 sm:px-5 sm:py-3.5"
          style={{ color: activeBiome.hudText }}
        >
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-tight sm:text-sm">
              <span className="truncate">{t.biomes[activeBiome.id]}</span>
              <span aria-hidden="true" className="opacity-50">
                ·
              </span>
              <span className="font-mono text-[11px] opacity-80 whitespace-nowrap tabular-nums">
                {t.level} {hud.biomeIndex + 1}
              </span>
            </div>
            <div className="h-1 w-24 overflow-hidden rounded-full bg-current/20 sm:w-32">
              <div
                className="h-full rounded-full transition-transform duration-150 origin-left"
                style={{
                  backgroundColor: "currentColor",
                  transform: `scaleX(${biomeProgressPct / 100})`,
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="flex items-baseline gap-3 font-mono text-xs tabular-nums sm:text-sm">
              <span className="opacity-70">HI {String(hud.best).padStart(5, "0")}</span>
              <span className="font-bold">{String(hud.score).padStart(5, "0")}</span>
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5">
              {hud.mode === "PLAYING" && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTogglePause();
                  }}
                  aria-label={t.pause}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black/25 text-white backdrop-blur-sm transition-colors duration-150 hover:bg-black/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-9 sm:w-9"
                >
                  <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                </button>
              )}

              {fullscreen && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFullscreen();
                  }}
                  aria-label={t.fullscreenExit}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-black/35 px-2.5 text-xs font-medium text-white backdrop-blur-sm transition-colors duration-150 hover:bg-black/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-9"
                >
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{t.fullscreenExit}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Start overlay */}
        {hud.mode === "TITLE" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/42 px-6 text-center backdrop-blur-[2px]">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {t.startTitle}
              </h2>
              <p className="text-xs text-white/85 sm:text-sm">
                {device.isTouch ? t.startSubtitleTouch : t.startSubtitleDesktop}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleStartOrJump}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-7 py-2.5 text-sm font-semibold text-[#0b0f17] shadow-lg transition-transform duration-150 hover:brightness-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
                style={{ backgroundColor: activeBiome.accent }}
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{t.play}</span>
              </button>
              {device.isMobile && !fullscreen && (
                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  aria-label={t.fullscreenEnter}
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-black/35 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition-colors duration-150 hover:bg-black/50 active:scale-95 whitespace-nowrap shrink-0"
                >
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t.fullscreenEnter}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Paused overlay */}
        {hud.mode === "PAUSED" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/55 px-6 text-center backdrop-blur-[3px]">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold tracking-tight text-white">{t.pausedTitle}</h2>
              <p className="text-xs text-white/80 sm:text-sm">{t.pausedHint}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleTogglePause}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-[#0b0f17] transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
                style={{ backgroundColor: activeBiome.accent }}
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{t.resume}</span>
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-black/35 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-black/55 active:scale-95 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{t.playAgain}</span>
              </button>
            </div>
          </div>
        )}

        {/* Game Over overlay */}
        {hud.mode === "GAME_OVER" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/58 px-6 text-center backdrop-blur-[3px]">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {t.gameOverTitle}
              </h2>
              <div className="flex items-center justify-center gap-3 font-mono text-sm text-white/90 tabular-nums">
                <span>
                  {t.score} {hud.score}
                </span>
                <span aria-hidden="true" className="opacity-45">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  {hud.beatBest && (
                    <Trophy className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  )}
                  <span>{hud.beatBest ? t.newRecord : `${t.best} ${hud.best}`}</span>
                </span>
              </div>
              <p className="text-xs text-white/75">
                {t.reachedLevel} · {t.level} {hud.biomeIndex + 1} · {t.biomes[activeBiome.id]}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-7 py-2.5 text-sm font-semibold text-[#0b0f17] shadow-lg transition-transform duration-150 hover:brightness-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
              style={{ backgroundColor: activeBiome.accent }}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t.playAgain}</span>
            </button>
          </div>
        )}

        {/* Ergonomic Landscape Thumb Pads (Android & Apple touch devices) */}
        {showTouchPads && (
          <>
            <button
              type="button"
              aria-label={t.duck}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.setPointerCapture?.(e.pointerId);
                handleDuck(true);
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                handleDuck(false);
              }}
              onPointerCancel={() => handleDuck(false)}
              onContextMenu={(e) => e.preventDefault()}
              className={`absolute bottom-3 left-3 z-20 flex h-16 w-16 flex-col items-center justify-center rounded-2xl border text-white backdrop-blur-sm transition-transform duration-100 sm:bottom-4 sm:left-4 sm:h-[72px] sm:w-[72px] ${
                duckPressed ? "scale-95 border-white/60 bg-black/60" : "border-white/25 bg-black/32"
              }`}
            >
              <ArrowDown className="h-6 w-6" aria-hidden="true" />
              <span className="mt-0.5 text-[10px] font-medium leading-none opacity-90">
                {t.duck}
              </span>
            </button>

            <button
              type="button"
              aria-label={t.jump}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setJumpPressed(true);
                handleStartOrJump();
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                setJumpPressed(false);
              }}
              onPointerCancel={() => setJumpPressed(false)}
              onContextMenu={(e) => e.preventDefault()}
              className={`absolute bottom-3 right-3 z-20 flex h-16 w-16 flex-col items-center justify-center rounded-2xl border text-white backdrop-blur-sm transition-transform duration-100 sm:bottom-4 sm:right-4 sm:h-[72px] sm:w-[72px] ${
                jumpPressed ? "scale-95 border-white/60 bg-black/60" : "border-white/25 bg-black/32"
              }`}
            >
              <ArrowUp className="h-6 w-6" aria-hidden="true" />
              <span className="mt-0.5 text-[10px] font-medium leading-none opacity-90">
                {t.jump}
              </span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
