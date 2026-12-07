import { Moon, Sun } from 'lucide-react';
import { VelorLogo } from './VelorLogo';
import type { Lang } from '../data/products';
import { COPY } from '../data/translations';
import type { ThemeMode } from '../lib/supabase';

interface FooterProps {
  lang: Lang;
  theme: ThemeMode;
  isSignedIn: boolean;
  isAdmin?: boolean;
  ordersCount: number;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onOpenAuth: () => void;
  onOpenOrders: () => void;
  onOpenAdmin?: () => void;
}

export function Footer({
  lang,
  theme,
  isSignedIn,
  isAdmin = false,
  ordersCount,
  onToggleLang,
  onToggleTheme,
  onOpenAuth,
  onOpenOrders,
  onOpenAdmin,
}: FooterProps) {
  const t = COPY[lang];
  const isDark = theme === 'dark';

  return (
    <footer className="bg-[#0A0C0E] text-[#E6E1D9] dark:border-t dark:border-white/10">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-14 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 border-b border-white/10 pb-12">
          <div className="space-y-4 max-w-sm">
            <VelorLogo variant="light" size="lg" />
            <p className="text-sm leading-relaxed text-[#A8A39B]">
              {t.footerTagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-[#D0CBC2]">
            <a href="#hero" className="hover:text-white transition-colors whitespace-nowrap">
              {t.navHome}
            </a>
            <a href="#collection" className="hover:text-white transition-colors whitespace-nowrap">
              {t.navCollection}
            </a>
            <button
              type="button"
              onClick={onOpenAuth}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              {isSignedIn ? t.accountLabel : t.signInBtn}
            </button>
            {ordersCount > 0 && (
              <button
                type="button"
                onClick={onOpenOrders}
                className="text-[#8EB4C0] hover:text-white transition-colors whitespace-nowrap"
              >
                {t.ordersHistoryBtn} ({ordersCount})
              </button>
            )}
            {isAdmin && onOpenAdmin && (
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenAdmin();
                }}
                className="text-[#8EB4C0] hover:text-white transition-colors whitespace-nowrap"
              >
                {t.adminLinkLabel}
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#918C84]">
          <p>{t.rightsReserved}</p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? t.themeToLight : t.themeToDark}
              className="inline-flex items-center gap-1.5 text-[#B9B3AA] hover:text-white transition-colors whitespace-nowrap"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>{isDark ? t.themeLightShort : t.themeDarkShort}</span>
            </button>

            <span aria-hidden="true" className="text-white/20">
              ·
            </span>

            <button
              type="button"
              onClick={onToggleLang}
              className="text-[#B9B3AA] hover:text-white transition-colors whitespace-nowrap"
            >
              {t.langSwitchLabel}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
