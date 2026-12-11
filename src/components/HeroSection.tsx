import { memo, useEffect, useRef } from 'react';
import { ArrowDownLeft, ArrowDownRight } from 'lucide-react';
import {
  DEFAULT_COLLECTION_HERO,
  HERO_IMAGE,
  type CollectionHeroConfig,
  type Lang,
} from '../data/products';
import { COPY } from '../data/translations';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  lang: Lang;
  heroConfig?: CollectionHeroConfig;
  onExplore: () => void;
  onOpenSignature: () => void;
}

export const HeroSection = memo(function HeroSection({
  lang,
  heroConfig = DEFAULT_COLLECTION_HERO,
  onExplore,
  onOpenSignature,
}: HeroSectionProps) {
  const t = COPY[lang];
  const isRtl = lang === 'ar';
  const heroSrc = heroConfig.image || HERO_IMAGE;
  const isDefaultImage = heroSrc === HERO_IMAGE;
  const heroKicker =
    heroConfig.kicker[lang] || DEFAULT_COLLECTION_HERO.kicker[lang];
  const heroTitle = heroConfig.title[lang] || t.heroTitle;
  const heroSubtitle = heroConfig.subtitle[lang] || t.heroSubtitle;
  const containerRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  // Ultra-lightweight GPU-only scroll parallax (rAF-synced to display Hz, runs ONLY while visible)
  useEffect(() => {
    const section = containerRef.current;
    const bg = bgRef.current;
    if (!section || !bg) return;

    let visible = false;
    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      if (!visible) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const total = vh + rect.height;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / total));
      // Smooth GPU translate3d in pixels (-24px -> +28px)
      const shiftY = (progress * 52 - 24).toFixed(2);
      bg.style.transform = `translate3d(0, ${shiftY}px, 0)`;
    };

    const schedule = () => {
      if (visible && !rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible) schedule();
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(section);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="campaign"
      ref={containerRef}
      aria-labelledby="campaign-heading"
      className="scroll-mt-20 sm:scroll-mt-24 mx-auto max-w-[1280px] px-4 sm:px-8 pt-10 sm:pt-14"
    >
      <div className="relative min-h-[420px] h-[54svh] sm:h-[68svh] sm:min-h-[480px] max-h-[640px] w-full overflow-hidden rounded-[28px] sm:rounded-[40px] bg-[#2D76B5] dark:bg-[#11263A] shadow-[0_22px_54px_-28px_rgba(30,27,24,0.28)] dark:shadow-[0_28px_64px_-24px_rgba(0,0,0,0.8)] dark:ring-1 dark:ring-white/10">
        {/* Background sunlit limestone campaign photography with native-Hz GPU scroll parallax */}
        <div
          ref={bgRef}
          className="absolute -inset-y-8 inset-x-0 will-change-transform"
        >
          <ResilientImage
            src={heroSrc}
            alt={
              isRtl
                ? `حملة VELOR — ${heroTitle}`
                : `VELOR campaign — ${heroTitle}`
            }
            fallbackTitle="VELOR — The Collection"
            loading="eager"
            fetchPriority="low"
            className={`h-full w-full object-cover ${
              isDefaultImage
                ? isRtl
                  ? '-scale-x-100 object-[64%_16%] sm:object-[76%_20%]'
                  : 'object-[64%_16%] sm:object-[76%_20%]'
                : 'object-center'
            }`}
          />
        </div>

        {/* Measured cerulean scrim strictly on the typography side for crisp white legibility */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            isRtl
              ? 'bg-gradient-to-l from-[#144B7A]/84 via-[#1E619A]/42 to-transparent'
              : 'bg-gradient-to-r from-[#144B7A]/84 via-[#1E619A]/42 to-transparent'
          }`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-52 sm:h-28 bg-gradient-to-t from-[#103D64]/82 via-[#175182]/40 to-transparent sm:from-[#184B78]/36 sm:via-transparent dark:from-[#0D0F12]/78 dark:via-[#0D0F12]/24"
        />

        {/* Editorial campaign copy block */}
        <div className="relative z-10 flex h-full flex-col justify-end sm:justify-center px-6 pb-8 pt-12 sm:px-14 sm:py-12">
          <div className="max-w-[20.5rem] sm:max-w-[32rem]">
            <p className="text-[11.5px] sm:text-sm font-medium tracking-[0.12em] text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)]">
              {heroKicker}
            </p>

            <h2
              id="campaign-heading"
              className="font-editorial mt-2 sm:mt-3 text-[clamp(2.4rem,5.5vw,4.75rem)] font-normal leading-[1.06] tracking-[-0.01em] text-white drop-shadow-[0_2px_10px_rgba(12,42,70,0.32)]"
            >
              {heroTitle}
            </h2>

            <p className="mt-2.5 sm:mt-4 max-w-[36ch] text-[14px] sm:text-[17px] leading-relaxed text-white/95 drop-shadow-[0_1px_6px_rgba(12,42,70,0.32)]">
              {heroSubtitle}
            </p>

            <div className="mt-5 sm:mt-8 flex flex-wrap items-center gap-3.5 sm:gap-5">
              <button
                type="button"
                onClick={onExplore}
                className="inline-flex h-11 sm:h-[52px] min-w-[152px] sm:min-w-[168px] items-center justify-center rounded-full bg-[#1E1B18] px-7 sm:px-8 text-sm sm:text-[15px] font-medium text-[#F8F6F3] shadow-[0_12px_28px_-10px_rgba(14,12,10,0.55)] transition-[transform,background-color] duration-[var(--velor-dur-fast)] hover:bg-[#2F2A25] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                {t.heroCta}
              </button>

              <button
                type="button"
                onClick={onOpenSignature}
                className="inline-flex h-10 sm:h-11 items-center gap-1.5 text-[13px] sm:text-sm font-medium text-white underline-offset-8 hover:underline transition-opacity whitespace-nowrap shrink-0 drop-shadow-[0_1px_4px_rgba(12,42,70,0.38)]"
              >
                <span>{isRtl ? 'شاهد قطعة الحملة' : 'Shop campaign look'}</span>
                {isRtl ? (
                  <ArrowDownLeft className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <ArrowDownRight className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
