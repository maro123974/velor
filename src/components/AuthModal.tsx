import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  MailCheck,
  Package,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  ALL_SIZES,
  EGYPT_CITIES,
  type Lang,
  type SizeCode,
} from '../data/products';
import { COPY } from '../data/translations';
import {
  getInitials,
  normalizeSupportedCity,
  validateMemberProfile,
  type ProfileFormErrors,
} from '../utils/storeLogic';
import { isAdminUser, type AuthUser, type UserProfileDoc } from '../lib/supabase';
import { VelorLogo } from './VelorLogo';

export type AuthTab = 'signin' | 'signup';

interface AuthFormErrors extends ProfileFormErrors {
  email?: string;
  password?: string;
  otpCode?: string;
}

interface AuthModalProps {
  open: boolean;
  initialTab?: AuthTab;
  lang: Lang;
  user: AuthUser | null;
  profile: UserProfileDoc | null;
  wishlistCount: number;
  ordersCount: number;
  busy: boolean;
  errorMessage: string;
  infoMessage?: string;
  onClose: () => void;
  onClearError: () => void;
  onEmailAuth: (
    mode: AuthTab,
    credentials: {
      email: string;
      password: string;
      signupPrefs?: {
        displayName: string;
        city: string;
        phone: string;
        preferredSize: SizeCode;
      };
    }
  ) => Promise<{ ok: boolean; needsOtp?: boolean }>;
  onVerifyOtp: (email: string, code: string) => Promise<boolean>;
  onResendOtp: (email: string) => Promise<boolean>;
  onSaveProfile: (fields: {
    displayName: string;
    city: string;
    phone: string;
    preferredSize: SizeCode;
  }) => Promise<boolean>;
  onSignOut: () => Promise<void>;
  onOpenOrders: () => void;
  onOpenAdmin?: () => void;
}

export function AuthModal({
  open,
  initialTab = 'signin',
  lang,
  user,
  profile,
  wishlistCount,
  ordersCount,
  busy,
  errorMessage,
  infoMessage,
  onClose,
  onClearError,
  onEmailAuth,
  onVerifyOtp,
  onResendOtp,
  onSaveProfile,
  onSignOut,
  onOpenOrders,
  onOpenAdmin,
}: AuthModalProps) {
  const t = COPY[lang];
  const isRtl = lang === 'ar';
  const cities = EGYPT_CITIES[lang];
  const isAdmin = isAdminUser(user);

  const [tab, setTab] = useState<AuthTab>(initialTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredSize, setPreferredSize] = useState<SizeCode>('M');
  const [fieldErrors, setFieldErrors] = useState<AuthFormErrors>({});
  const [savedToast, setSavedToast] = useState(false);

  // OTP Verification state
  const [otpEmail, setOtpEmail] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [otpResent, setOtpResent] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setFieldErrors({});
    setSavedToast(false);
    setOtpResent(false);
    onClearError();
    if (user) {
      setOtpEmail(null);
      setOtpCode('');
      setDisplayName(profile?.displayName || user.displayName || '');
      setCity(normalizeSupportedCity(profile?.city, lang));
      setPhone(profile?.phone || '');
      setPreferredSize(profile?.preferredSize || 'M');
    } else {
      setOtpEmail(null);
      setOtpCode('');
      setEmail('');
      setPassword('');
      setDisplayName('');
      setCity('');
      setPhone('');
      setPreferredSize('M');
    }
  }, [open, initialTab, user, profile, onClearError]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const handleEmailSignInSubmit = async (e: FormEvent) => {
    e.preventDefault();
    onClearError();
    const errs: AuthFormErrors = {};
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errs.email = t.authEmailRequired;
    }
    if (!password || password.length < 6) {
      errs.password = t.authPasswordMin;
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const result = await onEmailAuth('signin', { email: cleanEmail, password });
    if (result.needsOtp) {
      setOtpEmail(cleanEmail);
      setOtpCode('');
      setOtpResent(false);
    }
  };

  const handleSignUpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    onClearError();
    const profileErrs = validateMemberProfile({ displayName, phone }, lang, false, true);
    const errs: AuthFormErrors = { ...profileErrs };
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errs.email = t.authEmailRequired;
    }
    if (!password || password.length < 6) {
      errs.password = t.authPasswordMin;
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const signupPrefs = {
      displayName: displayName.trim(),
      city: city.trim(),
      phone: phone.trim(),
      preferredSize,
    };

    const result = await onEmailAuth('signup', {
      email: cleanEmail,
      password,
      signupPrefs,
    });
    if (result.ok && result.needsOtp) {
      setOtpEmail(cleanEmail);
      setOtpCode('');
      setOtpResent(false);
    }
  };

  const handleOtpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!otpEmail) return;
    onClearError();
    const cleanCode = otpCode.trim().replace(/\s+/g, '');
    if (cleanCode.length < 6) {
      setFieldErrors({ otpCode: t.authOtpInvalid });
      return;
    }
    setFieldErrors({});
    const ok = await onVerifyOtp(otpEmail, cleanCode);
    if (ok) {
      setOtpEmail(null);
      setOtpCode('');
    }
  };

  const handleResendCode = async () => {
    if (!otpEmail || busy) return;
    setOtpResent(false);
    const ok = await onResendOtp(otpEmail);
    if (ok) {
      setOtpResent(true);
    }
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateMemberProfile({ displayName, phone }, lang, true, true);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;
    const ok = await onSaveProfile({
      displayName: displayName.trim(),
      city: city.trim(),
      phone: phone.trim(),
      preferredSize,
    });
    if (ok) {
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 2400);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) onClose();
          }}
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#0A0C0E]/64 sm:p-5 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.985 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[460px] overflow-hidden rounded-t-[30px] sm:rounded-[30px] bg-[#F8F6F3] dark:bg-[#14171B] text-[#1E1B18] dark:text-[#F2EFEA] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.55)] border border-[#1E1B18]/8 dark:border-white/10"
          >
            {/* Dark obsidian editorial top strip */}
            <div className="relative flex items-center justify-between bg-[#0A0C0E] px-6 py-5 text-[#F2EFEA]">
              <VelorLogo variant="light" size="sm" />
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                aria-label={t.closeLabel}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#F2EFEA] hover:bg-white/20 transition-colors disabled:opacity-50"
              >
                <X className="h-4 w-4" strokeWidth={1.85} />
              </button>
            </div>

            {!user ? (
              otpEmail ? (
                /* Email OTP Verification Step — auto-signs in after verification */
                <div className="px-6 py-6 sm:px-7 sm:py-7 space-y-5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setOtpEmail(null);
                      setOtpCode('');
                      setFieldErrors({});
                      onClearError();
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5F5A54] dark:text-[#A7A198] hover:text-[#1E1B18] dark:hover:text-white transition-colors"
                  >
                    {isRtl ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />}
                    <span>{t.authBackLabel}</span>
                  </button>

                  <div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EFECE7] dark:bg-white/10 text-[#5B8796]">
                      <MailCheck className="h-6 w-6" strokeWidth={1.75} />
                    </div>
                    <h2
                      id="auth-modal-title"
                      className="font-editorial mt-4 text-[30px] font-normal leading-tight text-[#1E1B18] dark:text-[#F2EFEA]"
                    >
                      {t.authOtpTitle}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#5F5A54] dark:text-[#A7A198]">
                      {t.authOtpSubtitle(otpEmail)}
                    </p>
                  </div>

                  {errorMessage && (
                    <p
                      role="alert"
                      className="rounded-[14px] border border-[#A23B32]/25 bg-[#A23B32]/8 px-4 py-2.5 text-xs text-[#A23B32] dark:text-[#F09A92]"
                    >
                      {errorMessage}
                    </p>
                  )}

                  {(infoMessage || otpResent) && !errorMessage && (
                    <p
                      role="status"
                      className="rounded-[14px] border border-[#5B8796]/30 bg-[#5B8796]/10 px-4 py-2.5 text-xs text-[#2E5D6B] dark:text-[#8FB7C4]"
                    >
                      {otpResent ? t.authOtpResentSuccess : infoMessage}
                    </p>
                  )}

                  <form onSubmit={handleOtpSubmit} noValidate className="space-y-4">
                    <div>
                      <label
                        htmlFor="auth-otp-code"
                        className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1.5"
                      >
                        {t.authOtpCodeLabel}
                      </label>
                      <input
                        id="auth-otp-code"
                        type="text"
                        dir="ltr"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        autoFocus
                        maxLength={8}
                        placeholder={t.authOtpPlaceholder}
                        value={otpCode}
                        onChange={(e) => {
                          setOtpCode(e.target.value.replace(/[^\d]/g, ''));
                          if (fieldErrors.otpCode) {
                            setFieldErrors((f) => ({ ...f, otpCode: undefined }));
                          }
                        }}
                        className="h-12 w-full rounded-[14px] border border-[#1E1B18]/16 dark:border-white/16 bg-white dark:bg-[#1B1F25] px-4 text-center text-lg font-semibold tracking-[0.32em] tabular-nums text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-xs placeholder:font-normal placeholder:tracking-normal placeholder:text-[#918A81]"
                      />
                      {fieldErrors.otpCode && (
                        <p role="alert" className="mt-1 text-xs text-[#A23B32] dark:text-[#F09A92]">
                          {fieldErrors.otpCode}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={busy || !otpCode.trim()}
                      className="flex h-11 w-full items-center justify-center rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-6 text-sm font-medium text-[#F8F6F3] dark:text-[#111316] shadow-[0_12px_28px_-12px_rgba(0,0,0,0.45)] hover:bg-[#2F2A25] dark:hover:bg-white transition-colors disabled:opacity-60"
                    >
                      {busy ? t.authBusy : t.authOtpVerifyBtn}
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleResendCode()}
                      className="flex h-9 w-full items-center justify-center text-xs font-medium text-[#527E8C] dark:text-[#8FB7C4] hover:underline underline-offset-4 disabled:opacity-60"
                    >
                      {t.authOtpResendBtn}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="px-6 py-6 sm:px-7 sm:py-7">
                  {/* Sliding Sign In / Sign Up Segmented Switch */}
                  <div
                    role="tablist"
                    aria-label={t.accountLabel}
                    className="grid grid-cols-2 rounded-full bg-[#EAE5DF] dark:bg-[#1E2228] p-1"
                  >
                    {(
                      [
                        { id: 'signin', label: t.signInBtn },
                        { id: 'signup', label: t.signUpBtn },
                      ] as const
                    ).map((item) => {
                      const active = tab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setTab(item.id);
                            setFieldErrors({});
                            onClearError();
                          }}
                          className={`relative h-10 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'text-[#F8F6F3] dark:text-[#111316]'
                              : 'text-[#524C46] dark:text-[#A9A39A] hover:text-[#1E1B18] dark:hover:text-white'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="auth-tab-pill"
                              transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                              className="absolute inset-0 rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {tab === 'signin' ? (
                    <div className="mt-6">
                      <h2
                        id="auth-modal-title"
                        className="font-editorial text-[32px] font-normal leading-tight text-[#1E1B18] dark:text-[#F2EFEA]"
                      >
                        {t.authWelcomeBack}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#5F5A54] dark:text-[#A7A198]">
                        {t.authWelcomeSub}
                      </p>

                      {errorMessage && (
                        <p
                          role="alert"
                          className="mt-4 rounded-[14px] border border-[#A23B32]/25 bg-[#A23B32]/8 px-4 py-2.5 text-xs text-[#A23B32] dark:text-[#F09A92]"
                        >
                          {errorMessage}
                        </p>
                      )}

                      {infoMessage && (
                        <p
                          role="status"
                          className="mt-4 rounded-[14px] border border-[#5B8796]/30 bg-[#5B8796]/10 px-4 py-2.5 text-xs text-[#2E5D6B] dark:text-[#8FB7C4]"
                        >
                          {infoMessage}
                        </p>
                      )}

                      <form onSubmit={handleEmailSignInSubmit} noValidate className="mt-5 space-y-3.5">
                        <div>
                          <label
                            htmlFor="signin-email"
                            className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                          >
                            {t.authEmailLabel}
                          </label>
                          <input
                            id="signin-email"
                            type="email"
                            dir="ltr"
                            required
                            autoComplete="email"
                            placeholder="name@example.com"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (fieldErrors.email) {
                                setFieldErrors((f) => ({ ...f, email: undefined }));
                              }
                            }}
                            className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm text-start text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#918A81]"
                          />
                          {fieldErrors.email && (
                            <p role="alert" className="mt-1 text-xs text-[#A23B32] dark:text-[#F09A92]">
                              {fieldErrors.email}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="signin-password"
                            className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                          >
                            {t.authPasswordLabel}
                          </label>
                          <input
                            id="signin-password"
                            type="password"
                            dir="ltr"
                            required
                            minLength={6}
                            autoComplete="current-password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (fieldErrors.password) {
                                setFieldErrors((f) => ({ ...f, password: undefined }));
                              }
                            }}
                            className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm text-start text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#918A81]"
                          />
                          {fieldErrors.password && (
                            <p role="alert" className="mt-1 text-xs text-[#A23B32] dark:text-[#F09A92]">
                              {fieldErrors.password}
                            </p>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={busy}
                          className="flex h-11 w-full items-center justify-center rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-6 text-sm font-medium text-[#F8F6F3] dark:text-[#111316] shadow-[0_12px_28px_-12px_rgba(0,0,0,0.45)] hover:bg-[#2F2A25] dark:hover:bg-white transition-colors disabled:opacity-60"
                        >
                          {busy ? t.authBusy : t.authEmailSignInBtn}
                        </button>
                      </form>

                      <div className="mt-5 flex items-start gap-2.5 border-t border-[#1E1B18]/10 dark:border-white/10 pt-4 text-xs text-[#6B655E] dark:text-[#989289]">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-[#5B8796] mt-0.5" />
                        <p className="leading-relaxed">{t.authSyncNote}</p>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSignUpSubmit} noValidate className="mt-6 space-y-4">
                      <div>
                        <h2
                          id="auth-modal-title"
                          className="font-editorial text-[30px] font-normal leading-tight text-[#1E1B18] dark:text-[#F2EFEA]"
                        >
                          {t.authCreateTitle}
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#5F5A54] dark:text-[#A7A198]">
                          {t.authCreateSub}
                        </p>
                      </div>

                      <div className="space-y-3 pt-1">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor="signup-email"
                              className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                            >
                              {t.authEmailLabel}
                            </label>
                            <input
                              id="signup-email"
                              type="email"
                              dir="ltr"
                              required
                              autoComplete="email"
                              placeholder="name@example.com"
                              value={email}
                              onChange={(e) => {
                                setEmail(e.target.value);
                                if (fieldErrors.email) {
                                  setFieldErrors((f) => ({ ...f, email: undefined }));
                                }
                              }}
                              className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm text-start text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#918A81]"
                            />
                            {fieldErrors.email && (
                              <p role="alert" className="mt-1 text-xs text-[#A23B32] dark:text-[#F09A92]">
                                {fieldErrors.email}
                              </p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="signup-password"
                              className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                            >
                              {t.authPasswordLabel}
                            </label>
                            <input
                              id="signup-password"
                              type="password"
                              dir="ltr"
                              required
                              minLength={6}
                              autoComplete="new-password"
                              placeholder="••••••••"
                              value={password}
                              onChange={(e) => {
                                setPassword(e.target.value);
                                if (fieldErrors.password) {
                                  setFieldErrors((f) => ({ ...f, password: undefined }));
                                }
                              }}
                              className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm text-start text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#918A81]"
                            />
                            {fieldErrors.password && (
                              <p role="alert" className="mt-1 text-xs text-[#A23B32] dark:text-[#F09A92]">
                                {fieldErrors.password}
                              </p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="signup-name"
                            className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                          >
                            {t.authDisplayName}
                          </label>
                          <input
                            id="signup-name"
                            type="text"
                            maxLength={80}
                            placeholder={t.authOptionalHint}
                            value={displayName}
                            onChange={(e) => {
                              setDisplayName(e.target.value);
                              if (fieldErrors.displayName)
                                setFieldErrors((f) => ({ ...f, displayName: undefined }));
                            }}
                            className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#918A81]"
                          />
                          {fieldErrors.displayName && (
                            <p role="alert" className="mt-1 text-xs text-[#A23B32] dark:text-[#F09A92]">
                              {fieldErrors.displayName}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor="signup-city"
                              className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                            >
                              {t.fieldCity}
                            </label>
                            <div className="relative">
                              <select
                                id="signup-city"
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                className="h-10 w-full appearance-none rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] ps-3.5 pe-8 text-sm text-[#1E1B18] dark:text-[#F2EFEA]"
                              >
                                <option value="">
                                  {lang === 'ar' ? 'اختياري...' : 'Optional...'}
                                </option>
                                {cities.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B655E]" />
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="signup-phone"
                              className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                            >
                              {t.fieldPhone}
                            </label>
                            <input
                              id="signup-phone"
                              type="tel"
                              dir="ltr"
                              required
                              maxLength={24}
                              placeholder="+20 100 000 0000"
                              value={phone}
                              onChange={(e) => {
                                setPhone(e.target.value);
                                if (fieldErrors.phone)
                                  setFieldErrors((f) => ({ ...f, phone: undefined }));
                              }}
                              className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm tabular-nums text-[#1E1B18] dark:text-[#F2EFEA] text-start placeholder:text-[#918A81]"
                            />
                            {fieldErrors.phone && (
                              <p role="alert" className="mt-1 text-xs text-[#A23B32] dark:text-[#F09A92]">
                                {fieldErrors.phone}
                              </p>
                            )}
                          </div>
                        </div>

                        <div>
                          <span className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1.5">
                            {t.authPreferredSize}
                          </span>
                          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.authPreferredSize}>
                            {ALL_SIZES.map((sz) => {
                              const active = preferredSize === sz;
                              return (
                                <button
                                  key={sz}
                                  type="button"
                                  onClick={() => setPreferredSize(sz)}
                                  aria-pressed={active}
                                  className={`h-9 min-w-[48px] rounded-full px-3 text-xs font-medium tabular-nums transition-colors ${
                                    active
                                      ? 'bg-[#1E1B18] dark:bg-[#F2EFEA] text-[#F8F6F3] dark:text-[#111316]'
                                      : 'bg-white dark:bg-[#1B1F25] text-[#4B4640] dark:text-[#C5BFB6] border border-[#1E1B18]/12 dark:border-white/12'
                                  }`}
                                >
                                  {sz}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {errorMessage && (
                        <p
                          role="alert"
                          className="rounded-[14px] border border-[#A23B32]/25 bg-[#A23B32]/8 px-4 py-2.5 text-xs text-[#A23B32] dark:text-[#F09A92]"
                        >
                          {errorMessage}
                        </p>
                      )}

                      {infoMessage && (
                        <p
                          role="status"
                          className="rounded-[14px] border border-[#5B8796]/30 bg-[#5B8796]/10 px-4 py-2.5 text-xs text-[#2E5D6B] dark:text-[#8FB7C4]"
                        >
                          {infoMessage}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={busy}
                        className="flex h-11 w-full items-center justify-center rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-6 text-sm font-medium text-[#F8F6F3] dark:text-[#111316] hover:bg-[#2F2A25] dark:hover:bg-white transition-colors disabled:opacity-60"
                      >
                        <span>{busy ? t.authBusy : t.authEmailSignUpBtn}</span>
                      </button>

                      <p className="text-[11px] leading-relaxed text-[#6B655E] dark:text-[#989289] text-center">
                        {t.authSyncNote}
                      </p>
                    </form>
                  )}
                </div>
              )
            ) : (
              /* Signed-in Member Account Panel */
              <div className="px-6 py-6 sm:px-7 sm:py-7 space-y-5">
                <div className="flex items-center gap-3.5 border-b border-[#1E1B18]/10 dark:border-white/10 pb-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] text-sm font-semibold text-[#F8F6F3] dark:text-[#111316]">
                    {getInitials(profile?.displayName || user.displayName || user.email)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2
                      id="auth-modal-title"
                      className="truncate text-base font-semibold text-[#1E1B18] dark:text-[#F2EFEA]"
                    >
                      {profile?.displayName || user.displayName || 'VELOR Member'}
                    </h2>
                    <p dir="ltr" className="truncate text-xs text-[#6B655E] dark:text-[#9B958C] text-start">
                      {user.email}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#4E7B89] dark:text-[#8FB7C4]">
                      {t.authVerifiedLabel} · {t.authSyncedTag}
                    </p>
                  </div>
                </div>

                {/* Quick unboxed member counts */}
                <div className="grid grid-cols-3 gap-3 text-center border-b border-[#1E1B18]/10 dark:border-white/10 pb-4">
                  <div>
                    <span className="block text-lg font-semibold tabular-nums">
                      {wishlistCount}
                    </span>
                    <span className="text-[11px] text-[#6B655E] dark:text-[#9B958C]">
                      {t.wishlistLabel}
                    </span>
                  </div>
                  <div>
                    <span className="block text-lg font-semibold tabular-nums">
                      {ordersCount}
                    </span>
                    <span className="text-[11px] text-[#6B655E] dark:text-[#9B958C]">
                      {t.ordersHistoryBtn}
                    </span>
                  </div>
                  <div>
                    <span className="block text-lg font-semibold tabular-nums">
                      {preferredSize}
                    </span>
                    <span className="text-[11px] text-[#6B655E] dark:text-[#9B958C]">
                      {t.sizeLabel}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleProfileSave} noValidate className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="profile-name"
                      className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                    >
                      {t.authDisplayName}
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      required
                      maxLength={80}
                      value={displayName}
                      onChange={(e) => {
                        setDisplayName(e.target.value);
                        if (fieldErrors.displayName)
                          setFieldErrors((f) => ({ ...f, displayName: undefined }));
                      }}
                      className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm text-[#1E1B18] dark:text-[#F2EFEA]"
                    />
                    {fieldErrors.displayName && (
                      <p role="alert" className="mt-1 text-xs text-[#A23B32] dark:text-[#F09A92]">
                        {fieldErrors.displayName}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="profile-city"
                        className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                      >
                        {t.fieldCity}
                      </label>
                      <div className="relative">
                        <select
                          id="profile-city"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="h-10 w-full appearance-none rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] ps-3.5 pe-8 text-sm text-[#1E1B18] dark:text-[#F2EFEA]"
                        >
                          <option value="">{lang === 'ar' ? 'اختر...' : 'Select...'}</option>
                          {cities.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B655E]" />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="profile-phone"
                        className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                      >
                        {t.fieldPhone}
                      </label>
                      <input
                        id="profile-phone"
                        type="tel"
                        dir="ltr"
                        required
                        maxLength={24}
                        placeholder="+20 100 000 0000"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (fieldErrors.phone)
                            setFieldErrors((f) => ({ ...f, phone: undefined }));
                        }}
                        className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm tabular-nums text-[#1E1B18] dark:text-[#F2EFEA] text-start"
                      />
                      {fieldErrors.phone && (
                        <p role="alert" className="mt-1 text-xs text-[#A23B32] dark:text-[#F09A92]">
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1.5">
                      {t.authPreferredSize}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_SIZES.map((sz) => {
                        const active = preferredSize === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setPreferredSize(sz)}
                            aria-pressed={active}
                            className={`h-9 min-w-[48px] rounded-full px-3 text-xs font-medium tabular-nums transition-colors ${
                              active
                                ? 'bg-[#1E1B18] dark:bg-[#F2EFEA] text-[#F8F6F3] dark:text-[#111316]'
                                : 'bg-white dark:bg-[#1B1F25] text-[#4B4640] dark:text-[#C5BFB6] border border-[#1E1B18]/12 dark:border-white/12'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {errorMessage && (
                    <p
                      role="alert"
                      className="rounded-[14px] border border-[#A23B32]/25 bg-[#A23B32]/8 px-3.5 py-2 text-xs text-[#A23B32] dark:text-[#F09A92]"
                    >
                      {errorMessage}
                    </p>
                  )}

                  {savedToast && (
                    <p
                      role="status"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B6B7A] dark:text-[#8FB7C4]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {t.authSavedSuccess}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="flex h-11 w-full items-center justify-center rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] text-sm font-medium text-[#F8F6F3] dark:text-[#111316] hover:bg-[#2F2A25] dark:hover:bg-white transition-colors disabled:opacity-60"
                  >
                    {t.authSaveProfile}
                  </button>
                </form>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E1B18]/10 dark:border-white/10 pt-4">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenOrders();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#426A78] dark:text-[#8FB7C4] hover:underline underline-offset-4"
                    >
                      <Package className="h-3.5 w-3.5" />
                      <span>{t.authViewOrders}</span>
                    </button>

                    {isAdmin && onOpenAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAdmin();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-3 py-1 text-xs font-medium text-[#F8F6F3] dark:text-[#111316] hover:opacity-90 transition-opacity"
                      >
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        <span>{t.adminLinkLabel}</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={onSignOut}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B655E] dark:text-[#A9A39A] hover:text-[#A23B32] dark:hover:text-[#F09A92] transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{t.signOutBtn}</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
