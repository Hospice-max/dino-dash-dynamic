let audioCtx: AudioContext | null = null;
let mutedState = false;

const MUTE_KEY = "dino-muted";

export function loadMutedPreference(): boolean {
  if (typeof window === "undefined") return false;
  try {
    mutedState = window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    mutedState = false;
  }
  return mutedState;
}

export function setMuted(muted: boolean) {
  mutedState = muted;
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    // Ignore storage errors
  }
}

export function isMuted(): boolean {
  return mutedState;
}

function getContext(): AudioContext | null {
  if (mutedState || typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    audioCtx = new AudioCtor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

// Unlock audio context on first user gesture (required by iOS Safari & Android Chrome)
export function unlockAudio() {
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    void ctx.resume();
  }
}

function playTone(
  startFreq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  delay = 0,
) {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playJumpSound() {
  playTone(260, 560, 0.11, "triangle", 0.09);
}

export function playMilestoneSound() {
  playTone(587.33, 587.33, 0.08, "sine", 0.07, 0);
  playTone(880, 880, 0.14, "sine", 0.07, 0.08);
}

export function playBiomeShiftSound() {
  playTone(392, 392, 0.09, "triangle", 0.08, 0);
  playTone(493.88, 493.88, 0.09, "triangle", 0.08, 0.07);
  playTone(587.33, 783.99, 0.22, "triangle", 0.09, 0.14);
}

export function playGameOverSound() {
  playTone(280, 140, 0.14, "sawtooth", 0.06, 0);
  playTone(170, 72, 0.26, "sawtooth", 0.07, 0.11);
}
