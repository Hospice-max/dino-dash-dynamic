import { Maximize2, Smartphone } from "lucide-react";
import type { Translations } from "@/lib/i18n";

interface RotateDeviceOverlayProps {
  t: Translations;
  accent: string;
  onRequestLandscape: () => void;
  canAttemptLock: boolean;
}

export default function RotateDeviceOverlay({
  t,
  accent,
  onRequestLandscape,
  canAttemptLock,
}: RotateDeviceOverlayProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rotate-title"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-background/98 px-8 text-center backdrop-blur-md safe-area-pad"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${accent}, transparent 62%)`,
        }}
      />

      <div className="relative flex h-28 w-28 items-center justify-center">
        <div
          className="absolute inset-0 rounded-full opacity-20"
          style={{ border: `1px dashed ${accent}` }}
        />
        <Smartphone
          className="h-14 w-14 text-foreground animate-rotate-phone"
          strokeWidth={1.6}
          aria-hidden="true"
        />
      </div>

      <div className="relative max-w-sm space-y-3">
        <h2
          id="rotate-title"
          className="text-2xl font-bold tracking-tight text-foreground"
          style={{ textWrap: "balance" }}
        >
          {t.rotateTitle}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{t.rotateSubtitle}</p>
        <p className="text-xs leading-relaxed text-muted-foreground/85">{t.rotateDeviceTip}</p>
      </div>

      <div className="relative flex flex-col items-center gap-4">
        {canAttemptLock && (
          <button
            type="button"
            onClick={onRequestLandscape}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap shrink-0"
            style={{ backgroundColor: accent, color: "#0b0f17" }}
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
            <span>{t.rotateAction}</span>
          </button>
        )}
        <p className="text-xs text-muted-foreground/75">{t.rotateHintAndroidApple}</p>
      </div>
    </div>
  );
}
