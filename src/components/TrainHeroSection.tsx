import { memo, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Pause, Play } from 'lucide-react';
import type { Lang } from '../data/products';
import { COPY } from '../data/translations';
import {
  clampFrameDelta,
  computeParallaxOffsets,
  type ParallaxLayerSpec,
  type SkyMode,
} from '../utils/refreshRate';

interface TrainHeroSectionProps {
  lang: Lang;
  skyMode?: SkyMode;
  renderScale?: number;
  pausedExternal?: boolean;
  onExplore: () => void;
}

const SCENE_W = 1280;
const SCENE_H = 720;

// Exact panoramic window aperture inside the 1280x720 cabin mask
const WIN_X = 275;
const WIN_Y = 103;
const WIN_W = 737;
const WIN_H = 451;

const MID_H = 190;
const FG_H = 440;

const PARALLAX_LAYERS: readonly ParallaxLayerSpec[] = [
  { speedPxPerSec: 34, loopWidth: 1280 }, // Far Alps & sky
  { speedPxPerSec: 96, loopWidth: 1280 }, // Mid-ground alpine pine ridge
  { speedPxPerSec: 260, loopWidth: 1600 }, // Foreground passing evergreen spruce
];

const INITIAL_OFFSETS: readonly number[] = [120, 180, 40];

function getTrainAssets(skyMode: SkyMode) {
  const suffix = skyMode === 'night' ? '-night' : '';
  return {
    poster: `/assets/velor-train-poster${suffix}.webp`,
    cabin: `/assets/train-cabin-mask${suffix}.webp`,
    alps: `/assets/train-layer-alps${suffix}.webp`,
    mid: `/assets/train-layer-midridge${suffix}.webp`,
    fg: `/assets/train-layer-spruce${suffix}.webp`,
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function drawTiledLayer(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  offsetX: number,
  loopWidth: number,
  y: number,
  height: number
) {
  const wrapped = ((offsetX % loopWidth) + loopWidth) % loopWidth;
  let drawX = WIN_X - wrapped;
  while (drawX < WIN_X + WIN_W) {
    ctx.drawImage(img, drawX, y, loopWidth, height);
    drawX += loopWidth;
  }
}

/**
 * Full-bleed luxury express train window hero powered by a delta-time rAF Canvas2D
 * engine (`computeParallaxOffsets` + `clampFrameDelta`).
 * Matches real-world travel speed identically across 60/75/90/120/144/165/240Hz displays,
 * works regardless of OS reduced-motion flags (with an explicit user pause toggle),
 * switches automatically between sunlit alpine day and moonlit night, and only repaints
 * inside the panoramic window aperture on steady-state frames to stay light.
 */
export const TrainHeroSection = memo(function TrainHeroSection({
  lang,
  skyMode = 'day',
  renderScale = 1,
  pausedExternal = false,
  onExplore,
}: TrainHeroSectionProps) {
  const t = COPY[lang];
  const isRtl = lang === 'ar';
  const isNight = skyMode === 'night';
  const assets = getTrainAssets(skyMode);

  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offsetsRef = useRef<number[]>([...INITIAL_OFFSETS]);
  const imagesRef = useRef<{
    cabin: HTMLImageElement;
    alps: HTMLImageElement;
    mid: HTMLImageElement;
    fg: HTMLImageElement;
  } | null>(null);
  const cabinPaintedRef = useRef(false);

  const [ready, setReady] = useState(false);
  const [pausedByUser, setPausedByUser] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);

  const safeScale = Number.isFinite(renderScale)
    ? Math.max(0.65, Math.min(1, renderScale))
    : 1;

  // Observe viewport visibility & tab visibility so rAF pauses when not seen
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const io = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.02 }
    );
    io.observe(section);

    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Preload day or night layer set whenever skyMode changes
  useEffect(() => {
    let cancelled = false;
    setReady(false);
    cabinPaintedRef.current = false;

    const currentAssets = getTrainAssets(skyMode);
    Promise.all([
      loadImage(currentAssets.cabin),
      loadImage(currentAssets.alps),
      loadImage(currentAssets.mid),
      loadImage(currentAssets.fg),
    ])
      .then(([cabin, alps, mid, fg]) => {
        if (cancelled) return;
        imagesRef.current = { cabin, alps, mid, fg };
        cabinPaintedRef.current = false;
        setReady(true);
      })
      .catch(() => {
        // Fallback WebP poster underneath remains cleanly visible
      });

    return () => {
      cancelled = true;
    };
  }, [skyMode]);

  const isPaused = pausedByUser || pausedExternal || !inView || tabHidden;
  const dataState = pausedByUser
    ? 'paused'
    : !inView || tabHidden || pausedExternal
    ? 'offscreen'
    : 'playing';

  // Resize internal canvas buffer & run delta-time rAF loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const imgs = imagesRef.current;
    if (!canvas || !imgs || !ready) return;

    const targetW = Math.round(SCENE_W * safeScale);
    const targetH = Math.round(SCENE_H * safeScale);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      cabinPaintedRef.current = false;
    }

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const bgFill = isNight ? '#04070D' : '#080A0C';
    const paintFrame = (fullCabin: boolean) => {
      ctx.setTransform(safeScale, 0, 0, safeScale, 0, 0);

      if (fullCabin) {
        ctx.fillStyle = bgFill;
        ctx.fillRect(0, 0, SCENE_W, SCENE_H);
      }

      const [alpsOff, midOff, fgOff] = offsetsRef.current;

      ctx.save();
      ctx.beginPath();
      ctx.rect(WIN_X, WIN_Y, WIN_W, WIN_H);
      ctx.clip();

      // 1. Far Alps & sky
      drawTiledLayer(
        ctx,
        imgs.alps,
        alpsOff,
        PARALLAX_LAYERS[0].loopWidth,
        WIN_Y,
        WIN_H
      );

      // 2. Mid-ground alpine pine ridge
      drawTiledLayer(
        ctx,
        imgs.mid,
        midOff,
        PARALLAX_LAYERS[1].loopWidth,
        WIN_Y + WIN_H - MID_H,
        MID_H
      );

      // 3. Foreground passing evergreen spruce
      drawTiledLayer(
        ctx,
        imgs.fg,
        fgOff,
        PARALLAX_LAYERS[2].loopWidth,
        WIN_Y + WIN_H - FG_H,
        FG_H
      );

      ctx.restore();

      // 4. Cabin mask: full 1280x720 once, then only the window aperture bezel + moon
      if (fullCabin) {
        ctx.drawImage(imgs.cabin, 0, 0, SCENE_W, SCENE_H);
        cabinPaintedRef.current = true;
      } else {
        ctx.drawImage(
          imgs.cabin,
          WIN_X,
          WIN_Y,
          WIN_W,
          WIN_H,
          WIN_X,
          WIN_Y,
          WIN_W,
          WIN_H
        );
      }
    };

    // Always ensure at least the full static frame is rendered immediately
    if (!cabinPaintedRef.current) {
      paintFrame(true);
    }

    if (isPaused) {
      return;
    }

    let rafId = 0;
    let lastTs = 0;

    const tick = (ts: number) => {
      if (lastTs > 0) {
        const dtMs = clampFrameDelta(ts - lastTs);
        offsetsRef.current = computeParallaxOffsets(
          offsetsRef.current,
          dtMs / 1000,
          PARALLAX_LAYERS
        );
      }
      lastTs = ts;
      paintFrame(!cabinPaintedRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [ready, isPaused, safeScale, isNight, skyMode]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      data-state={dataState}
      data-sky={skyMode}
      aria-label="VELOR"
      className={`relative w-full h-[100svh] min-h-[560px] max-h-[960px] overflow-hidden select-none ${
        isNight ? 'bg-[#04070D]' : 'bg-[#080A0C]'
      }`}
    >
      {/* Instant-paint WebP poster underneath so frame 0 appears with zero blank flash */}
      <img
        src={assets.poster}
        alt={
          isNight
            ? isRtl
              ? 'مقصورة قطار فاخرة فارغة متحركة ليلاً على ضوء القمر تطل على جبال الألب'
              : 'Empty moving luxury express train compartment lit by moonlight overlooking alpine mountains at night'
            : isRtl
            ? 'مقصورة قطار فاخرة فارغة متحركة تطل على جبال الألب الثلجية'
            : 'Empty moving luxury express train compartment overlooking snow-capped alpine mountains'
        }
        width={SCENE_W}
        height={SCENE_H}
        loading="eager"
        decoding="async"
        fetchPriority="high"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_42%]"
      />

      {/* Smooth delta-time Canvas2D moving alpine train window */}
      <canvas
        ref={canvasRef}
        width={SCENE_W}
        height={SCENE_H}
        aria-hidden="true"
        data-testid="train-hero-canvas"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_42%] transition-opacity duration-300 ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Subtle top & bottom cabin depth vignette for crisp header legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#06080A]/75 via-[#06080A]/30 to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#06080A]/80 via-[#06080A]/25 to-transparent z-10"
      />

      {/* Centered brand mark & rounded EXPLORE pill floating squarely inside the panoramic window */}
      <div className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 pb-12 sm:pb-16 text-center">
        <div className="velor-hero-enter flex flex-col items-center">
          {/* Single page H1: Obsidian by day, luminous moonlit silver-ivory by night */}
          <h1
            dir="ltr"
            aria-label="VELOR"
            className={`inline-flex items-end justify-center gap-2 sm:gap-3.5 md:gap-4 leading-none ${
              isNight ? 'drop-shadow-[0_4px_22px_rgba(4,10,22,0.78)]' : ''
            }`}
          >
            <svg
              viewBox="0 0 64 72"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-[52px] sm:h-[82px] md:h-[104px] lg:h-[118px] w-auto block shrink-0 overflow-visible"
              aria-hidden="true"
            >
              <polygon
                points="31.2,54.8 34.4,22.5 38.2,23.2 33.4,57.5"
                fill={isNight ? '#7FB4C6' : '#2D5E6E'}
              />
              <polygon
                points="31.2,65.2 55.6,6 60.4,6 34.4,67.5"
                fill={isNight ? '#DCE6F2' : '#1D2228'}
              />
              <polygon
                points="4,6 15.2,6 34.4,67.5 29.8,67.5"
                fill={isNight ? '#F1F5FA' : '#07090C'}
              />
            </svg>
            <span
              className={`font-latin-serif font-semibold inline-flex items-baseline pb-[0.04em] text-[42px] sm:text-[68px] md:text-[88px] lg:text-[102px] tracking-[0.20em] sm:tracking-[0.24em] ${
                isNight
                  ? 'text-[#F2F6FB] [text-shadow:0_4px_24px_rgba(4,10,22,0.75)]'
                  : 'text-[#07090C]'
              }`}
              aria-hidden="true"
            >
              ELOR
            </span>
          </h1>

          {/* Crisp rounded pill EXPLORE button directly underneath */}
          <button
            type="button"
            onClick={onExplore}
            className={`mt-6 sm:mt-8 inline-flex h-11 sm:h-12 items-center justify-center gap-2.5 rounded-full px-8 sm:px-9 text-[12.5px] sm:text-[13px] font-semibold transition-[transform,background-color] duration-[var(--velor-dur-fast)] ease-out hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap ${
              isNight
                ? 'bg-[#F4F7FC] text-[#08101C] shadow-[0_14px_34px_-8px_rgba(125,180,228,0.34)] ring-1 ring-[#DCE8F6]/55 hover:bg-white'
                : 'bg-white text-[#0C0E11] shadow-[0_12px_28px_-8px_rgba(6,12,20,0.42)] ring-1 ring-black/10 hover:bg-[#F4F1EC]'
            } ${
              isRtl ? 'tracking-normal text-sm' : 'tracking-[0.2em] uppercase'
            }`}
          >
            <span>{t.trainExplore}</span>
            {isRtl ? (
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.1} />
            ) : (
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.1} />
            )}
          </button>
        </div>
      </div>

      {/* Subtle centered scroll indicator on the dark walnut cabin floor */}
      <button
        type="button"
        onClick={onExplore}
        aria-label={t.trainExplore}
        className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full text-white/65 hover:text-white transition-colors duration-[var(--velor-dur-fast)]"
      >
        <ChevronDown className="h-5 w-5" strokeWidth={1.6} />
      </button>

      {/* Discreet pause/play toggle in bottom corner */}
      <button
        type="button"
        onClick={() => setPausedByUser((prev) => !prev)}
        aria-pressed={pausedByUser}
        aria-label={pausedByUser ? t.introPlay : t.introPause}
        className="absolute bottom-5 end-5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0A0C0E]/68 border border-white/24 text-white/85 hover:bg-[#0A0C0E]/88 hover:text-white transition-colors duration-[var(--velor-dur-fast)]"
      >
        {pausedByUser ? (
          <Play className="h-3.5 w-3.5 fill-current" strokeWidth={1.75} />
        ) : (
          <Pause className="h-3.5 w-3.5" strokeWidth={1.85} />
        )}
      </button>
    </section>
  );
});
