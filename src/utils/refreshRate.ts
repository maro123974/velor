import { useEffect, useState } from 'react';

export type RefreshRateTier = 30 | 60 | 75 | 90 | 120 | 144 | 165 | 240;

export const STANDARD_REFRESH_TIERS: readonly RefreshRateTier[] = [
  30, 60, 75, 90, 120, 144, 165, 240,
];

export interface MotionProfile {
  hz: RefreshRateTier;
  frameMs: number;
  /** Snappier transitions on high-Hz screens without changing feel on 60Hz */
  durationFastMs: number;
  durationBaseMs: number;
  durationSlowMs: number;
  springStiffness: number;
  springDamping: number;
  /** Internal canvas scale factor (drops gracefully if device cannot keep up) */
  renderScale: number;
}

export interface ParallaxLayerSpec {
  speedPxPerSec: number;
  loopWidth: number;
}

/**
 * Snap a raw measured FPS/Hz value to the nearest standard display refresh-rate tier.
 * Guards against NaN, Infinity, and implausible browser throttling spikes.
 */
export function snapRefreshRate(rawHz: number): RefreshRateTier {
  if (!Number.isFinite(rawHz) || rawHz <= 0) return 60;
  const clamped = Math.max(24, Math.min(260, rawHz));
  let best: RefreshRateTier = 60;
  let bestDiff = Infinity;
  for (const tier of STANDARD_REFRESH_TIERS) {
    const diff = Math.abs(clamped - tier);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = tier;
    }
  }
  return best;
}

/**
 * Clamp raw requestAnimationFrame delta (ms) so tab switches, window drags,
 * or GC hiccups never teleport parallax scenery or destabilize smoothing.
 */
export function clampFrameDelta(rawDeltaMs: number): number {
  if (!Number.isFinite(rawDeltaMs) || rawDeltaMs <= 0) return 16.667;
  return Math.max(0.5, Math.min(50, rawDeltaMs));
}

/**
 * Estimate median interval from a small sample window of rAF frame deltas.
 * Median rejects single-frame GC/paint outliers far better than arithmetic mean.
 */
export function estimateHzFromDeltas(deltasMs: readonly number[]): RefreshRateTier {
  const valid = deltasMs.filter((d) => Number.isFinite(d) && d >= 3.2 && d <= 48);
  if (valid.length === 0) return 60;
  const sorted = [...valid].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const medianMs =
    sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  return snapRefreshRate(1000 / medianMs);
}

/**
 * Advance seamless horizontal parallax offsets in exact real-world pixels/sec,
 * guaranteeing identical visual travel speed at 60Hz, 90Hz, 120Hz, 144Hz, 165Hz, or 240Hz.
 */
export function computeParallaxOffsets(
  prevOffsets: readonly number[],
  dtSec: number,
  layers: readonly ParallaxLayerSpec[]
): number[] {
  const safeDt = Number.isFinite(dtSec) && dtSec > 0 ? Math.min(dtSec, 0.05) : 0;
  return layers.map((layer, idx) => {
    const prev = prevOffsets[idx] ?? 0;
    if (layer.loopWidth <= 0) return 0;
    const next = (prev + layer.speedPxPerSec * safeDt) % layer.loopWidth;
    return next < 0 ? next + layer.loopWidth : next;
  });
}

/**
 * Derive an optimal CSS/spring motion profile tuned to the display's detected refresh rate.
 * High-refresh panels (90Hz–240Hz) resolve faster crisp micro-interactions cleanly;
 * low-frame-rate or software-rendered sessions trim canvas resolution slightly for fluidity.
 */
export function getMotionProfile(hz: RefreshRateTier): MotionProfile {
  const frameMs = Number((1000 / hz).toFixed(2));
  if (hz >= 165) {
    return {
      hz,
      frameMs,
      durationFastMs: 130,
      durationBaseMs: 210,
      durationSlowMs: 360,
      springStiffness: 520,
      springDamping: 36,
      renderScale: 1,
    };
  }
  if (hz >= 120) {
    return {
      hz,
      frameMs,
      durationFastMs: 145,
      durationBaseMs: 230,
      durationSlowMs: 390,
      springStiffness: 480,
      springDamping: 34,
      renderScale: 1,
    };
  }
  if (hz >= 90) {
    return {
      hz,
      frameMs,
      durationFastMs: 160,
      durationBaseMs: 250,
      durationSlowMs: 420,
      springStiffness: 450,
      springDamping: 33,
      renderScale: 1,
    };
  }
  if (hz <= 30) {
    return {
      hz,
      frameMs,
      durationFastMs: 180,
      durationBaseMs: 260,
      durationSlowMs: 420,
      springStiffness: 380,
      springDamping: 30,
      renderScale: 0.78,
    };
  }
  return {
    hz,
    frameMs,
    durationFastMs: 175,
    durationBaseMs: 270,
    durationSlowMs: 450,
    springStiffness: 420,
    springDamping: 32,
    renderScale: 1,
  };
}

/** Apply refresh-rate-tuned motion custom properties silently onto <html>. */
export function applyMotionProfileToRoot(profile: MotionProfile): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.hz = String(profile.hz);
  root.style.setProperty('--velor-dur-fast', `${profile.durationFastMs}ms`);
  root.style.setProperty('--velor-dur-base', `${profile.durationBaseMs}ms`);
  root.style.setProperty('--velor-dur-slow', `${profile.durationSlowMs}ms`);
  root.style.setProperty('--velor-frame-ms', `${profile.frameMs}ms`);
}

/**
 * Sample the browser's live requestAnimationFrame cadence across a brief 26-frame burst
 * (zero permanent idle loop cost!). Automatically re-samples if the user moves the window
 * across monitors with different refresh rates or returns to the tab.
 */
export function useDisplayRefreshRate(): MotionProfile {
  const [profile, setProfile] = useState<MotionProfile>(() => getMotionProfile(60));

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let currentHz: RefreshRateTier = 60;
    applyMotionProfileToRoot(getMotionProfile(60));

    const runBurstSample = () => {
      if (cancelled || document.hidden) return;
      if (rafId) window.cancelAnimationFrame(rafId);

      const deltas: number[] = [];
      let lastTs = 0;
      const targetSamples = 26;

      const step = (ts: number) => {
        if (cancelled || document.hidden) {
          rafId = 0;
          return;
        }
        if (lastTs > 0) {
          const dt = ts - lastTs;
          // Ignore startup jitter or background throttling bursts
          if (dt >= 3.2 && dt <= 48) {
            deltas.push(dt);
          }
        }
        lastTs = ts;

        if (deltas.length < targetSamples) {
          rafId = window.requestAnimationFrame(step);
        } else {
          rafId = 0;
          const detected = estimateHzFromDeltas(deltas);
          if (detected !== currentHz) {
            currentHz = detected;
            const nextProfile = getMotionProfile(detected);
            applyMotionProfileToRoot(nextProfile);
            setProfile(nextProfile);
          } else {
            applyMotionProfileToRoot(getMotionProfile(currentHz));
          }
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    // Initial measurement right after first paint
    const startTimer = window.setTimeout(runBurstSample, 180);

    // Re-sample when returning to tab or moving browser between monitors (e.g. 60Hz laptop -> 144Hz display)
    const onVisibility = () => {
      if (!document.hidden) runBurstSample();
    };
    const onResize = () => {
      runBurstSample();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize, { passive: true });

    // Listen to devicePixelRatio changes (fires immediately when dragging between monitors)
    let dprMql: MediaQueryList | null = null;
    const attachDprListener = () => {
      if (dprMql) {
        dprMql.removeEventListener('change', onDprChange);
      }
      dprMql = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      dprMql.addEventListener('change', onDprChange, { once: true });
    };
    const onDprChange = () => {
      runBurstSample();
      attachDprListener();
    };
    attachDprListener();

    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      if (dprMql) dprMql.removeEventListener('change', onDprChange);
    };
  }, []);

  return profile;
}

export type SkyMode = 'day' | 'night';

/** Local clock is treated as night between 18:00 (6 PM) and 05:59 (6 AM). */
export function isNightTime(date: Date = new Date()): boolean {
  const hour = date.getHours();
  return hour >= 18 || hour < 6;
}

/** Resolve day/night sky mode with optional ?sky=night or ?sky=day override. */
export function resolveSkyMode(search = '', date: Date = new Date()): SkyMode {
  if (search) {
    const param = new URLSearchParams(search).get('sky')?.trim().toLowerCase();
    if (param === 'night') return 'night';
    if (param === 'day') return 'day';
  }
  return isNightTime(date) ? 'night' : 'day';
}

/** React hook tracking real local day/night transitions with zero rAF overhead (checks every 60s). */
export function useSkyMode(): SkyMode {
  const [skyMode, setSkyMode] = useState<SkyMode>(() =>
    typeof window === 'undefined' ? 'day' : resolveSkyMode(window.location.search)
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sync = () => {
      const next = resolveSkyMode(window.location.search);
      setSkyMode((prev) => (prev === next ? prev : next));
    };
    sync();
    const timer = window.setInterval(sync, 60_000);
    const onVisibility = () => {
      if (!document.hidden) sync();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return skyMode;
}

