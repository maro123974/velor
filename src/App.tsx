import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Heart, LayoutDashboard, X } from 'lucide-react';
import {
  CATEGORIES,
  PRODUCTS,
  type CategoryId,
  type CollectionHeroConfig,
  type Lang,
  type Product,
  type SizeCode,
  type SortOption,
} from './data/products';
import { COPY } from './data/translations';
import {
  addToCart,
  applyProductRatings,
  calculateCartTotals,
  filterAndSortProducts,
  normalizePhoneDigits,
  removeFromCart,
  toggleWishlistId,
  updateCartQuantity,
  type CartItem,
  type OrderRecord,
  type ProductReview,
} from './utils/storeLogic';
import { useDisplayRefreshRate, useSkyMode } from './utils/refreshRate';
import {
  checkFirstOrderPromoEligible,
  checkPhoneAvailable,
  ensureUserProfile,
  fetchCollectionHeroConfig,
  fetchProductReviews,
  fetchStorefrontProducts,
  fetchUserOrders,
  isAdminUser,
  isSupabaseConfigured,
  readLocalCollectionHero,
  resendSignupOtp,
  saveOrderToSupabase,
  signInWithEmailPassword,
  signOutUser,
  signUpWithEmailPassword,
  submitProductReview,
  subscribeToAuth,
  syncUserPreferences,
  syncUserWishlist,
  updateUserProfileFields,
  verifyEmailOtpCode,
  type AuthUser,
  type ThemeMode,
  type UserProfileDoc,
} from './lib/supabase';
import { TrainHeroSection } from './components/TrainHeroSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductCard } from './components/ProductCard';
import { Footer } from './components/Footer';
import type { DrawerView } from './components/CartDrawer';
import type { AuthTab } from './components/AuthModal';

const ProductDetailModal = lazy(() =>
  import('./components/ProductDetailModal').then((m) => ({ default: m.ProductDetailModal }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const SearchModal = lazy(() =>
  import('./components/SearchModal').then((m) => ({ default: m.SearchModal }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const AdminPage = lazy(() =>
  import('./components/AdminPage').then((m) => ({ default: m.AdminPage }))
);

const STORAGE_KEYS = {
  cart: 'velor_cart_v1',
  wishlist: 'velor_wishlist_v1',
  orders: 'velor_orders_v1',
  reviews: 'velor_reviews_v1',
  promo: 'velor_promo_v1',
  lang: 'velor_lang_v1',
  theme: 'velor_theme_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function mergeOrdersByNumber(cloud: OrderRecord[], local: OrderRecord[]): OrderRecord[] {
  const seen = new Set<string>();
  const out: OrderRecord[] = [];
  for (const ord of [...cloud, ...local]) {
    if (seen.has(ord.orderNumber)) continue;
    seen.add(ord.orderNumber);
    out.push(ord);
  }
  return out;
}

function mergeReviewsMap(
  remote: Record<string, ProductReview[]>,
  local: Record<string, ProductReview[]>
): Record<string, ProductReview[]> {
  const merged: Record<string, ProductReview[]> = {};
  const keys = new Set([...Object.keys(remote), ...Object.keys(local)]);
  for (const productId of keys) {
    const combined = [...(remote[productId] ?? []), ...(local[productId] ?? [])];
    const seen = new Set<string>();
    const deduped: ProductReview[] = [];
    for (const rev of combined) {
      if (seen.has(rev.id)) continue;
      seen.add(rev.id);
      deduped.push(rev);
    }
    if (deduped.length > 0) {
      merged[productId] = deduped.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  }
  return merged;
}

function syncCartWithCatalog(items: CartItem[], catalog: Product[] = PRODUCTS): CartItem[] {
  if (!Array.isArray(items)) return [];
  const byId = new Map(catalog.map((p) => [p.id, p]));
  return items.map((item) => {
    const product = byId.get(item.productId);
    if (!product) return item;
    return {
      ...item,
      name: product.name,
      image: product.image,
      imagePosition: product.imagePosition,
      unitPriceEgp: product.priceEgp,
      unitPriceUsd: product.priceUsd,
    };
  });
}

function isAdminRoutePath(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin';
}

export default function App() {
  const motionProfile = useDisplayRefreshRate();
  const skyMode = useSkyMode();

  const [lang, setLang] = useState<Lang>(() => {
    const saved = readStorage<Lang>(STORAGE_KEYS.lang, 'ar');
    return saved === 'en' ? 'en' : 'ar';
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = readStorage<ThemeMode>(STORAGE_KEYS.theme, 'light');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => isAdminRoutePath());
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [collectionHero, setCollectionHero] = useState<CollectionHeroConfig>(() =>
    readLocalCollectionHero()
  );
  const [reviewsByProduct, setReviewsByProduct] = useState<Record<string, ProductReview[]>>(() =>
    readStorage<Record<string, ProductReview[]>>(STORAGE_KEYS.reviews, {})
  );

  const [category, setCategory] = useState<CategoryId>('all');
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartView, setCartView] = useState<DrawerView>('bag');

  // Supabase Auth + Member Profile state
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<AuthTab>('signin');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authInfo, setAuthInfo] = useState('');
  const pendingSignupPrefsRef = useRef<{
    displayName: string;
    city: string;
    phone: string;
    preferredSize: SizeCode;
  } | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    syncCartWithCatalog(readStorage<CartItem[]>(STORAGE_KEYS.cart, []))
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_KEYS.orders, [])
  );
  const [promoCode, setPromoCode] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.promo, null)
  );

  // Refs for latest local values inside auth listener without re-subscribing
  const latestWishlistRef = useRef(wishlistIds);
  const latestThemeRef = useRef(theme);
  const latestLangRef = useRef(lang);
  latestWishlistRef.current = wishlistIds;
  latestThemeRef.current = theme;
  latestLangRef.current = lang;

  // Sync HTML dir, lang, and title cleanly
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'ar'
        ? 'VELOR — بناطيل فاخرة'
        : 'VELOR — Luxury Pants';
    try {
      window.localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
    } catch {
      // Ignore storage quota errors
    }
  }, [lang]);

  // Sync Tailwind v4 dark class & persist theme preference
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  // Sync browser /admin route with popstate
  useEffect(() => {
    const onPopState = () => setIsAdminRoute(isAdminRoutePath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((path: '/' | '/admin') => {
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
      window.scrollTo({ top: 0 });
    }
    setIsAdminRoute(path === '/admin');
  }, []);

  const refreshCatalog = useCallback(async () => {
    const [{ products }, remoteReviews, heroCfg] = await Promise.all([
      fetchStorefrontProducts(),
      fetchProductReviews(),
      fetchCollectionHeroConfig(),
    ]);
    setCatalogProducts(products);
    setCollectionHero(heroCfg);
    setCartItems((prev) => syncCartWithCatalog(prev, products));
    if (Object.keys(remoteReviews).length > 0) {
      setReviewsByProduct((prev) => mergeReviewsMap(remoteReviews, prev));
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  // Subscribe to Supabase Authentication state & load cloud profile/orders
  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setProfile(null);
        return;
      }

      const pendingPrefs = pendingSignupPrefsRef.current;
      pendingSignupPrefsRef.current = null;

      try {
        const docProfile = await ensureUserProfile(nextUser, {
          displayName: pendingPrefs?.displayName,
          city: pendingPrefs?.city,
          phone: pendingPrefs?.phone,
          preferredSize: pendingPrefs?.preferredSize,
          wishlistIds: latestWishlistRef.current,
          theme: latestThemeRef.current,
          lang: latestLangRef.current,
        });
        setProfile(docProfile);
        if (docProfile.wishlistIds.length > 0) {
          setWishlistIds((prev) =>
            Array.from(new Set([...docProfile.wishlistIds, ...prev]))
          );
        }
        const cloudOrders = await fetchUserOrders(nextUser.uid);
        if (cloudOrders.length > 0) {
          setOrders((prev) => mergeOrdersByNumber(cloudOrders, prev));
        }
      } catch {
        // Keep local state intact if profile/orders sync fails
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviewsByProduct));
    } catch {
      // ignore
    }
  }, [reviewsByProduct]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.promo, JSON.stringify(promoCode));
    } catch {
      // ignore
    }
  }, [promoCode]);

  const t = COPY[lang];

  const effectiveProducts = useMemo(
    () => applyProductRatings(catalogProducts, reviewsByProduct),
    [catalogProducts, reviewsByProduct]
  );

  const selectedProduct = useMemo(
    () => effectiveProducts.find((p) => p.id === selectedProductId) ?? null,
    [effectiveProducts, selectedProductId]
  );

  const handleSelectProduct = useCallback((product: Product) => {
    setSelectedProductId(product.id);
  }, []);

  const hasPriorOrder = useMemo(
    () => orders.some((o) => o.status !== 'cancelled'),
    [orders]
  );

  useEffect(() => {
    if (hasPriorOrder && promoCode) {
      setPromoCode(null);
    }
  }, [hasPriorOrder, promoCode]);

  const totals = useMemo(
    () => calculateCartTotals(cartItems, promoCode, hasPriorOrder),
    [cartItems, promoCode, hasPriorOrder]
  );

  const visibleProducts = useMemo(
    () =>
      filterAndSortProducts(effectiveProducts, {
        category,
        query: searchQuery,
        sortBy,
        wishlistIds,
        onlyWishlist,
      }),
    [effectiveProducts, category, searchQuery, sortBy, wishlistIds, onlyWishlist]
  );

  const handleToggleLang = useCallback(() => {
    setLang((prev) => {
      const next: Lang = prev === 'ar' ? 'en' : 'ar';
      if (user) {
        void syncUserPreferences(user.uid, latestThemeRef.current, next).catch(() => {});
      }
      return next;
    });
  }, [user]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      if (user) {
        void syncUserPreferences(user.uid, next, latestLangRef.current).catch(() => {});
      }
      return next;
    });
  }, [user]);

  const handleToggleFavorite = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const next = toggleWishlistId(prev, productId);
        if (user) {
          void syncUserWishlist(user.uid, next).catch(() => {});
        }
        return next;
      });
    },
    [user]
  );

  const handleAddToCart = useCallback(
    (product: Product, size: SizeCode, colorId: string) => {
      setCartItems((prev) => addToCart(prev, product, size, colorId));
      setSelectedProductId(null);
      setCartView('bag');
      setCartOpen(true);
    },
    []
  );

  const handleSubmitReview = useCallback(
    async (
      productId: string,
      stars: number,
      reviewerName: string,
      comment: string
    ) => {
      const fallbackName =
        reviewerName ||
        profile?.displayName ||
        user?.displayName ||
        (latestLangRef.current === 'ar' ? 'عميل VELOR' : 'VELOR Customer');
      const saved = await submitProductReview({
        productId,
        stars,
        reviewerName: fallbackName,
        comment,
        userId: user?.uid ?? null,
      });
      setReviewsByProduct((prev) => ({
        ...prev,
        [productId]: [saved, ...(prev[productId] ?? []).filter((r) => r.id !== saved.id)],
      }));
    },
    [profile, user]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCartItems((prev) => updateCartQuantity(prev, key, delta));
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCartItems((prev) => removeFromCart(prev, key));
  }, []);

  const handleOrderPlaced = useCallback(
    (order: OrderRecord) => {
      setOrders((prev) => [order, ...prev]);
      setCartItems([]);
      setPromoCode(null);
      void saveOrderToSupabase(order, user?.uid ?? null).catch(() => {
        // Local order copy remains intact if offline
      });
    },
    [user]
  );

  const handleVerifyPromoBeforeOrder = useCallback(
    async (phone: string, _code: string): Promise<boolean> => {
      if (hasPriorOrder) return false;
      const normalizedPhone = normalizePhoneDigits(phone);
      if (
        normalizedPhone &&
        orders.some(
          (o) =>
            o.status !== 'cancelled' &&
            normalizePhoneDigits(o.customer.phone) === normalizedPhone
        )
      ) {
        return false;
      }
      return checkFirstOrderPromoEligible(phone);
    },
    [hasPriorOrder, orders]
  );

  const handleClearAuthError = useCallback(() => {
    setAuthError('');
    setAuthInfo('');
  }, []);

  const handleEmailAuth = useCallback(
    async (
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
    ): Promise<{ ok: boolean; needsOtp?: boolean }> => {
      if (!isSupabaseConfigured) {
        setAuthError(COPY[latestLangRef.current].authConfigMissing);
        return { ok: false };
      }
      setAuthBusy(true);
      setAuthError('');
      setAuthInfo('');
      pendingSignupPrefsRef.current = credentials.signupPrefs ?? null;
      try {
        if (mode === 'signin') {
          await signInWithEmailPassword(credentials.email, credentials.password);
          return { ok: true };
        }
        const phone = credentials.signupPrefs?.phone ?? '';
        const phoneAvailable = await checkPhoneAvailable(phone);
        if (!phoneAvailable) {
          pendingSignupPrefsRef.current = null;
          setAuthError(COPY[latestLangRef.current].authPhoneExists);
          return { ok: false };
        }
        const { needsEmailConfirmation } = await signUpWithEmailPassword(
          credentials.email,
          credentials.password,
          credentials.signupPrefs
        );
        if (needsEmailConfirmation) {
          setAuthInfo(COPY[latestLangRef.current].authCheckEmailConfirm);
          return { ok: true, needsOtp: true };
        }
        return { ok: true, needsOtp: false };
      } catch (err) {
        const msg = err instanceof Error ? err.message.toLowerCase() : '';
        if (msg.includes('not confirmed') || msg.includes('confirm')) {
          try {
            await resendSignupOtp(credentials.email);
          } catch {
            // Even if resend rate-limits, allow user to enter previously received code
          }
          setAuthInfo(COPY[latestLangRef.current].authCheckEmailConfirm);
          return { ok: false, needsOtp: true };
        }
        pendingSignupPrefsRef.current = null;
        if (err instanceof Error && err.message === 'PHONE_ALREADY_REGISTERED') {
          setAuthError(COPY[latestLangRef.current].authPhoneExists);
        } else if (err instanceof Error && err.message === 'EMAIL_ALREADY_REGISTERED') {
          setAuthError(COPY[latestLangRef.current].authEmailExists);
        } else if (msg.includes('invalid login') || msg.includes('invalid credentials')) {
          setAuthError(COPY[latestLangRef.current].authInvalidCreds);
        } else {
          setAuthError(COPY[latestLangRef.current].authGenericError);
        }
        return { ok: false };
      } finally {
        setAuthBusy(false);
      }
    },
    []
  );

  const handleVerifyOtp = useCallback(async (email: string, code: string): Promise<boolean> => {
    if (!isSupabaseConfigured) {
      setAuthError(COPY[latestLangRef.current].authConfigMissing);
      return false;
    }
    setAuthBusy(true);
    setAuthError('');
    setAuthInfo('');
    try {
      await verifyEmailOtpCode(email, code);
      setAuthModalOpen(false);
      return true;
    } catch {
      setAuthError(COPY[latestLangRef.current].authOtpInvalid);
      return false;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleResendOtp = useCallback(async (email: string): Promise<boolean> => {
    if (!isSupabaseConfigured) {
      setAuthError(COPY[latestLangRef.current].authConfigMissing);
      return false;
    }
    setAuthBusy(true);
    setAuthError('');
    try {
      await resendSignupOtp(email);
      return true;
    } catch {
      setAuthError(COPY[latestLangRef.current].authGenericError);
      return false;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleSaveProfile = useCallback(
    async (fields: {
      displayName: string;
      city: string;
      phone: string;
      preferredSize: SizeCode;
    }): Promise<boolean> => {
      if (!user) return false;
      setAuthBusy(true);
      setAuthError('');
      try {
        await updateUserProfileFields(user.uid, {
          ...fields,
          photoUrl: user.photoURL ?? profile?.photoUrl ?? '',
        });
        setProfile((prev) =>
          prev
            ? { ...prev, ...fields }
            : {
                ownerId: user.uid,
                email: user.email ?? '',
                photoUrl: user.photoURL ?? '',
                wishlistIds: latestWishlistRef.current,
                theme: latestThemeRef.current,
                lang: latestLangRef.current,
                ...fields,
              }
        );
        return true;
      } catch (err) {
        if (err instanceof Error && err.message === 'PHONE_ALREADY_REGISTERED') {
          setAuthError(COPY[latestLangRef.current].authPhoneExists);
        } else {
          setAuthError(COPY[latestLangRef.current].authGenericError);
        }
        return false;
      } finally {
        setAuthBusy(false);
      }
    },
    [user, profile]
  );

  const handleSignOut = useCallback(async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      await signOutUser();
      setAuthModalOpen(false);
    } catch {
      setAuthError(COPY[latestLangRef.current].authGenericError);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleOpenAuth = useCallback((tab: AuthTab = 'signin') => {
    setAuthInitialTab(tab);
    setAuthError('');
    setAuthModalOpen(true);
  }, []);

  const handleExploreCampaign = useCallback(() => {
    const el = document.getElementById('campaign');
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleExplore = useCallback(() => {
    const el = document.getElementById('collection');
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleOpenSearch = useCallback(() => setSearchOpen(true), []);
  const handleCloseSearch = useCallback(() => setSearchOpen(false), []);
  const handleOpenBag = useCallback(() => {
    setCartView('bag');
    setCartOpen(true);
  }, []);
  const handleOpenOrders = useCallback(() => {
    setCartView('orders');
    setCartOpen(true);
  }, []);
  const handleCloseCart = useCallback(() => setCartOpen(false), []);
  const handleOpenSignIn = useCallback(() => handleOpenAuth('signin'), [handleOpenAuth]);
  const handleCloseAuth = useCallback(() => setAuthModalOpen(false), []);
  const handleCloseProduct = useCallback(() => setSelectedProductId(null), []);

  const handleResetFilters = useCallback(() => {
    setCategory('all');
    setOnlyWishlist(false);
    setSearchQuery('');
    setSortBy('featured');
  }, []);

  const hasActiveFilter = category !== 'all' || onlyWishlist || searchQuery.trim().length > 0;
  const signatureProduct = useMemo(
    () => effectiveProducts.find((p) => p.isSignature) ?? effectiveProducts[0] ?? PRODUCTS[0],
    [effectiveProducts]
  );
  const handleOpenSignature = useCallback(
    () => setSelectedProductId(signatureProduct.id),
    [signatureProduct]
  );
  const effectiveSizeHint = profile?.preferredSize;
  const adminAuthorized = isAdminUser(user);

  const prefillCustomer = useMemo(() => {
    if (!user && !profile) return undefined;
    return {
      fullName: profile?.displayName || user?.displayName || '',
      phone: profile?.phone || '',
      city: profile?.city || '',
    };
  }, [user, profile]);

  if (isAdminRoute) {
    return (
      <Suspense fallback={null}>
        <AdminPage
          lang={lang}
          theme={theme}
          user={user}
          onToggleLang={handleToggleLang}
          onToggleTheme={handleToggleTheme}
          onNavigateStore={() => navigateTo('/')}
          onProductsUpdated={() => void refreshCatalog()}
          onCollectionHeroUpdated={setCollectionHero}
        />
      </Suspense>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F8F6F3] dark:bg-[#0D0F12] text-[#1E1B18] dark:text-[#F2EFEA]"
      data-theme={theme}
    >
      {/* Sticky 3-zone minimalist floating header */}
      <Header
        lang={lang}
        theme={theme}
        cartCount={totals.itemCount}
        user={user}
        displayName={profile?.displayName}
        isAdmin={adminAuthorized}
        onOpenSearch={handleOpenSearch}
        onOpenCart={handleOpenBag}
        onOpenAuth={handleOpenSignIn}
        onOpenAdmin={() => navigateTo('/admin')}
        onToggleLang={handleToggleLang}
        onToggleTheme={handleToggleTheme}
      />

      {/* Side-docked Admin Dashboard shortcut visible exclusively to authorized admins */}
      {adminAuthorized && (
        <a
          href="/admin"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('/admin');
          }}
          aria-label={t.adminLinkLabel}
          className="fixed top-1/2 -translate-y-1/2 end-0 z-30 inline-flex items-center gap-2 rounded-s-full border border-e-0 border-[#1E1B18]/15 dark:border-white/15 bg-[#0A0C0E]/92 dark:bg-[#F2EFEA]/95 ps-3.5 pe-3 py-2.5 text-xs font-medium text-[#F2EFEA] dark:text-[#0A0C0E] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.45)] backdrop-blur-md hover:pe-4 transition-all"
        >
          <LayoutDashboard className="h-4 w-4 shrink-0 text-[#8EB4C0] dark:text-[#4E7B89]" />
          <span className="hidden sm:inline whitespace-nowrap">{t.adminLinkLabel}</span>
        </a>
      )}

      <main>
        {/* Empty luxury alpine train window opening hero synced to native display Hz & real local day/night */}
        <TrainHeroSection
          lang={lang}
          skyMode={skyMode}
          renderScale={motionProfile.renderScale}
          pausedExternal={Boolean(selectedProduct || cartOpen || searchOpen || authModalOpen)}
          onExplore={handleExploreCampaign}
        />

        {/* Sunlit cerulean sky & white limestone "The Collection" campaign showcase */}
        <HeroSection
          lang={lang}
          heroConfig={collectionHero}
          onExplore={handleExplore}
          onOpenSignature={handleOpenSignature}
        />

        {/* Featured Pants Collection */}
        <section
          id="collection"
          aria-labelledby="collection-heading"
          className="perf-section scroll-mt-20 sm:scroll-mt-24 mx-auto max-w-[1280px] px-4 sm:px-8 pt-9 sm:pt-16 pb-16 sm:pb-24"
        >
          {/* Section title + View all row */}
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="collection-heading"
              className="font-editorial text-[32px] sm:text-[42px] font-normal leading-tight text-[#1E1B18] dark:text-[#F2EFEA]"
            >
              {onlyWishlist ? t.showingSaved : t.trendingTitle}
            </h2>

            <button
              type="button"
              onClick={handleResetFilters}
              className="text-sm font-medium text-[#3F3A35] dark:text-[#C5BFB6] hover:text-[#1E1B18] dark:hover:text-white underline-offset-4 hover:underline whitespace-nowrap shrink-0"
            >
              {hasActiveFilter ? t.clearFilters : t.viewAll}
            </button>
          </div>

          {/* Interactive rounded pill category filter bar + saved filter + sort */}
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label={t.navCollection}
              className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
            >
              {CATEGORIES.map((cat) => {
                const active = !onlyWishlist && category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setOnlyWishlist(false);
                      setCategory(cat.id);
                    }}
                    className={`h-10 rounded-full px-5 text-[13.5px] font-medium transition-colors duration-[var(--velor-dur-fast)] whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#1E1B18] dark:bg-[#F2EFEA] text-[#F8F6F3] dark:text-[#111316]'
                        : 'bg-white dark:bg-[#171B20] text-[#3D3833] dark:text-[#CFC9C0] hover:bg-[#EFECE7] dark:hover:bg-[#22272E] dark:ring-1 dark:ring-white/8'
                    }`}
                  >
                    {cat.label[lang]}
                  </button>
                );
              })}

              <button
                type="button"
                role="tab"
                aria-selected={onlyWishlist}
                onClick={() => setOnlyWishlist((v) => !v)}
                className={`inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  onlyWishlist
                    ? 'bg-[#1E1B18] dark:bg-[#F2EFEA] text-[#F8F6F3] dark:text-[#111316]'
                    : 'bg-white dark:bg-[#171B20] text-[#3D3833] dark:text-[#CFC9C0] hover:bg-[#EFECE7] dark:hover:bg-[#22272E] dark:ring-1 dark:ring-white/8'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 transition-colors ${
                    onlyWishlist || wishlistIds.length > 0
                      ? 'fill-[#E11D48] text-[#E11D48]'
                      : ''
                  }`}
                  strokeWidth={1.75}
                />
                <span>{t.wishlistLabel}</span>
                {wishlistIds.length > 0 && (
                  <span className="tabular-nums opacity-80">({wishlistIds.length})</span>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 text-xs text-[#6B655E] dark:text-[#9C968E]">
              <span data-testid="results-count" className="tabular-nums whitespace-nowrap">
                {t.resultsCount(visibleProducts.length)}
              </span>

              <div className="relative inline-flex items-center">
                <select
                  aria-label={lang === 'ar' ? 'ترتيب حسب' : 'Sort by'}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-9 appearance-none rounded-full border border-[#1E1B18]/12 dark:border-white/14 bg-white dark:bg-[#171B20] ps-4 pe-9 text-xs font-medium text-[#1E1B18] dark:text-[#F2EFEA] hover:border-[#1E1B18]/28 dark:hover:border-white/30 transition-colors"
                >
                  <option value="featured">{t.sortFeatured}</option>
                  <option value="price-asc">{t.sortPriceAsc}</option>
                  <option value="price-desc">{t.sortPriceDesc}</option>
                  <option value="rating">{t.sortRating}</option>
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute end-3 h-3.5 w-3.5 text-[#5F5A54] dark:text-[#A9A39A]"
                  strokeWidth={1.85}
                />
              </div>
            </div>
          </div>

          {/* Active search query indicator */}
          {searchQuery.trim() && (
            <div className="mt-4 flex items-center gap-2 text-xs text-[#524C46] dark:text-[#C5BFB6]">
              <span>
                {lang === 'ar' ? `نتائج البحث عن: "${searchQuery}"` : `Searching for: "${searchQuery}"`}
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t.clearFilters}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E8E3DC] dark:bg-white/12 text-[#1E1B18] dark:text-[#F2EFEA] hover:bg-[#DBD4CA] dark:hover:bg-white/20"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* Product Grid */}
          {visibleProducts.length === 0 ? (
            <div className="mt-10 flex flex-col items-center justify-center rounded-[26px] bg-[#EFECE7] dark:bg-[#15181D] dark:border dark:border-white/8 px-6 py-16 text-center">
              <p className="font-editorial text-2xl text-[#1E1B18] dark:text-[#F2EFEA]">{t.emptyTitle}</p>
              <p className="mt-2 max-w-[34ch] text-sm text-[#666059] dark:text-[#9C968E]">{t.emptySubtitle}</p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-6 h-10 rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-6 text-xs font-medium text-[#F8F6F3] dark:text-[#111316] hover:bg-[#2F2A25] dark:hover:bg-white transition-colors"
              >
                {t.clearFilters}
              </button>
            </div>
          ) : (
            <div
              data-testid="product-grid"
              className="mt-7 grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-7 sm:gap-y-11"
            >
              {visibleProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  lang={lang}
                  index={index}
                  isFavorite={wishlistIds.includes(product.id)}
                  onSelect={handleSelectProduct}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Dark obsidian VELOR footer */}
      <div className="perf-footer">
        <Footer
          lang={lang}
          theme={theme}
          isSignedIn={Boolean(user)}
          isAdmin={adminAuthorized}
          ordersCount={orders.length}
          onToggleLang={handleToggleLang}
          onToggleTheme={handleToggleTheme}
          onOpenAuth={handleOpenSignIn}
          onOpenOrders={handleOpenOrders}
          onOpenAdmin={() => navigateTo('/admin')}
        />
      </div>

      {/* Lazy-loaded modals & drawers */}
      <Suspense fallback={null}>
        {selectedProduct && (
          <ProductDetailModal
            product={selectedProduct}
            lang={lang}
            isFavorite={wishlistIds.includes(selectedProduct.id)}
            defaultSizeHint={effectiveSizeHint}
            reviews={reviewsByProduct[selectedProduct.id] ?? []}
            defaultReviewerName={profile?.displayName || user?.displayName || undefined}
            onClose={handleCloseProduct}
            onToggleFavorite={handleToggleFavorite}
            onAddToCart={handleAddToCart}
            onSubmitReview={handleSubmitReview}
          />
        )}

        {cartOpen && (
          <CartDrawer
            open={cartOpen}
            initialView={cartView}
            lang={lang}
            items={cartItems}
            promoCode={promoCode}
            hasPriorOrder={hasPriorOrder}
            orders={orders}
            prefillCustomer={prefillCustomer}
            onClose={handleCloseCart}
            onUpdateQty={handleUpdateQty}
            onRemove={handleRemoveItem}
            onSetPromoCode={setPromoCode}
            onVerifyPromoBeforeOrder={handleVerifyPromoBeforeOrder}
            onOrderPlaced={handleOrderPlaced}
          />
        )}

        {searchOpen && (
          <SearchModal
            open={searchOpen}
            lang={lang}
            query={searchQuery}
            products={effectiveProducts}
            onQueryChange={setSearchQuery}
            onSelectProduct={handleSelectProduct}
            onClose={handleCloseSearch}
          />
        )}

        {authModalOpen && (
          <AuthModal
            open={authModalOpen}
            initialTab={authInitialTab}
            lang={lang}
            user={user}
            profile={profile}
            wishlistCount={wishlistIds.length}
            ordersCount={orders.length}
            busy={authBusy}
            errorMessage={authError}
            infoMessage={authInfo}
            onClose={handleCloseAuth}
            onClearError={handleClearAuthError}
            onEmailAuth={handleEmailAuth}
            onVerifyOtp={handleVerifyOtp}
            onResendOtp={handleResendOtp}
            onSaveProfile={handleSaveProfile}
            onSignOut={handleSignOut}
            onOpenOrders={handleOpenOrders}
            onOpenAdmin={() => navigateTo('/admin')}
          />
        )}
      </Suspense>
    </div>
  );
}
