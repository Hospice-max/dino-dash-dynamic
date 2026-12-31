import { useEffect, useState } from "react";

export interface DeviceState {
  isMobile: boolean;
  isTouch: boolean;
  isIOS: boolean;
  isPortrait: boolean;
  isCompactLandscape: boolean;
  requiresRotation: boolean;
  viewportW: number;
  viewportH: number;
}

function detectIsIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isAppleMobile = /iPhone|iPad|iPod/i.test(ua);
  // iPadOS 13+ reports Macintosh in UA but has multi-touch
  const isIPadOS = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  return isAppleMobile || isIPadOS;
}

function detectIsAndroid(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android/i.test(navigator.userAgent || "");
}

function readDeviceState(): DeviceState {
  if (typeof window === "undefined") {
    return {
      isMobile: false,
      isTouch: false,
      isIOS: false,
      isPortrait: false,
      isCompactLandscape: false,
      requiresRotation: false,
      viewportW: 1280,
      viewportH: 720,
    };
  }

  const vw = window.visualViewport?.width ?? window.innerWidth;
  const vh = window.visualViewport?.height ?? window.innerHeight;
  const isIOS = detectIsIOS();
  const isAndroid = detectIsAndroid();
  const coarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const isTouch = coarsePointer || navigator.maxTouchPoints > 0 || "ontouchstart" in window;
  const isMobile = isIOS || isAndroid || (coarsePointer && Math.min(vw, vh) < 900);

  // Check orientation using matchMedia when available plus viewport ratio
  const portraitByMedia = window.matchMedia?.("(orientation: portrait)").matches ?? false;
  const isPortrait = vh > vw || (portraitByMedia && Math.abs(vh - vw) > 10);

  // Require rotation on phones/compact touch devices held vertically
  const requiresRotation = isMobile && isPortrait && Math.min(vw, vh) < 768;

  // Compact landscape mode (phones rotated sideways)
  const isCompactLandscape = !isPortrait && vh <= 520;

  return {
    isMobile,
    isTouch,
    isIOS,
    isPortrait,
    isCompactLandscape,
    requiresRotation,
    viewportW: vw,
    viewportH: vh,
  };
}

export function useDeviceOrientation(): DeviceState {
  const [state, setState] = useState<DeviceState>(readDeviceState);

  useEffect(() => {
    let timeoutId: number | undefined;

    const update = () => setState(readDeviceState());
    // iOS Safari updates innerWidth/innerHeight asynchronously after orientationchange
    const updateDelayed = () => {
      update();
      if (timeoutId) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(update, 180);
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", updateDelayed);
    window.visualViewport?.addEventListener("resize", update);

    const mql = window.matchMedia?.("(orientation: portrait)");
    mql?.addEventListener?.("change", updateDelayed);

    return () => {
      if (timeoutId) window.clearTimeout(timeoutId);
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", updateDelayed);
      window.visualViewport?.removeEventListener("resize", update);
      mql?.removeEventListener?.("change", updateDelayed);
    };
  }, []);

  return state;
}
