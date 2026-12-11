import { memo, useEffect, useState } from 'react';
import { LayoutDashboard, Moon, Search, ShoppingBag, Sun, User as UserIcon } from 'lucide-react';
import { VelorLogo } from './VelorLogo';
import type { Lang } from '../data/products';
import { COPY } from '../data/translations';
import type { AuthUser, ThemeMode } from '../lib/supabase';
import { getInitials } from '../utils/storeLogic';

interface HeaderProps {
  lang: Lang;
  theme: ThemeMode;
  cartCount: number;
  user: AuthUser | null;
  displayName?: string;
  isAdmin?: boolean;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenAdmin?: () => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
}

export const Header = memo(function Header({
  lang,
  theme,
  cartCount,
  user,
  displayName,
  isAdmin = false,
  onOpenSearch,
  onOpenCart,
  onOpenAuth,
  onOpenAdmin,
  onToggleLang,
  onToggleTheme,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const t = COPY[lang];
  const isDark = theme === 'dark';
  const showLightWordmark = !scrolled || isDark;
  const userLabel = displayName || user?.displayName || user?.email || '';

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const next = window.scrollY > 44;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-30 transition-colors duration-[var(--velor-dur-base)] ${
        scrolled
          ? 'bg-[#F8F6F3]/98 dark:bg-[#0D0F12]/97 border-b border-[#1E1B18]/8 dark:border-white/10'
          : 'bg-gradient-to-b from-[#0A0E14]/48 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 sm:h-[72px] max-w-[1280px] items-center justify-between gap-3 sm:gap-6 px-4 sm:px-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#hero"
          className="inline-flex items-center whitespace-nowrap shrink-0 py-1 rounded-md focus-visible:outline-offset-4"
          aria-label="VELOR"
        >
          <span className="sm:hidden">
            <VelorLogo variant={showLightWordmark ? 'light' : 'dark'} size="sm" />
          </span>
          <span className="hidden sm:inline-flex">
            <VelorLogo variant={showLightWordmark ? 'light' : 'dark'} size="md" />
          </span>
        </a>

        {/* Zone 2: Clean single-line editorial navigation links */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}
          className={`hidden md:flex items-center gap-7 text-sm font-medium transition-colors duration-[var(--velor-dur-fast)] ${
            scrolled ? 'text-[#4B4640] dark:text-[#B9B3AA]' : 'text-white/92'
          }`}
        >
          <a
            href="#hero"
            className={`whitespace-nowrap shrink-0 transition-colors hover:underline underline-offset-8 decoration-1 ${
              scrolled
                ? 'hover:text-[#1E1B18] dark:hover:text-[#F2EFEA]'
                : 'hover:text-white'
            }`}
          >
            {t.navHome}
          </a>
          <a
            href="#collection"
            className={`whitespace-nowrap shrink-0 transition-colors hover:underline underline-offset-8 decoration-1 ${
              scrolled
                ? 'hover:text-[#1E1B18] dark:hover:text-[#F2EFEA]'
                : 'hover:text-white'
            }`}
          >
            {t.navCollection}
          </a>
        </nav>

        {/* Zone 3: Compact floating circular utility buttons matching reference 1 */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Bilingual AR / EN toggle */}
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
            className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full px-2 sm:px-3 text-xs font-medium transition-colors duration-[var(--velor-dur-fast)] whitespace-nowrap shrink-0 ${
              scrolled
                ? 'bg-[#EFECE7] dark:bg-white/8 text-[#2A2622] dark:text-[#E6E1D9] hover:bg-[#E4DFD7] dark:hover:bg-white/14'
                : 'text-white/95 hero-glass-btn'
            }`}
          >
            <span className="sm:hidden">{lang === 'ar' ? 'EN' : 'ع'}</span>
            <span className="hidden sm:inline">{t.langSwitchLabel}</span>
          </button>

          {/* Dark / Light theme toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? t.themeToLight : t.themeToDark}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-[var(--velor-dur-fast)] shrink-0 ${
              scrolled
                ? 'bg-[#EFECE7] dark:bg-white/8 text-[#1E1B18] dark:text-[#F2EFEA] hover:bg-[#E4DFD7] dark:hover:bg-white/14'
                : 'hero-glass-btn text-white'
            }`}
          >
            {isDark ? (
              <Sun className="h-[17px] w-[17px]" strokeWidth={1.75} />
            ) : (
              <Moon className="h-[17px] w-[17px]" strokeWidth={1.75} />
            )}
          </button>

          {/* Search button */}
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t.searchLabel}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-[var(--velor-dur-fast)] shrink-0 ${
              scrolled
                ? 'bg-[#EFECE7] dark:bg-white/8 text-[#1E1B18] dark:text-[#F2EFEA] hover:bg-[#E4DFD7] dark:hover:bg-white/14'
                : 'hero-glass-btn text-white'
            }`}
          >
            <Search className="h-[17px] w-[17px]" strokeWidth={1.75} />
          </button>

          {/* Account / Sign In button */}
          <button
            type="button"
            onClick={onOpenAuth}
            aria-label={user ? `${t.accountLabel}: ${userLabel}` : t.signInBtn}
            className={`inline-flex h-10 items-center justify-center gap-2 rounded-full transition-colors duration-[var(--velor-dur-fast)] shrink-0 whitespace-nowrap ${
              user
                ? 'w-10 lg:w-auto lg:ps-1 lg:pe-3'
                : 'w-10 lg:w-auto lg:px-3.5'
            } ${
              scrolled
                ? 'bg-[#EFECE7] dark:bg-white/8 text-[#1E1B18] dark:text-[#F2EFEA] hover:bg-[#E4DFD7] dark:hover:bg-white/14'
                : 'hero-glass-btn text-white'
            }`}
          >
            {user ? (
              <>
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-8 w-8 rounded-full object-cover border border-white/25"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#648E9B] text-[11px] font-semibold text-white">
                    {getInitials(userLabel)}
                  </span>
                )}
                <span className="hidden lg:inline text-xs font-medium max-w-[96px] truncate">
                  {userLabel.split(' ')[0]}
                </span>
              </>
            ) : (
              <>
                <UserIcon className="h-[17px] w-[17px]" strokeWidth={1.75} />
                <span className="hidden lg:inline text-xs font-medium">{t.signInBtn}</span>
              </>
            )}
          </button>

          {/* Admin Dashboard button (only visible to authorized admins) */}
          {isAdmin && onOpenAdmin && (
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                onOpenAdmin();
              }}
              aria-label={t.adminLinkLabel}
              className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full transition-colors duration-[var(--velor-dur-fast)] shrink-0 whitespace-nowrap w-10 lg:w-auto lg:px-3.5 ${
                scrolled
                  ? 'bg-[#648E9B]/14 text-[#2F5866] dark:bg-[#648E9B]/22 dark:text-[#A9D0DC] hover:bg-[#648E9B]/22'
                  : 'hero-glass-btn text-white'
              }`}
            >
              <LayoutDashboard className="h-[17px] w-[17px]" strokeWidth={1.75} />
              <span className="hidden lg:inline text-xs font-medium">{t.adminLinkLabel}</span>
            </a>
          )}

          {/* Shopping bag button */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`${t.bagLabel}${cartCount > 0 ? ` (${cartCount})` : ''}`}
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-[var(--velor-dur-fast)] shrink-0 ${
              scrolled
                ? 'bg-[#1E1B18] dark:bg-[#F2EFEA] text-[#F8F6F3] dark:text-[#0D0F12] hover:bg-[#332E2A] dark:hover:bg-white'
                : 'hero-glass-btn text-white'
            }`}
          >
            <ShoppingBag className="h-[17px] w-[17px]" strokeWidth={1.75} />
            {cartCount > 0 && (
              <span
                className={`absolute -top-0.5 -end-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums ${
                  scrolled
                    ? 'bg-[#648E9B] text-white'
                    : 'bg-[#1E1B18] text-[#F8F6F3]'
                }`}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
});
