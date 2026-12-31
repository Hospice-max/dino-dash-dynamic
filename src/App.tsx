import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, Volume2, VolumeX } from "lucide-react";
import BiomeJourney from "@/components/BiomeJourney";
import DinoGame, { type HudSnapshot } from "@/components/DinoGame";
import LanguageMenu from "@/components/LanguageMenu";
import RotateDeviceOverlay from "@/components/RotateDeviceOverlay";
import { BIOMES } from "@/game/biomes";
import { loadMutedPreference, setMuted, unlockAudio } from "@/game/sound";
import { useDeviceOrientation } from "@/hooks/useDeviceOrientation";
import {
  Language,
  TRANSLATIONS,
  applyDocumentLocale,
  detectInitialLanguage,
  persistLanguage,
} from "@/lib/i18n";

export default function App() {
  const [language, setLanguage] = useState<Language>(detectInitialLanguage);
  const [muted, setMutedState] = useState<boolean>(loadMutedPreference);
  const [fullscreen, setFullscreen] = useState(false);
  const [snapshot, setSnapshot] = useState<HudSnapshot>({
    mode: "TITLE",
    score: 0,
    best: 0,
    level: 1,
    biomeIndex: 0,
    beatBest: false,
  });

  const gameWrapRef = useRef<HTMLDivElement>(null);
  const device = useDeviceOrientation();
  const t = TRANSLATIONS[language];
  const activeBiome = BIOMES[snapshot.biomeIndex];

  useEffect(() => {
    applyDocumentLocale(language);
  }, [language]);

  const handleLanguageChange = useCallback((next: Language) => {
    setLanguage(next);
    persistLanguage(next);
  }, []);

  const handleToggleMute = useCallback(() => {
    setMutedState((prev) => {
      const next = !prev;
      setMuted(next);
      if (!next) unlockAudio();
      return next;
    });
  }, []);

  useEffect(() => {
    const onMuteKey = (e: KeyboardEvent) => {
      if (e.code === "KeyM" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        handleToggleMute();
      }
    };
    window.addEventListener("keydown", onMuteKey);
    return () => window.removeEventListener("keydown", onMuteKey);
  }, [handleToggleMute]);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) setFullscreen(false);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const tryLockLandscape = useCallback(async () => {
    const orient = screen.orientation as unknown as {
      lock?: (orientation: string) => Promise<void>;
    };
    if (orient?.lock) {
      try {
        await orient.lock("landscape");
      } catch {
        // Orientation lock unsupported (e.g. iOS Safari or non-fullscreen context)
      }
    }
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    unlockAudio();
    if (!fullscreen) {
      const target = gameWrapRef.current;
      const canNativeFs = Boolean(target?.requestFullscreen && !device.isIOS);
      if (canNativeFs && target) {
        try {
          await target.requestFullscreen();
          setFullscreen(true);
          if (device.isMobile) await tryLockLandscape();
          return;
        } catch {
          // Fall back to CSS viewport fullscreen
        }
      }
      setFullscreen(true);
      if (device.isMobile) await tryLockLandscape();
    } else {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
      } catch {
        // Ignore
      }
      setFullscreen(false);
    }
  }, [device.isIOS, device.isMobile, fullscreen, tryLockLandscape]);

  const handleRequestLandscape = useCallback(async () => {
    unlockAudio();
    await handleToggleFullscreen();
  }, [handleToggleFullscreen]);

  const canAttemptLock = !device.isIOS;

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-background text-foreground flex flex-col safe-area-pad">
      {/* Subtle biome-reactive ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 transition-opacity duration-700"
        style={{
          background: `radial-gradient(ellipse 80% 55% at 50% 10%, ${activeBiome.accent}24, transparent 70%)`,
        }}
      />

      {/* Single-row top bar */}
      <header
        className={`relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 ${
          device.isCompactLandscape ? "h-12" : "h-16"
        }`}
      >
        <div className="flex items-center gap-2.5 shrink-0">
          <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0" aria-hidden="true" fill="none">
            <rect width="28" height="28" rx="7" fill={activeBiome.accent} />
            <path d="M12 7h8v7h-3v4h2v2h-3v-3h-3v3h-2v-3H8v-2h3v-4h1V7Z" fill="#0b0f17" />
            <rect x="16" y="9" width="2" height="2" fill={activeBiome.accent} />
          </svg>
          <span className="text-base font-bold tracking-tight text-foreground whitespace-nowrap shrink-0 sm:text-lg">
            Dino Run
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageMenu language={language} onChange={handleLanguageChange} t={t} />

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? t.soundOff : t.soundOn}
            title={muted ? t.soundOff : t.soundOn}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-border bg-card/80 text-foreground transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={fullscreen ? t.fullscreenExit : t.fullscreenEnter}
            title={fullscreen ? t.fullscreenExit : t.fullscreenEnter}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-lg border border-border bg-card/80 px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap shrink-0"
          >
            {fullscreen ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {fullscreen ? t.fullscreenExit : t.fullscreenEnter}
            </span>
          </button>
        </div>
      </header>

      {/* Main game stage */}
      <main
        className={`relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-3 sm:px-6 ${
          device.isCompactLandscape ? "gap-2 pb-2" : "gap-5 pb-8 pt-2 sm:gap-6"
        }`}
      >
        {!device.isCompactLandscape && (
          <div className="max-w-xl text-center space-y-1.5">
            <p
              className="text-sm text-muted-foreground sm:text-base"
              style={{ textWrap: "balance" }}
            >
              {t.tagline}
            </p>
          </div>
        )}

        <DinoGame
          t={t}
          device={device}
          fullscreen={fullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          onSnapshot={setSnapshot}
          wrapRef={gameWrapRef}
        />

        {!device.isCompactLandscape && (
          <>
            <BiomeJourney score={snapshot.score} biomeIndex={snapshot.biomeIndex} t={t} />

            <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              {device.isTouch ? (
                <span>{t.controlsMobileLandscape}</span>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <kbd className="rounded border border-border bg-card px-2 py-0.5 font-mono text-[11px] text-foreground">
                      {t.spaceKey}
                    </kbd>
                    <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                      ↑
                    </kbd>
                    <span>{t.jump}</span>
                  </span>
                  <span aria-hidden="true" className="opacity-40">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                      ↓
                    </kbd>
                    <span>{t.duck}</span>
                  </span>
                  <span aria-hidden="true" className="opacity-40">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                      P
                    </kbd>
                    <span>{t.pause}</span>
                  </span>
                </div>
              )}
            </footer>
          </>
        )}
      </main>

      {/* Portrait blocker overlay for Android & Apple phones */}
      {device.requiresRotation && (
        <RotateDeviceOverlay
          t={t}
          accent={activeBiome.accent}
          onRequestLandscape={handleRequestLandscape}
          canAttemptLock={canAttemptLock}
        />
      )}
    </div>
  );
}
