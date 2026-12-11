import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Database,
  Edit3,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Moon,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShoppingBag,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ALL_SIZES,
  CATEGORIES,
  DEFAULT_COLLECTION_HERO,
  HERO_IMAGE,
  type CategoryId,
  type CollectionHeroConfig,
  type Lang,
  type SizeCode,
} from '../data/products';
import { COPY } from '../data/translations';
import { formatPrice } from '../utils/storeLogic';
import { compressImageFileToDataUrl } from '../utils/imageUpload';
import {
  ADMIN_EMAIL,
  ADMIN_EMAILS,
  DEFAULT_PRODUCT_PRICE_EGP,
  VELOR_STORE_PHONE,
  deleteAdminOrder,
  deleteAdminProduct,
  fetchAdminOrders,
  fetchAdminProducts,
  fetchCollectionHeroConfig,
  isAdminEmail,
  isAdminUser,
  isSupabaseConfigured,
  readLocalCollectionHero,
  seedDefaultProducts,
  signInWithEmailPassword,
  signOutUser,
  updateAdminOrderStatus,
  upsertAdminProduct,
  upsertCollectionHeroConfig,
  type AdminOrderRecord,
  type AdminProduct,
  type AuthUser,
  type OrderStatus,
  type ThemeMode,
} from '../lib/supabase';
import { VelorLogo } from './VelorLogo';
import { ResilientImage } from './ResilientImage';

interface AdminPageProps {
  lang: Lang;
  theme: ThemeMode;
  user: AuthUser | null;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onNavigateStore: () => void;
  onProductsUpdated: () => void;
  onCollectionHeroUpdated?: (config: CollectionHeroConfig) => void;
}

type AdminTab = 'orders' | 'products' | 'collection';

const CATALOG_IMAGE_PRESETS = [
  { label: 'Ivory Pleated', path: '/assets/catalog/ivory-pleated.webp' },
  { label: 'Obsidian Drape', path: '/assets/catalog/obsidian-drape.webp' },
  { label: 'Sahara Sand', path: '/assets/catalog/sand-linen.webp' },
  { label: 'Slate Relaxed', path: '/assets/catalog/slate-cargo.webp' },
  { label: 'Espresso Knit', path: '/assets/catalog/espresso-knit.webp' },
  { label: 'Coastal Limestone', path: '/assets/catalog/hero-limestone.webp' },
];

const ORDER_STATUSES: OrderStatus[] = [
  'preparing',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
];

const STATUS_LABELS: Record<OrderStatus, Record<Lang, string>> = {
  preparing: { ar: 'قيد التجهيز', en: 'Preparing' },
  confirmed: { ar: 'تم التأكيد', en: 'Confirmed' },
  shipped: { ar: 'تم الشحن', en: 'Shipped' },
  delivered: { ar: 'تم التسليم', en: 'Delivered' },
  cancelled: { ar: 'ملغي', en: 'Cancelled' },
};

const PAYMENT_LABELS: Record<'cod' | 'vodafone_cash', Record<Lang, string>> = {
  cod: { ar: 'الدفع عند الاستلام', en: 'Cash on Delivery' },
  vodafone_cash: { ar: 'فودافون كاش', en: 'Vodafone Cash' },
};

function createEmptyProduct(): AdminProduct {
  const suffix = String(Date.now()).slice(-4);
  return {
    id: `vlr-${suffix}`,
    slug: `velor-pants-${suffix}`,
    name: { ar: '', en: '' },
    subtitle: { ar: 'قطن مصري فاخر', en: 'Egyptian Cotton' },
    description: { ar: '', en: '' },
    fabricSpec: { ar: 'قطن مصري 100% · 400 جرام', en: '100% Egyptian Cotton · 400 GSM' },
    fitType: { ar: 'قصّة مريحة', en: 'Relaxed tailored fit' },
    categories: ['new'],
    priceEgp: DEFAULT_PRODUCT_PRICE_EGP,
    priceUsd: 13,
    rating: 4.5,
    reviewCount: 8,
    image: '/assets/catalog/ivory-pleated.webp',
    imagePosition: 'object-[50%_20%]',
    isNew: true,
    isSignature: false,
    isActive: true,
    availableSizes: [...ALL_SIZES],
    colors: [
      { id: 'obsidian', hex: '#1F1F21', label: { ar: 'أسود مطفي', en: 'Obsidian' } },
      { id: 'ivory', hex: '#EDE8DF', label: { ar: 'عاجي', en: 'Ivory' } },
    ],
    weightGsm: 400,
    sortOrder: 10,
  };
}

export function AdminPage({
  lang,
  theme,
  user,
  onToggleLang,
  onToggleTheme,
  onNavigateStore,
  onProductsUpdated,
  onCollectionHeroUpdated,
}: AdminPageProps) {
  const isRtl = lang === 'ar';
  const isDark = theme === 'dark';
  const t = COPY[lang];
  const authorized = isAdminUser(user);

  const [tab, setTab] = useState<AdminTab>('orders');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [orders, setOrders] = useState<AdminOrderRecord[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [toast, setToast] = useState('');

  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'cod' | 'vodafone_cash'>('all');

  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingProductImage, setUploadingProductImage] = useState(false);

  const [collectionHero, setCollectionHero] = useState<CollectionHeroConfig>(() =>
    readLocalCollectionHero()
  );
  const [savingHero, setSavingHero] = useState(false);
  const [uploadingHeroImage, setUploadingHeroImage] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!authorized || !isSupabaseConfigured) return;
    setLoadingData(true);
    setDataError('');
    try {
      const [ordRows, prodRows, heroRow] = await Promise.all([
        fetchAdminOrders(),
        fetchAdminProducts(),
        fetchCollectionHeroConfig(),
      ]);
      setOrders(ordRows);
      setProducts(prodRows);
      setCollectionHero(heroRow);
    } catch (err) {
      setDataError(
        err instanceof Error
          ? err.message
          : lang === 'ar'
          ? 'تعذّر تحميل بيانات الإدارة من Supabase.'
          : 'Failed to load admin records from Supabase.'
      );
    } finally {
      setLoadingData(false);
    }
  }, [authorized, lang]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleAdminEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!isAdminEmail(loginEmail)) {
      const list = ADMIN_EMAILS.join(' / ');
      setAuthError(
        lang === 'ar'
          ? `الدخول مقتصر على حسابات الإدارة المعتمدة (${list}).`
          : `Admin login is restricted to authorized accounts (${list}).`
      );
      return;
    }
    setAuthBusy(true);
    try {
      await signInWithEmailPassword(loginEmail.trim(), loginPassword);
      setLoginPassword('');
    } catch (err) {
      setAuthError(
        err instanceof Error && err.message === 'SUPABASE_NOT_CONFIGURED'
          ? t.authConfigMissing
          : t.authInvalidCreds
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      await updateAdminOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
      showToast(lang === 'ar' ? 'تم تحديث حالة الطلب' : 'Order status updated');
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update order status');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      await deleteAdminOrder(orderId);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      showToast(lang === 'ar' ? 'تم حذف الطلب' : 'Order deleted');
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to delete order');
    }
  };

  const handleSeedProducts = async () => {
    setSavingProduct(true);
    setDataError('');
    try {
      const seeded = await seedDefaultProducts();
      setProducts(seeded);
      onProductsUpdated();
      showToast(
        lang === 'ar'
          ? 'تم استيراد منتجات VELOR الافتراضية (650 ج.م)'
          : 'Default VELOR catalog seeded (650 EGP)'
      );
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to seed products');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.name.ar.trim() && !editingProduct.name.en.trim()) {
      setDataError(
        lang === 'ar'
          ? 'يرجى إدخال اسم المنتج بالعربية أو الإنجليزية.'
          : 'Please enter a product name in Arabic or English.'
      );
      return;
    }

    setSavingProduct(true);
    setDataError('');
    try {
      const normalized: AdminProduct = {
        ...editingProduct,
        name: {
          ar: editingProduct.name.ar.trim() || editingProduct.name.en.trim(),
          en: editingProduct.name.en.trim() || editingProduct.name.ar.trim(),
        },
        priceEgp:
          Number.isFinite(editingProduct.priceEgp) && editingProduct.priceEgp > 0
            ? Math.round(editingProduct.priceEgp)
            : DEFAULT_PRODUCT_PRICE_EGP,
      };
      const saved = await upsertAdminProduct(normalized);
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [...prev, saved];
      });
      setEditingProduct(null);
      onProductsUpdated();
      showToast(lang === 'ar' ? 'تم حفظ المنتج في Supabase' : 'Product saved to Supabase');
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteAdminProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      onProductsUpdated();
      showToast(lang === 'ar' ? 'تم حذف المنتج' : 'Product deleted');
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to delete product');
    }
  };

  const handleProductImageUpload = async (file: File | null) => {
    if (!file) return;
    setUploadingProductImage(true);
    setDataError('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file, {
        maxDimension: 1200,
        quality: 0.84,
      });
      setEditingProduct((p) => (p ? { ...p, image: dataUrl } : p));
      showToast(lang === 'ar' ? 'تم تجهيز صورة المنتج' : 'Product image ready');
    } catch (err) {
      setDataError(
        err instanceof Error
          ? err.message
          : lang === 'ar'
          ? 'تعذر قراءة ملف الصورة.'
          : 'Failed to process image file.'
      );
    } finally {
      setUploadingProductImage(false);
    }
  };

  const handleHeroImageUpload = async (file: File | null) => {
    if (!file) return;
    setUploadingHeroImage(true);
    setDataError('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file, {
        maxDimension: 1600,
        quality: 0.85,
      });
      setCollectionHero((prev) => ({ ...prev, image: dataUrl }));
      showToast(lang === 'ar' ? 'تم تجهيز صورة المجموعة' : 'Collection image ready');
    } catch (err) {
      setDataError(
        err instanceof Error
          ? err.message
          : lang === 'ar'
          ? 'تعذر قراءة ملف الصورة.'
          : 'Failed to process image file.'
      );
    } finally {
      setUploadingHeroImage(false);
    }
  };

  const handleSaveCollectionHero = async (e: FormEvent) => {
    e.preventDefault();
    setSavingHero(true);
    setDataError('');
    try {
      const saved = await upsertCollectionHeroConfig(collectionHero);
      setCollectionHero(saved);
      onCollectionHeroUpdated?.(saved);
      showToast(
        lang === 'ar'
          ? 'تم حفظ صورة ونصوص المجموعة بنجاح'
          : 'Collection banner image & copy saved'
      );
    } catch (err) {
      setDataError(
        err instanceof Error
          ? err.message
          : lang === 'ar'
          ? 'تعذر حفظ إعدادات المجموعة.'
          : 'Failed to save collection banner.'
      );
    } finally {
      setSavingHero(false);
    }
  };

  const handleResetCollectionHero = async () => {
    setSavingHero(true);
    setDataError('');
    try {
      const saved = await upsertCollectionHeroConfig(DEFAULT_COLLECTION_HERO);
      setCollectionHero(saved);
      onCollectionHeroUpdated?.(saved);
      showToast(
        lang === 'ar'
          ? 'تمت استعادة صورة ونصوص المجموعة الافتراضية'
          : 'Restored default collection banner'
      );
    } catch (err) {
      setDataError(
        err instanceof Error
          ? err.message
          : lang === 'ar'
          ? 'تعذر استعادة الإعدادات الافتراضية.'
          : 'Failed to reset collection banner.'
      );
    } finally {
      setSavingHero(false);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((ord) => {
      if (statusFilter !== 'all' && ord.status !== statusFilter) return false;
      if (paymentFilter !== 'all' && ord.customer.paymentMethod !== paymentFilter) return false;
      if (!q) return true;
      const haystack = [
        ord.orderNumber,
        ord.customer.fullName,
        ord.customer.phone,
        ord.customer.city,
        ord.customer.address,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [orders, orderSearch, statusFilter, paymentFilter]);

  const metrics = useMemo(() => {
    const revenueEgp = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totals.totalEgp, 0);
    const pendingCount = orders.filter((o) => o.status === 'preparing').length;
    return {
      totalOrders: orders.length,
      pendingCount,
      revenueEgp,
      totalProducts: products.length,
    };
  }, [orders, products]);

  return (
    <div
      className="min-h-screen bg-[#F8F6F3] dark:bg-[#0D0F12] text-[#1E1B18] dark:text-[#F2EFEA]"
      data-theme={theme}
    >
      {/* Top VELOR Editorial Admin Bar */}
      <header className="sticky top-0 z-30 border-b border-[#1E1B18]/10 dark:border-white/10 bg-[#0A0C0E] text-[#F2EFEA]">
        <div className="mx-auto flex h-16 sm:h-[72px] max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateStore();
              }}
              aria-label="VELOR"
              className="shrink-0"
            >
              <VelorLogo variant="light" size="sm" />
            </a>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-[#8EB4C0]">
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'لوحة الإدارة' : 'Admin Studio'}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex h-9 items-center justify-center rounded-full bg-white/10 px-3 text-xs font-medium text-[#F2EFEA] hover:bg-white/18 transition-colors whitespace-nowrap"
            >
              {t.langSwitchLabel}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? t.themeToLight : t.themeToDark}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#F2EFEA] hover:bg-white/18 transition-colors"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateStore();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/10 px-3.5 text-xs font-medium text-[#F2EFEA] hover:bg-white/18 transition-colors whitespace-nowrap"
            >
              {isRtl ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />}
              <span>{lang === 'ar' ? 'المتجر' : 'Store'}</span>
            </a>

            {user && (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F2EFEA] px-3.5 text-xs font-medium text-[#0A0C0E] hover:bg-white transition-colors whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.signOutBtn}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 sm:px-8 py-10 sm:py-14">
        {/* Toast feedback */}
        {toast && (
          <div
            role="status"
            className="mb-6 flex items-center gap-2 rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-5 py-2.5 text-xs font-medium text-[#F8F6F3] dark:text-[#111316] w-fit shadow-lg"
          >
            <Check className="h-3.5 w-3.5 text-[#8EB4C0]" />
            <span>{toast}</span>
          </div>
        )}

        {!isSupabaseConfigured ? (
          <div className="mx-auto max-w-lg rounded-[26px] border border-[#1E1B18]/10 dark:border-white/10 bg-white dark:bg-[#15181D] p-7 sm:p-9 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFECE7] dark:bg-white/10 text-[#648E9B]">
              <Database className="h-6 w-6" />
            </div>
            <h1 className="font-editorial text-3xl text-[#1E1B18] dark:text-[#F2EFEA]">
              {lang === 'ar' ? 'إعداد اتصال Supabase' : 'Connect Supabase'}
            </h1>
            <p className="text-sm leading-relaxed text-[#5F5A54] dark:text-[#A9A39A]">
              {t.authConfigMissing}
            </p>
            <p dir="ltr" className="text-xs font-mono text-[#648E9B]">
              VITE_SUPABASE_URL · VITE_SUPABASE_ANON_KEY
            </p>
            <button
              type="button"
              onClick={onNavigateStore}
              className="mt-2 inline-flex h-11 items-center justify-center rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-7 text-sm font-medium text-[#F8F6F3] dark:text-[#111316]"
            >
              {lang === 'ar' ? 'العودة إلى المتجر' : 'Back to Store'}
            </button>
          </div>
        ) : !user ? (
          /* Unauthenticated Admin Login Gate */
          <div className="mx-auto max-w-[440px] rounded-[28px] border border-[#1E1B18]/10 dark:border-white/10 bg-white dark:bg-[#15181D] p-7 sm:p-9 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.22)]">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EFECE7] dark:bg-white/10 text-[#1E1B18] dark:text-[#F2EFEA]">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="font-editorial mt-5 text-3xl text-[#1E1B18] dark:text-[#F2EFEA]">
              {lang === 'ar' ? 'دخول لوحة إدارة VELOR' : 'VELOR Admin Sign In'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#5F5A54] dark:text-[#A9A39A]">
              {lang === 'ar'
                ? `هذه الصفحة محمية ومخصصة لحسابي الإدارة (${ADMIN_EMAILS.join(' / ')}) لإدارة المنتجات والطلبات.`
                : `This workspace is restricted to authorized admin accounts (${ADMIN_EMAILS.join(' / ')}).`}
            </p>

            {authError && (
              <p
                role="alert"
                className="mt-4 rounded-[14px] border border-[#A23B32]/25 bg-[#A23B32]/8 px-4 py-2.5 text-xs text-[#A23B32] dark:text-[#F09A92]"
              >
                {authError}
              </p>
            )}

            <form onSubmit={handleAdminEmailLogin} className="mt-6 space-y-3.5">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                >
                  {t.authEmailLabel}
                </label>
                <input
                  id="admin-email"
                  type="email"
                  dir="ltr"
                  required
                  placeholder={ADMIN_EMAIL}
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="h-11 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-[#F8F6F3] dark:bg-[#1B1F25] px-4 text-sm text-start text-[#1E1B18] dark:text-[#F2EFEA]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                >
                  {t.authPasswordLabel}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  dir="ltr"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="h-11 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-[#F8F6F3] dark:bg-[#1B1F25] px-4 text-sm text-start text-[#1E1B18] dark:text-[#F2EFEA]"
                />
              </div>

              <button
                type="submit"
                disabled={authBusy}
                className="flex h-11 w-full items-center justify-center rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] text-sm font-medium text-[#F8F6F3] dark:text-[#111316] hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {authBusy ? t.authBusy : t.authEmailSignInBtn}
              </button>
            </form>
          </div>
        ) : !authorized ? (
          /* Signed in with non-admin email */
          <div className="mx-auto max-w-md rounded-[28px] border border-[#A23B32]/25 bg-white dark:bg-[#15181D] p-7 sm:p-9 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#A23B32]/10 text-[#A23B32] dark:text-[#F09A92]">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h1 className="font-editorial text-3xl text-[#1E1B18] dark:text-[#F2EFEA]">
              {lang === 'ar' ? 'صلاحية غير مصرح بها' : 'Access Restricted'}
            </h1>
            <p className="text-sm leading-relaxed text-[#5F5A54] dark:text-[#A9A39A]">
              {lang === 'ar'
                ? `الحساب الحالي (${user.email}) لا يملك صلاحية الإدارة. يرجى تسجيل الدخول بأحد حسابي الإدارة (${ADMIN_EMAILS.join(' / ')}).`
                : `Signed in as ${user.email}. Admin access is strictly limited to ${ADMIN_EMAILS.join(' / ')}.`}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex h-10 items-center justify-center rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-6 text-xs font-medium text-[#F8F6F3] dark:text-[#111316]"
              >
                {t.signOutBtn}
              </button>
              <button
                type="button"
                onClick={onNavigateStore}
                className="inline-flex h-10 items-center justify-center rounded-full border border-[#1E1B18]/16 dark:border-white/16 px-6 text-xs font-medium"
              >
                {lang === 'ar' ? 'العودة إلى المتجر' : 'Back to Store'}
              </button>
            </div>
          </div>
        ) : (
          /* Authorized Admin Dashboard */
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#648E9B]">
                  {user.email || ADMIN_EMAIL} · {VELOR_STORE_PHONE}
                </p>
                <h1 className="font-editorial mt-1 text-3xl sm:text-4xl font-normal text-[#1E1B18] dark:text-[#F2EFEA]">
                  {lang === 'ar' ? 'إدارة المتجر والطلبات' : 'Storefront & Orders Studio'}
                </h1>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void loadAdminData()}
                  disabled={loadingData}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#171B20] px-4 text-xs font-medium hover:bg-[#EFECE7] dark:hover:bg-[#22272E] transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                  <span>{lang === 'ar' ? 'تحديث' : 'Refresh'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('products');
                    setEditingProduct(createEmptyProduct());
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-5 text-xs font-medium text-[#F8F6F3] dark:text-[#111316] hover:opacity-90 transition-opacity"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{lang === 'ar' ? 'إضافة منتج' : 'New Product'}</span>
                </button>
              </div>
            </div>

            {dataError && (
              <div
                role="alert"
                className="rounded-[18px] border border-[#A23B32]/25 bg-[#A23B32]/8 px-5 py-3 text-xs text-[#A23B32] dark:text-[#F09A92]"
              >
                {dataError}
              </div>
            )}

            {/* KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-[22px] bg-white dark:bg-[#15181D] border border-[#1E1B18]/8 dark:border-white/8 p-5">
                <p className="text-xs text-[#6B655E] dark:text-[#9C968E]">
                  {lang === 'ar' ? 'إجمالي الطلبات' : 'Total Orders'}
                </p>
                <p className="mt-2 font-editorial text-3xl tabular-nums">
                  {metrics.totalOrders}
                </p>
              </div>
              <div className="rounded-[22px] bg-white dark:bg-[#15181D] border border-[#1E1B18]/8 dark:border-white/8 p-5">
                <p className="text-xs text-[#6B655E] dark:text-[#9C968E]">
                  {lang === 'ar' ? 'قيد التجهيز' : 'Pending Orders'}
                </p>
                <p className="mt-2 font-editorial text-3xl tabular-nums text-[#648E9B]">
                  {metrics.pendingCount}
                </p>
              </div>
              <div className="rounded-[22px] bg-white dark:bg-[#15181D] border border-[#1E1B18]/8 dark:border-white/8 p-5">
                <p className="text-xs text-[#6B655E] dark:text-[#9C968E]">
                  {lang === 'ar' ? 'إجمالي المبيعات' : 'Total Revenue'}
                </p>
                <p className="mt-2 font-editorial text-3xl tabular-nums">
                  {formatPrice(metrics.revenueEgp, 0, lang)}
                </p>
              </div>
              <div className="rounded-[22px] bg-white dark:bg-[#15181D] border border-[#1E1B18]/8 dark:border-white/8 p-5">
                <p className="text-xs text-[#6B655E] dark:text-[#9C968E]">
                  {lang === 'ar' ? 'المنتجات بقاعدة البيانات' : 'Catalog Products'}
                </p>
                <p className="mt-2 font-editorial text-3xl tabular-nums">
                  {metrics.totalProducts}
                </p>
              </div>
            </div>

            {/* Section Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setTab('orders')}
                className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors ${
                  tab === 'orders'
                    ? 'bg-[#1E1B18] dark:bg-[#F2EFEA] text-[#F8F6F3] dark:text-[#111316]'
                    : 'bg-white dark:bg-[#171B20] text-[#3D3833] dark:text-[#CFC9C0] hover:bg-[#EFECE7] dark:hover:bg-[#22272E]'
                }`}
              >
                <Package className="h-4 w-4" />
                <span>
                  {lang === 'ar' ? 'الطلبات' : 'Orders'} ({orders.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTab('products')}
                className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors ${
                  tab === 'products'
                    ? 'bg-[#1E1B18] dark:bg-[#F2EFEA] text-[#F8F6F3] dark:text-[#111316]'
                    : 'bg-white dark:bg-[#171B20] text-[#3D3833] dark:text-[#CFC9C0] hover:bg-[#EFECE7] dark:hover:bg-[#22272E]'
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                <span>
                  {lang === 'ar' ? 'المنتجات' : 'Products'} ({products.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTab('collection')}
                className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors ${
                  tab === 'collection'
                    ? 'bg-[#1E1B18] dark:bg-[#F2EFEA] text-[#F8F6F3] dark:text-[#111316]'
                    : 'bg-white dark:bg-[#171B20] text-[#3D3833] dark:text-[#CFC9C0] hover:bg-[#EFECE7] dark:hover:bg-[#22272E]'
                }`}
              >
                <ImageIcon className="h-4 w-4" />
                <span>
                  {lang === 'ar' ? 'صورة ونصوص المجموعة' : 'Collection Banner'}
                </span>
              </button>
            </div>

            {/* ORDERS TAB */}
            {tab === 'orders' && (
              <div className="space-y-5">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7A746C]" />
                    <input
                      type="text"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder={
                        lang === 'ar'
                          ? 'ابحث برقم الطلب أو الاسم أو الموبايل...'
                          : 'Search order #, customer, phone, or city...'
                      }
                      className="h-10 w-full rounded-full border border-[#1E1B18]/12 dark:border-white/12 bg-white dark:bg-[#171B20] ps-10 pe-4 text-xs"
                    />
                  </div>

                  <select
                    aria-label={lang === 'ar' ? 'تصفية بالحالة' : 'Filter by status'}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
                    className="h-10 rounded-full border border-[#1E1B18]/12 dark:border-white/12 bg-white dark:bg-[#171B20] px-4 text-xs font-medium"
                  >
                    <option value="all">{lang === 'ar' ? 'كل الحالات' : 'All Statuses'}</option>
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {STATUS_LABELS[st][lang]}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={lang === 'ar' ? 'طريقة الدفع' : 'Payment method'}
                    value={paymentFilter}
                    onChange={(e) =>
                      setPaymentFilter(
                        e.target.value as 'all' | 'cod' | 'vodafone_cash'
                      )
                    }
                    className="h-10 rounded-full border border-[#1E1B18]/12 dark:border-white/12 bg-white dark:bg-[#171B20] px-4 text-xs font-medium"
                  >
                    <option value="all">{lang === 'ar' ? 'كل طرق الدفع' : 'All Payments'}</option>
                    <option value="cod">{PAYMENT_LABELS.cod[lang]}</option>
                    <option value="vodafone_cash">{PAYMENT_LABELS.vodafone_cash[lang]}</option>
                  </select>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="rounded-[24px] bg-[#EFECE7] dark:bg-[#15181D] p-12 text-center">
                    <p className="font-editorial text-2xl">
                      {lang === 'ar' ? 'لا توجد طلبات مطابقة' : 'No orders found'}
                    </p>
                    <p className="mt-1.5 text-xs text-[#6B655E] dark:text-[#9C968E]">
                      {lang === 'ar'
                        ? 'ستظهر الطلبات الجديدة هنا فور إتمامها من المتجر.'
                        : 'New customer orders placed on the storefront will appear here.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {filteredOrders.map((ord) => (
                      <div
                        key={ord.id || ord.orderNumber}
                        className="rounded-[24px] border border-[#1E1B18]/10 dark:border-white/10 bg-white dark:bg-[#15181D] p-5 sm:p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E1B18]/8 dark:border-white/8 pb-4">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="font-editorial text-2xl tabular-nums">
                              {ord.orderNumber}
                            </span>
                            <span className="rounded-full bg-[#EFECE7] dark:bg-white/10 px-3 py-1 text-xs font-medium">
                              {(PAYMENT_LABELS[ord.customer.paymentMethod] ?? PAYMENT_LABELS.cod)[lang]}
                            </span>
                            {ord.paymentSummary && (
                              <span dir="ltr" className="text-xs text-[#648E9B] font-medium">
                                {ord.paymentSummary}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              aria-label={lang === 'ar' ? 'تغيير حالة الطلب' : 'Order status'}
                              value={ord.status}
                              onChange={(e) =>
                                void handleStatusChange(ord.id, e.target.value as OrderStatus)
                              }
                              className="h-9 rounded-full border border-[#1E1B18]/14 dark:border-white/14 bg-[#F8F6F3] dark:bg-[#1B1F25] px-3.5 text-xs font-medium"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {STATUS_LABELS[st][lang]}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => void handleDeleteOrder(ord.id)}
                              aria-label={lang === 'ar' ? 'حذف الطلب' : 'Delete order'}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#7A746C] hover:bg-[#A23B32]/10 hover:text-[#A23B32] transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                          <div className="space-y-1">
                            <p className="font-semibold text-sm">{ord.customer.fullName}</p>
                            <p dir="ltr" className="text-start tabular-nums text-[#5F5A54] dark:text-[#A9A39A]">
                              {ord.customer.phone}
                            </p>
                            <p className="text-[#5F5A54] dark:text-[#A9A39A]">
                              {ord.customer.city} — {ord.customer.address}
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            {ord.items.map((item, idx) => (
                              <div key={`${item.key}-${idx}`} className="flex justify-between gap-2">
                                <span className="truncate">
                                  {item.quantity}× {item.name[lang] || item.name.en} ({item.size})
                                </span>
                                <span className="tabular-nums font-medium shrink-0">
                                  {formatPrice(item.unitPriceEgp * item.quantity, 0, lang)}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="md:text-end space-y-1">
                            <p className="text-[#6B655E] dark:text-[#9C968E]">
                              {new Date(ord.createdAt).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')}
                            </p>
                            <p className="text-base font-semibold tabular-nums">
                              {formatPrice(ord.totals.totalEgp, 0, lang)}
                            </p>
                            {ord.promoCode && (
                              <p className="text-[11px] text-[#648E9B]">Promo: {ord.promoCode}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PRODUCTS TAB */}
            {tab === 'products' && (
              <div className="space-y-6">
                {products.length === 0 && !loadingData && (
                  <div className="rounded-[24px] bg-[#EFECE7] dark:bg-[#15181D] border border-[#1E1B18]/10 dark:border-white/10 p-8 text-center space-y-4">
                    <p className="font-editorial text-2xl">
                      {lang === 'ar'
                        ? 'جدول products فارغ حالياً'
                        : 'Your Supabase products table is empty'}
                    </p>
                    <p className="text-xs text-[#5F5A54] dark:text-[#A9A39A] max-w-md mx-auto">
                      {lang === 'ar'
                        ? 'يمكنك استيراد قطع VELOR الستة الأساسية بسعر افتراضي 650 ج.م بنقرة واحدة أو إضافة منتج جديد.'
                        : 'Seed the 6 signature VELOR pants at the default 650 EGP price in one click, or create a custom product.'}
                    </p>
                    <button
                      type="button"
                      disabled={savingProduct}
                      onClick={() => void handleSeedProducts()}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-6 text-xs font-medium text-[#F8F6F3] dark:text-[#111316] disabled:opacity-60"
                    >
                      <Database className="h-4 w-4" />
                      <span>
                        {lang === 'ar'
                          ? 'استيراد الكتالوج الافتراضي (650 ج.م)'
                          : 'Seed Default Catalog (650 EGP)'}
                      </span>
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {products.map((prod) => (
                    <div
                      key={prod.id}
                      className="flex flex-col overflow-hidden rounded-[24px] border border-[#1E1B18]/10 dark:border-white/10 bg-white dark:bg-[#15181D]"
                    >
                      <div className="relative aspect-[4/3] bg-[#DDD8D1] dark:bg-[#1E2228]">
                        <ResilientImage
                          src={prod.image}
                          alt={prod.name[lang]}
                          fallbackTitle={prod.name[lang]}
                          className={`h-full w-full object-cover ${prod.imagePosition ?? 'object-center'}`}
                        />
                        <div className="absolute top-3 start-3 flex gap-1.5">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                              prod.isActive
                                ? 'bg-[#1E1B18]/80 text-white'
                                : 'bg-[#A23B32] text-white'
                            }`}
                          >
                            {prod.isActive
                              ? lang === 'ar'
                                ? 'منشور'
                                : 'Active'
                              : lang === 'ar'
                              ? 'مخفي'
                              : 'Hidden'}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold">
                              {prod.name[lang] || prod.name.en}
                            </h3>
                            <span className="text-sm font-semibold tabular-nums shrink-0 text-[#648E9B]">
                              {formatPrice(prod.priceEgp, prod.priceUsd, lang)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#6B655E] dark:text-[#9C968E]">
                            {prod.subtitle[lang] || prod.subtitle.en}
                          </p>
                          <p className="mt-2 text-[11px] text-[#7A746C] dark:text-[#8E877E]">
                            {prod.availableSizes.join(' · ')}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t border-[#1E1B18]/8 dark:border-white/8 pt-3">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(prod)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#EFECE7] dark:bg-white/10 px-4 text-xs font-medium hover:bg-[#E4DFD7] dark:hover:bg-white/18 transition-colors"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>{lang === 'ar' ? 'تعديل' : 'Edit'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(prod.id)}
                            aria-label={lang === 'ar' ? 'حذف المنتج' : 'Delete product'}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#7A746C] hover:bg-[#A23B32]/10 hover:text-[#A23B32] transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* COLLECTION BANNER TAB */}
            {tab === 'collection' && (
              <form onSubmit={handleSaveCollectionHero} className="space-y-6">
                {/* Live Collection Hero Preview */}
                <div className="rounded-[26px] border border-[#1E1B18]/10 dark:border-white/10 bg-white dark:bg-[#15181D] p-4 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-editorial text-2xl">
                        {lang === 'ar' ? 'معاينة قسم المجموعة' : 'Collection Banner Preview'}
                      </h2>
                      <p className="text-xs text-[#6B655E] dark:text-[#9C968E] mt-0.5">
                        {lang === 'ar'
                          ? `يظهر زر "${t.heroCta}" ثابتاً بنفس تصميم المتجر ولا يمكن تغييره.`
                          : `The "${t.heroCta}" button stays fixed and keeps the exact storefront layout.`}
                      </p>
                    </div>
                  </div>

                  <div className="relative overflow-hidden rounded-[22px] bg-[#0B1117] h-[260px] sm:h-[320px]">
                    <ResilientImage
                      src={collectionHero.image}
                      alt={collectionHero.title[lang]}
                      fallbackTitle={collectionHero.title[lang]}
                      className={`h-full w-full object-cover object-center ${
                        isRtl && collectionHero.image === HERO_IMAGE ? '-scale-x-100' : ''
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0F14]/75 via-[#0A0F14]/20 to-transparent"
                    />
                    <div className="relative z-10 flex h-full flex-col items-start justify-end p-6 sm:p-9 text-start text-white max-w-[460px]">
                      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#CFE2EC]">
                        {collectionHero.kicker[lang] || DEFAULT_COLLECTION_HERO.kicker[lang]}
                      </p>
                      <h3 className="font-editorial mt-1.5 text-3xl sm:text-5xl font-normal leading-none">
                        {collectionHero.title[lang] || DEFAULT_COLLECTION_HERO.title[lang]}
                      </h3>
                      <p className="mt-2.5 text-xs sm:text-sm text-white/85 leading-relaxed line-clamp-2">
                        {collectionHero.subtitle[lang] || DEFAULT_COLLECTION_HERO.subtitle[lang]}
                      </p>
                      <span className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-[#1C1917] px-6 text-xs font-medium text-[#F5F2ED]">
                        {t.heroCta}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Image Upload & URL Controls */}
                <div className="rounded-[26px] border border-[#1E1B18]/10 dark:border-white/10 bg-white dark:bg-[#15181D] p-5 sm:p-7 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold">
                        {lang === 'ar' ? 'صورة المجموعة' : 'Collection Image'}
                      </h3>
                      <p className="text-xs text-[#6B655E] dark:text-[#9C968E] mt-0.5">
                        {lang === 'ar'
                          ? 'ارفع صورة من جهازك أو أضف رابطاً مباشراً أو اختر من الصور الجاهزة.'
                          : 'Upload an image from your device, paste a URL, or choose a preset.'}
                      </p>
                    </div>

                    <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-5 text-xs font-medium text-[#F8F6F3] dark:text-[#111316] hover:opacity-90 transition-opacity shrink-0">
                      <Upload className="h-3.5 w-3.5" />
                      <span>
                        {uploadingHeroImage
                          ? lang === 'ar'
                            ? 'جاري التحميل...'
                            : 'Uploading...'
                          : lang === 'ar'
                          ? 'رفع صورة من الجهاز'
                          : 'Upload Image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingHeroImage}
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          void handleHeroImageUpload(file);
                          e.target.value = '';
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {lang === 'ar' ? 'رابط صورة المجموعة' : 'Collection Image URL'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={collectionHero.image}
                      onChange={(e) =>
                        setCollectionHero((prev) => ({ ...prev, image: e.target.value }))
                      }
                      className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-[#F8F6F3] dark:bg-[#1B1F25] px-3.5 text-sm"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-medium mb-1.5">
                      {lang === 'ar' ? 'صور جاهزة سريعة' : 'Quick Presets'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {CATALOG_IMAGE_PRESETS.map((preset) => (
                        <button
                          key={preset.path}
                          type="button"
                          onClick={() =>
                            setCollectionHero((prev) => ({ ...prev, image: preset.path }))
                          }
                          className={`h-8 rounded-full px-3 text-[11px] font-medium transition-colors ${
                            collectionHero.image === preset.path
                              ? 'bg-[#1E1B18] dark:bg-[#F2EFEA] text-[#F8F6F3] dark:text-[#111316]'
                              : 'bg-[#F8F6F3] dark:bg-[#1B1F25] border border-[#1E1B18]/12 dark:border-white/12'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bilingual Arabic & English Copy Controls */}
                <div className="rounded-[26px] border border-[#1E1B18]/10 dark:border-white/10 bg-white dark:bg-[#15181D] p-5 sm:p-7 space-y-5">
                  <div>
                    <h3 className="text-sm font-semibold">
                      {lang === 'ar'
                        ? 'نصوص المجموعة (عربي وإنجليزي)'
                        : 'Collection Copy (Arabic & English)'}
                    </h3>
                    <p className="text-xs text-[#6B655E] dark:text-[#9C968E] mt-0.5">
                      {lang === 'ar'
                        ? 'عدّل العنوان الفرعي، عنوان المجموعة، والوصف مع الحفاظ على زر "استكشف الآن / Explore" كما هو.'
                        : 'Edit the kicker, main title, and subtitle in both languages while keeping "Explore / استكشف الآن" fixed.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        {lang === 'ar' ? 'السطر العلوي (عربي)' : 'Kicker Line (Arabic)'}
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        value={collectionHero.kicker.ar}
                        onChange={(e) =>
                          setCollectionHero((prev) => ({
                            ...prev,
                            kicker: { ...prev.kicker, ar: e.target.value },
                          }))
                        }
                        className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-[#F8F6F3] dark:bg-[#1B1F25] px-3.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        {lang === 'ar' ? 'السطر العلوي (إنجليزي)' : 'Kicker Line (English)'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={collectionHero.kicker.en}
                        onChange={(e) =>
                          setCollectionHero((prev) => ({
                            ...prev,
                            kicker: { ...prev.kicker, en: e.target.value },
                          }))
                        }
                        className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-[#F8F6F3] dark:bg-[#1B1F25] px-3.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        {lang === 'ar' ? 'عنوان المجموعة (عربي)' : 'Collection Title (Arabic)'}
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        value={collectionHero.title.ar}
                        onChange={(e) =>
                          setCollectionHero((prev) => ({
                            ...prev,
                            title: { ...prev.title, ar: e.target.value },
                          }))
                        }
                        className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-[#F8F6F3] dark:bg-[#1B1F25] px-3.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        {lang === 'ar' ? 'عنوان المجموعة (إنجليزي)' : 'Collection Title (English)'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={collectionHero.title.en}
                        onChange={(e) =>
                          setCollectionHero((prev) => ({
                            ...prev,
                            title: { ...prev.title, en: e.target.value },
                          }))
                        }
                        className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-[#F8F6F3] dark:bg-[#1B1F25] px-3.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        {lang === 'ar' ? 'وصف المجموعة (عربي)' : 'Description (Arabic)'}
                      </label>
                      <textarea
                        rows={3}
                        dir="rtl"
                        value={collectionHero.subtitle.ar}
                        onChange={(e) =>
                          setCollectionHero((prev) => ({
                            ...prev,
                            subtitle: { ...prev.subtitle, ar: e.target.value },
                          }))
                        }
                        className="w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-[#F8F6F3] dark:bg-[#1B1F25] px-3.5 py-2.5 text-sm resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        {lang === 'ar' ? 'وصف المجموعة (إنجليزي)' : 'Description (English)'}
                      </label>
                      <textarea
                        rows={3}
                        dir="ltr"
                        value={collectionHero.subtitle.en}
                        onChange={(e) =>
                          setCollectionHero((prev) => ({
                            ...prev,
                            subtitle: { ...prev.subtitle, en: e.target.value },
                          }))
                        }
                        className="w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-[#F8F6F3] dark:bg-[#1B1F25] px-3.5 py-2.5 text-sm resize-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E1B18]/10 dark:border-white/10 pt-4">
                    <button
                      type="button"
                      disabled={savingHero}
                      onClick={() => void handleResetCollectionHero()}
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-[#1E1B18]/14 dark:border-white/14 px-5 text-xs font-medium hover:bg-[#EFECE7] dark:hover:bg-[#22272E] transition-colors disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>
                        {lang === 'ar' ? 'استعادة الافتراضي' : 'Reset to Default'}
                      </span>
                    </button>

                    <button
                      type="submit"
                      disabled={savingHero}
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-6 text-xs font-medium text-[#F8F6F3] dark:text-[#111316] hover:opacity-90 transition-opacity disabled:opacity-60"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>
                        {savingHero
                          ? lang === 'ar'
                            ? 'جاري الحفظ...'
                            : 'Saving...'
                          : lang === 'ar'
                          ? 'حفظ صورة ونصوص المجموعة'
                          : 'Save Collection Banner'}
                      </span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </main>

      {/* Product Create / Edit Modal */}
      {editingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0C0E]/65 p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget && !savingProduct) setEditingProduct(null);
          }}
        >
          <form
            onSubmit={handleSaveProduct}
            className="my-8 w-full max-w-[620px] rounded-[28px] border border-[#1E1B18]/10 dark:border-white/10 bg-[#F8F6F3] dark:bg-[#14171B] p-6 sm:p-8 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#1E1B18]/10 dark:border-white/10 pb-4">
              <h2 className="font-editorial text-2xl">
                {lang === 'ar' ? 'بيانات المنتج' : 'Product Details'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#EFECE7] dark:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">
                  {lang === 'ar' ? 'الاسم (عربي)' : 'Name (Arabic)'}
                </label>
                <input
                  type="text"
                  value={editingProduct.name.ar}
                  onChange={(e) =>
                    setEditingProduct((p) =>
                      p ? { ...p, name: { ...p.name, ar: e.target.value } } : p
                    )
                  }
                  className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {lang === 'ar' ? 'الاسم (إنجليزي)' : 'Name (English)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={editingProduct.name.en}
                  onChange={(e) =>
                    setEditingProduct((p) =>
                      p ? { ...p, name: { ...p.name, en: e.target.value } } : p
                    )
                  }
                  className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {lang === 'ar' ? 'الوصف المختصر (عربي)' : 'Subtitle (Arabic)'}
                </label>
                <input
                  type="text"
                  value={editingProduct.subtitle.ar}
                  onChange={(e) =>
                    setEditingProduct((p) =>
                      p ? { ...p, subtitle: { ...p.subtitle, ar: e.target.value } } : p
                    )
                  }
                  className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {lang === 'ar' ? 'الوصف المختصر (إنجليزي)' : 'Subtitle (English)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={editingProduct.subtitle.en}
                  onChange={(e) =>
                    setEditingProduct((p) =>
                      p ? { ...p, subtitle: { ...p.subtitle, en: e.target.value } } : p
                    )
                  }
                  className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {lang === 'ar' ? 'مواصفات الخامة (عربي)' : 'Fabric Spec (Arabic)'}
                </label>
                <input
                  type="text"
                  value={editingProduct.fabricSpec.ar}
                  onChange={(e) =>
                    setEditingProduct((p) =>
                      p ? { ...p, fabricSpec: { ...p.fabricSpec, ar: e.target.value } } : p
                    )
                  }
                  className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {lang === 'ar' ? 'مواصفات الخامة (إنجليزي)' : 'Fabric Spec (English)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={editingProduct.fabricSpec.en}
                  onChange={(e) =>
                    setEditingProduct((p) =>
                      p ? { ...p, fabricSpec: { ...p.fabricSpec, en: e.target.value } } : p
                    )
                  }
                  className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {lang === 'ar' ? 'الوصف التفصيلي (عربي)' : 'Description (Arabic)'}
                </label>
                <textarea
                  rows={2}
                  value={editingProduct.description.ar}
                  onChange={(e) =>
                    setEditingProduct((p) =>
                      p ? { ...p, description: { ...p.description, ar: e.target.value } } : p
                    )
                  }
                  className="w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 py-2 text-sm resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {lang === 'ar' ? 'الوصف التفصيلي (إنجليزي)' : 'Description (English)'}
                </label>
                <textarea
                  rows={2}
                  dir="ltr"
                  value={editingProduct.description.en}
                  onChange={(e) =>
                    setEditingProduct((p) =>
                      p ? { ...p, description: { ...p.description, en: e.target.value } } : p
                    )
                  }
                  className="w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 py-2 text-sm resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {lang === 'ar' ? 'السعر (ج.م) — الافتراضي 650' : 'Price (EGP) — Default 650'}
                </label>
                <input
                  type="number"
                  min={1}
                  dir="ltr"
                  value={editingProduct.priceEgp}
                  onChange={(e) =>
                    setEditingProduct((p) =>
                      p
                        ? {
                            ...p,
                            priceEgp: Number(e.target.value) || DEFAULT_PRODUCT_PRICE_EGP,
                            priceUsd: Math.round(((Number(e.target.value) || 650) / 50) * 100) / 100,
                          }
                        : p
                    )
                  }
                  className="h-10 w-full rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {lang === 'ar' ? 'صورة المنتج (رابط أو رفع من الجهاز)' : 'Product Image (URL or Upload)'}
                </label>
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-[12px] border border-[#1E1B18]/12 dark:border-white/12 bg-[#EFECE7] dark:bg-[#1B1F25]">
                    <ResilientImage
                      src={editingProduct.image}
                      alt={editingProduct.name[lang] || editingProduct.name.en}
                      fallbackTitle={editingProduct.name[lang]}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <input
                    type="text"
                    dir="ltr"
                    value={editingProduct.image}
                    onChange={(e) =>
                      setEditingProduct((p) => (p ? { ...p, image: e.target.value } : p))
                    }
                    className="h-10 min-w-0 flex-1 rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3.5 text-sm"
                  />
                  <label className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[14px] border border-[#1E1B18]/14 dark:border-white/14 bg-[#EFECE7] dark:bg-white/10 px-3 text-xs font-medium hover:bg-[#E4DFD7] dark:hover:bg-white/18 transition-colors">
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                      {uploadingProductImage
                        ? '...'
                        : lang === 'ar'
                        ? 'رفع'
                        : 'Upload'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingProductImage}
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        void handleProductImageUpload(file);
                        e.target.value = '';
                      }}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium mb-1.5">
                {lang === 'ar' ? 'صور الكتالوج السريعة' : 'Quick Catalog Images'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CATALOG_IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.path}
                    type="button"
                    onClick={() =>
                      setEditingProduct((p) => (p ? { ...p, image: preset.path } : p))
                    }
                    className={`h-8 rounded-full px-3 text-[11px] font-medium transition-colors ${
                      editingProduct.image === preset.path
                        ? 'bg-[#1E1B18] dark:bg-[#F2EFEA] text-[#F8F6F3] dark:text-[#111316]'
                        : 'bg-white dark:bg-[#1B1F25] border border-[#1E1B18]/12 dark:border-white/12'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium mb-1.5">
                {lang === 'ar' ? 'التصنيفات' : 'Categories'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.filter(
                  (c): c is { id: Exclude<CategoryId, 'all'>; label: Record<Lang, string> } =>
                    c.id !== 'all'
                ).map((cat) => {
                  const active = editingProduct.categories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        setEditingProduct((p) => {
                          if (!p) return p;
                          const next = active
                            ? p.categories.filter((c) => c !== cat.id)
                            : [...p.categories, cat.id];
                          return { ...p, categories: next.length > 0 ? next : [cat.id] };
                        })
                      }
                      className={`h-8 rounded-full px-3.5 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#1E1B18] dark:bg-[#F2EFEA] text-[#F8F6F3] dark:text-[#111316]'
                          : 'bg-white dark:bg-[#1B1F25] border border-[#1E1B18]/12 dark:border-white/12'
                      }`}
                    >
                      {cat.label[lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium mb-1.5">{t.sizeLabel}</span>
              <div className="flex flex-wrap gap-1.5">
                {ALL_SIZES.map((sz: SizeCode) => {
                  const active = editingProduct.availableSizes.includes(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() =>
                        setEditingProduct((p) => {
                          if (!p) return p;
                          const next = active
                            ? p.availableSizes.filter((s) => s !== sz)
                            : [...p.availableSizes, sz];
                          return { ...p, availableSizes: next.length > 0 ? next : [sz] };
                        })
                      }
                      className={`h-8 min-w-[44px] rounded-full px-3 text-xs font-medium tabular-nums transition-colors ${
                        active
                          ? 'bg-[#1E1B18] dark:bg-[#F2EFEA] text-[#F8F6F3] dark:text-[#111316]'
                          : 'bg-white dark:bg-[#1B1F25] border border-[#1E1B18]/12 dark:border-white/12'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.isActive}
                  onChange={(e) =>
                    setEditingProduct((p) => (p ? { ...p, isActive: e.target.checked } : p))
                  }
                  className="accent-[#1E1B18]"
                />
                <span>{lang === 'ar' ? 'ظاهر في المتجر' : 'Visible in Store'}</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingProduct.isNew)}
                  onChange={(e) =>
                    setEditingProduct((p) => (p ? { ...p, isNew: e.target.checked } : p))
                  }
                  className="accent-[#1E1B18]"
                />
                <span>{t.newTag}</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 border-t border-[#1E1B18]/10 dark:border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="h-10 rounded-full border border-[#1E1B18]/14 dark:border-white/14 px-5 text-xs font-medium"
              >
                {t.closeLabel}
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="h-10 rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-6 text-xs font-medium text-[#F8F6F3] dark:text-[#111316] disabled:opacity-60"
              >
                {savingProduct
                  ? lang === 'ar'
                    ? 'جاري الحفظ...'
                    : 'Saving...'
                  : t.authSaveProfile}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
