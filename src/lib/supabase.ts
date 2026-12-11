import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import {
  ALL_SIZES,
  DEFAULT_COLLECTION_HERO,
  PRODUCTS,
  type CategoryId,
  type CollectionHeroConfig,
  type Lang,
  type Product,
  type ProductColor,
  type SizeCode,
} from '../data/products';
import {
  normalizePhoneDigits,
  normalizePhoneNumber,
  type CartItem,
  type OrderRecord,
  type PaymentMethod,
  type ProductReview,
} from '../utils/storeLogic';

export type ThemeMode = 'light' | 'dark';
export type OrderStatus = 'preparing' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export const ADMIN_EMAILS = [
  'momenshohdyx1@gmail.com',
  'aliamr5886@gmail.com',
] as const;
export const ADMIN_EMAIL = ADMIN_EMAILS[0];
export const DEFAULT_PRODUCT_PRICE_EGP = 650;
export const DEFAULT_PRODUCT_PRICE_USD = 13;
export const VELOR_STORE_PHONE = '+201022973345';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface UserProfileDoc {
  ownerId: string;
  displayName: string;
  email: string;
  photoUrl?: string;
  city: string;
  phone: string;
  preferredSize: SizeCode;
  wishlistIds: string[];
  theme: ThemeMode;
  lang: Lang;
}

export interface AdminProduct extends Product {
  isActive: boolean;
  sortOrder: number;
}

export interface AdminOrderRecord extends OrderRecord {
  id: string;
  status: OrderStatus;
  storePhone: string;
}

const VALID_CATEGORIES = new Set<Exclude<CategoryId, 'all'>>([
  'new',
  'classic',
  'wide-leg',
  'relaxed-fit',
  'oversized',
]);
const VALID_SIZES = new Set<SizeCode>(ALL_SIZES);

export function mapSupabaseUser(user: User | null | undefined): AuthUser | null {
  if (!user) return null;
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const displayName =
    typeof meta.full_name === 'string' && meta.full_name.trim()
      ? meta.full_name.trim()
      : typeof meta.name === 'string' && meta.name.trim()
      ? meta.name.trim()
      : user.email?.split('@')[0] ?? null;
  const photoURL =
    typeof meta.avatar_url === 'string' && meta.avatar_url.trim()
      ? meta.avatar_url.trim()
      : typeof meta.picture === 'string' && meta.picture.trim()
      ? meta.picture.trim()
      : null;

  return {
    uid: user.id,
    email: user.email ?? null,
    displayName,
    photoURL,
  };
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return (ADMIN_EMAILS as readonly string[]).includes(normalized);
}

export function isAdminUser(user: AuthUser | null | undefined): boolean {
  return isAdminEmail(user?.email);
}

export function sanitizeWishlistIds(ids: string[], allowedIds?: Set<string>): string[] {
  const valid = allowedIds ?? new Set(PRODUCTS.map((p) => p.id));
  return Array.from(
    new Set(ids.filter((id) => typeof id === 'string' && (valid.size === 0 || valid.has(id))))
  ).slice(0, 24);
}

export function sanitizeSize(size: string): SizeCode {
  return VALID_SIZES.has(size as SizeCode) ? (size as SizeCode) : 'M';
}

function clampString(val: string | null | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

export function sanitizeImageValue(raw: string | null | undefined, fallback: string): string {
  const val = (raw ?? '').trim();
  if (!val) return fallback;
  if (val.startsWith('data:image/')) {
    return val.slice(0, 1_000_000);
  }
  if (val.startsWith('/') || /^https?:\/\//i.test(val)) {
    return val.slice(0, 2_000);
  }
  return fallback;
}

function sanitizePaymentMethod(raw: unknown): PaymentMethod {
  if (raw === 'vodafone_cash') return 'vodafone_cash';
  return 'cod';
}

function sanitizeOrderStatus(raw: unknown): OrderStatus {
  if (
    raw === 'preparing' ||
    raw === 'confirmed' ||
    raw === 'shipped' ||
    raw === 'delivered' ||
    raw === 'cancelled'
  ) {
    return raw;
  }
  return 'preparing';
}

function normalizeCategories(raw: unknown): Exclude<CategoryId, 'all'>[] {
  if (!Array.isArray(raw)) return ['new'];
  const mapped = raw.map((c) => (c === 'cargo' ? 'relaxed-fit' : c));
  const filtered = mapped.filter(
    (c): c is Exclude<CategoryId, 'all'> =>
      typeof c === 'string' && VALID_CATEGORIES.has(c as Exclude<CategoryId, 'all'>)
  );
  return filtered.length > 0 ? Array.from(new Set(filtered)) : ['new'];
}

function normalizeSizes(raw: unknown): SizeCode[] {
  if (!Array.isArray(raw)) return [...ALL_SIZES];
  const filtered = raw.filter(
    (s): s is SizeCode => typeof s === 'string' && VALID_SIZES.has(s as SizeCode)
  );
  return filtered.length > 0 ? filtered : [...ALL_SIZES];
}

function normalizeColors(raw: unknown): ProductColor[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return [
      { id: 'obsidian', hex: '#1F1F21', label: { ar: 'أسود مطفي', en: 'Obsidian' } },
      { id: 'ivory', hex: '#EDE8DF', label: { ar: 'عاجي', en: 'Ivory' } },
    ];
  }
  const parsed: ProductColor[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : `clr-${parsed.length + 1}`;
    const hex = typeof obj.hex === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(obj.hex.trim())
      ? obj.hex.trim()
      : '#1E1B18';
    const labelObj = (obj.label && typeof obj.label === 'object' ? obj.label : {}) as Record<string, unknown>;
    const ar = typeof labelObj.ar === 'string' && labelObj.ar.trim() ? labelObj.ar.trim() : id;
    const en = typeof labelObj.en === 'string' && labelObj.en.trim() ? labelObj.en.trim() : id;
    parsed.push({ id, hex, label: { ar, en } });
  }
  return parsed.length > 0
    ? parsed
    : [{ id: 'obsidian', hex: '#1F1F21', label: { ar: 'أسود مطفي', en: 'Obsidian' } }];
}

function mapProductRow(row: Record<string, unknown>): AdminProduct {
  const rawPrice = Number(row.price_egp ?? row.price ?? DEFAULT_PRODUCT_PRICE_EGP);
  const priceEgp = Number.isFinite(rawPrice) && rawPrice > 0 ? Math.round(rawPrice) : DEFAULT_PRODUCT_PRICE_EGP;
  const rawUsd = Number(row.price_usd ?? Math.round((priceEgp / 50) * 100) / 100);
  const priceUsd = Number.isFinite(rawUsd) && rawUsd >= 0 ? rawUsd : DEFAULT_PRODUCT_PRICE_USD;

  return {
    id: String(row.id ?? `vlr-${Date.now()}`),
    slug: String(row.slug ?? row.id ?? `velor-${Date.now()}`),
    name: {
      ar: String(row.name_ar ?? row.name ?? 'بنطلون VELOR'),
      en: String(row.name_en ?? row.name ?? 'VELOR Pants'),
    },
    subtitle: {
      ar: String(row.subtitle_ar ?? 'قطن مصري فاخر'),
      en: String(row.subtitle_en ?? 'Egyptian Cotton'),
    },
    description: {
      ar: String(row.description_ar ?? ''),
      en: String(row.description_en ?? ''),
    },
    fabricSpec: {
      ar: String(row.fabric_spec_ar ?? 'قطن مصري 100%'),
      en: String(row.fabric_spec_en ?? '100% Egyptian Cotton'),
    },
    fitType: {
      ar: String(row.fit_type_ar ?? 'قصّة مريحة'),
      en: String(row.fit_type_en ?? 'Relaxed tailored fit'),
    },
    categories: normalizeCategories(row.categories),
    priceEgp,
    priceUsd,
    rating: Number.isFinite(Number(row.rating)) ? Number(row.rating) : 4.5,
    reviewCount: Number.isFinite(Number(row.review_count)) ? Number(row.review_count) : 8,
    image: String(row.image || '/assets/catalog/ivory-pleated.webp'),
    imagePosition: String(row.image_position || 'object-center'),
    isNew: Boolean(row.is_new),
    isSignature: Boolean(row.is_signature),
    isActive: row.is_active === undefined ? true : Boolean(row.is_active),
    availableSizes: normalizeSizes(row.available_sizes),
    colors: normalizeColors(row.colors),
    weightGsm: Number.isFinite(Number(row.weight_gsm)) && Number(row.weight_gsm) > 0 ? Number(row.weight_gsm) : 400,
    sortOrder: Number.isFinite(Number(row.sort_order)) ? Number(row.sort_order) : 0,
  };
}

function toProductRow(product: AdminProduct): Record<string, unknown> {
  const priceEgp =
    Number.isFinite(product.priceEgp) && product.priceEgp > 0
      ? Math.round(product.priceEgp)
      : DEFAULT_PRODUCT_PRICE_EGP;
  const priceUsd =
    Number.isFinite(product.priceUsd) && product.priceUsd > 0
      ? product.priceUsd
      : Math.round((priceEgp / 50) * 100) / 100;

  return {
    id: clampString(product.id, 64),
    slug: clampString(product.slug || product.id, 120),
    name_ar: clampString(product.name.ar, 140),
    name_en: clampString(product.name.en, 140),
    subtitle_ar: clampString(product.subtitle.ar, 140),
    subtitle_en: clampString(product.subtitle.en, 140),
    description_ar: clampString(product.description.ar, 800),
    description_en: clampString(product.description.en, 800),
    fabric_spec_ar: clampString(product.fabricSpec.ar, 160),
    fabric_spec_en: clampString(product.fabricSpec.en, 160),
    fit_type_ar: clampString(product.fitType.ar, 160),
    fit_type_en: clampString(product.fitType.en, 160),
    categories: normalizeCategories(product.categories),
    price_egp: priceEgp,
    price_usd: priceUsd,
    rating: Number.isFinite(product.rating) ? product.rating : 4.9,
    review_count: Math.max(0, Math.round(product.reviewCount || 0)),
    image: sanitizeImageValue(product.image, '/assets/catalog/ivory-pleated.webp'),
    image_position: clampString(product.imagePosition ?? 'object-center', 60) || 'object-center',
    is_new: Boolean(product.isNew),
    is_signature: Boolean(product.isSignature),
    is_active: product.isActive,
    available_sizes: normalizeSizes(product.availableSizes),
    colors: product.colors,
    weight_gsm: Math.max(100, Math.round(product.weightGsm || 400)),
    sort_order: Math.round(product.sortOrder || 0),
    updated_at: new Date().toISOString(),
  };
}

function mapOrderRow(row: Record<string, unknown>): AdminOrderRecord {
  const rawItems = Array.isArray(row.items) ? row.items : [];
  const items: CartItem[] = rawItems.map((raw) => {
    const it = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const nameObj = (it.name && typeof it.name === 'object' ? it.name : {}) as Record<string, unknown>;
    const colorLabelObj = (it.colorLabel && typeof it.colorLabel === 'object' ? it.colorLabel : {}) as Record<
      string,
      unknown
    >;

    return {
      key: String(it.key ?? ''),
      productId: String(it.productId ?? it.product_id ?? 'vlr-01'),
      name: {
        ar: String(it.nameAr ?? nameObj.ar ?? ''),
        en: String(it.nameEn ?? nameObj.en ?? ''),
      },
      size: sanitizeSize(String(it.size ?? 'M')),
      colorId: String(it.colorId ?? it.color_id ?? ''),
      colorLabel: {
        ar: String(it.colorAr ?? colorLabelObj.ar ?? ''),
        en: String(it.colorEn ?? colorLabelObj.en ?? ''),
      },
      colorHex: String(it.colorHex ?? it.color_hex ?? '#1E1B18'),
      image: String(it.image ?? '/assets/catalog/ivory-pleated.webp'),
      imagePosition: String(it.imagePosition ?? it.image_position ?? 'object-center'),
      unitPriceEgp: Number(it.unitPriceEgp ?? it.unit_price_egp ?? DEFAULT_PRODUCT_PRICE_EGP),
      unitPriceUsd: Number(it.unitPriceUsd ?? it.unit_price_usd ?? DEFAULT_PRODUCT_PRICE_USD),
      quantity: Math.max(1, Number(it.quantity ?? 1)),
    };
  });

  const itemCount = Number(row.item_count ?? items.reduce((sum, item) => sum + item.quantity, 0));
  const subtotalEgp = Number(row.subtotal_egp ?? 0);
  const discountEgp = Number(row.discount_egp ?? 0);
  const shippingEgp = Number(row.shipping_egp ?? 95);
  const totalEgp = Number(row.total_egp ?? 0);

  return {
    id: String(row.id ?? row.order_number ?? ''),
    orderNumber: String(row.order_number ?? row.id ?? ''),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    status: sanitizeOrderStatus(row.status),
    storePhone: String(row.store_phone ?? VELOR_STORE_PHONE),
    items,
    promoCode: row.promo_code ? String(row.promo_code) : null,
    paymentSummary: row.payment_summary ? String(row.payment_summary) : undefined,
    customer: {
      fullName: String(row.customer_name ?? ''),
      phone: String(row.customer_phone ?? ''),
      city: String(row.customer_city ?? ''),
      address: String(row.customer_address ?? ''),
      paymentMethod: sanitizePaymentMethod(row.payment_method),
    },
    totals: {
      itemCount,
      subtotalEgp,
      subtotalUsd: Number(row.subtotal_usd ?? Math.round((subtotalEgp / 50) * 100) / 100),
      discountPercent: 0,
      discountEgp,
      discountUsd: Number(row.discount_usd ?? Math.round((discountEgp / 50) * 100) / 100),
      shippingEgp,
      shippingUsd: Number(row.shipping_usd ?? 2),
      freeShippingUnlocked: false,
      remainingForFreeShippingEgp: 0,
      remainingForFreeShippingUsd: 0,
      totalEgp,
      totalUsd: Number(row.total_usd ?? Math.round((totalEgp / 50) * 100) / 100),
    },
  };
}

export function subscribeToAuth(callback: (user: AuthUser | null) => void): () => void {
  if (!supabase) {
    callback(null);
    return () => {};
  }

  void supabase.auth.getSession().then(async ({ data }) => {
    if (!data.session) {
      callback(null);
      return;
    }
    try {
      const { data: userCheck, error } = await supabase.auth.getUser();
      if (
        error &&
        (error.status === 401 ||
          error.status === 403 ||
          error.message.toLowerCase().includes('user from sub claim') ||
          error.message.toLowerCase().includes('user not found'))
      ) {
        await supabase.auth.signOut().catch(() => {});
        callback(null);
        return;
      }
      callback(mapSupabaseUser(userCheck?.user ?? data.session.user));
    } catch {
      callback(mapSupabaseUser(data.session.user));
    }
  });

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(mapSupabaseUser(session?.user));
  });

  return () => {
    subscription.unsubscribe();
  };
}

export async function checkPhoneAvailable(phone: string): Promise<boolean> {
  const normalized = normalizePhoneDigits(phone);
  if (!supabase || !normalized) return true;
  try {
    const { data, error } = await supabase.rpc('is_phone_registered', {
      p_phone: normalized,
    });
    if (error) return true;
    return data !== true;
  } catch {
    return true;
  }
}

export async function checkFirstOrderPromoEligible(phone: string): Promise<boolean> {
  if (!supabase) return true;
  const normalized = normalizePhoneDigits(phone);
  try {
    const { data, error } = await supabase.rpc('can_use_first_order_promo', {
      p_phone: normalized,
    });
    if (error) return true;
    return data !== false;
  } catch {
    return true;
  }
}

export async function signInWithEmailPassword(email: string, password: string): Promise<AuthUser | null> {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  return mapSupabaseUser(data.user);
}

export async function signUpWithEmailPassword(
  email: string,
  password: string,
  signupPrefs?: {
    displayName?: string;
    city?: string;
    phone?: string;
    preferredSize?: SizeCode;
  }
): Promise<{ user: AuthUser | null; needsEmailConfirmation: boolean }> {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }
  const emailRedirectTo =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : undefined;

  const normalizedPhone = signupPrefs?.phone ? normalizePhoneNumber(signupPrefs.phone) : '';
  const metadata: Record<string, string> = {};
  if (signupPrefs?.displayName?.trim()) {
    metadata.full_name = signupPrefs.displayName.trim();
  }
  if (normalizedPhone) {
    metadata.phone = normalizedPhone;
  }
  if (signupPrefs?.city?.trim()) {
    metadata.city = signupPrefs.city.trim();
  }
  if (signupPrefs?.preferredSize) {
    metadata.preferred_size = signupPrefs.preferredSize;
  }

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      emailRedirectTo,
      data: Object.keys(metadata).length > 0 ? metadata : undefined,
    },
  });
  if (error) {
    const lower = error.message.toLowerCase();
    if (
      lower.includes('phone_already_registered') ||
      lower.includes('profiles_phone_normalized') ||
      lower.includes('database error saving new user')
    ) {
      throw new Error('PHONE_ALREADY_REGISTERED');
    }
    throw error;
  }
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new Error('EMAIL_ALREADY_REGISTERED');
  }
  return {
    user: mapSupabaseUser(data.user),
    needsEmailConfirmation: !data.session,
  };
}

export async function verifyEmailOtpCode(
  email: string,
  token: string
): Promise<AuthUser | null> {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }
  const cleanEmail = email.trim();
  const cleanToken = token.replace(/\s+/g, '').trim();

  const signupAttempt = await supabase.auth.verifyOtp({
    email: cleanEmail,
    token: cleanToken,
    type: 'signup',
  });

  if (!signupAttempt.error) {
    return mapSupabaseUser(signupAttempt.data.user);
  }

  const emailAttempt = await supabase.auth.verifyOtp({
    email: cleanEmail,
    token: cleanToken,
    type: 'email',
  });

  if (emailAttempt.error) {
    throw emailAttempt.error;
  }

  return mapSupabaseUser(emailAttempt.data.user);
}

export async function resendSignupOtp(email: string): Promise<void> {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: email.trim(),
  });
  if (error) throw error;
}

export async function signOutUser(): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function fetchStorefrontProducts(): Promise<{
  products: Product[];
  fromDatabase: boolean;
}> {
  if (!supabase) {
    return { products: PRODUCTS, fromDatabase: false };
  }
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error || !data || data.length === 0) {
      return { products: PRODUCTS, fromDatabase: false };
    }

    return {
      products: data.map((row) => mapProductRow(row as Record<string, unknown>)),
      fromDatabase: true,
    };
  } catch {
    return { products: PRODUCTS, fromDatabase: false };
  }
}

export async function fetchAdminProducts(): Promise<AdminProduct[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => mapProductRow(row as Record<string, unknown>));
}

export async function upsertAdminProduct(product: AdminProduct): Promise<AdminProduct> {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }
  const payload = toProductRow(product);
  const { data, error } = await supabase
    .from('products')
    .upsert(payload, { onConflict: 'id' })
    .select('*')
    .single();

  if (error) throw error;
  return mapProductRow(data as Record<string, unknown>);
}

export async function deleteAdminProduct(productId: string): Promise<void> {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }
  const { error } = await supabase.from('products').delete().eq('id', productId);
  if (error) throw error;
}

export async function seedDefaultProducts(): Promise<AdminProduct[]> {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }
  const rows = PRODUCTS.map((p, index) =>
    toProductRow({
      ...p,
      priceEgp: p.priceEgp || DEFAULT_PRODUCT_PRICE_EGP,
      isActive: true,
      sortOrder: index,
    })
  );
  const { data, error } = await supabase
    .from('products')
    .upsert(rows, { onConflict: 'id' })
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => mapProductRow(row as Record<string, unknown>));
}

export async function fetchProductReviews(): Promise<Record<string, ProductReview[]>> {
  if (!supabase) return {};
  try {
    const { data, error } = await supabase
      .from('product_reviews')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(400);

    if (error || !data) return {};

    const grouped: Record<string, ProductReview[]> = {};
    for (const row of data as Record<string, unknown>[]) {
      const productId = String(row.product_id ?? '');
      if (!productId) continue;
      const review: ProductReview = {
        id: String(row.id ?? `${productId}-${Date.now()}`),
        productId,
        reviewerName: clampString(String(row.reviewer_name ?? ''), 60) || 'VELOR Member',
        stars: Math.min(5, Math.max(1, Math.round(Number(row.stars ?? 5)))),
        comment: clampString(String(row.comment ?? ''), 280),
        createdAt: String(row.created_at ?? new Date().toISOString()),
      };
      if (!grouped[productId]) grouped[productId] = [];
      grouped[productId].push(review);
    }
    return grouped;
  } catch {
    return {};
  }
}

export async function submitProductReview(input: {
  productId: string;
  stars: number;
  reviewerName: string;
  comment?: string;
  userId?: string | null;
}): Promise<ProductReview> {
  const cleanStars = Math.min(5, Math.max(1, Math.round(input.stars)));
  const cleanName = clampString(input.reviewerName, 60) || 'VELOR Customer';
  const cleanComment = clampString(input.comment ?? '', 280);
  const localReview: ProductReview = {
    id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    productId: input.productId,
    reviewerName: cleanName,
    stars: cleanStars,
    comment: cleanComment,
    createdAt: new Date().toISOString(),
  };

  if (!supabase) return localReview;

  try {
    const { data, error } = await supabase
      .from('product_reviews')
      .insert({
        product_id: clampString(input.productId, 64),
        user_id: input.userId ?? null,
        reviewer_name: cleanName,
        stars: cleanStars,
        comment: cleanComment,
      })
      .select('*')
      .single();

    if (error || !data) return localReview;
    const row = data as Record<string, unknown>;
    return {
      id: String(row.id ?? localReview.id),
      productId: String(row.product_id ?? input.productId),
      reviewerName: String(row.reviewer_name ?? cleanName),
      stars: Number(row.stars ?? cleanStars),
      comment: String(row.comment ?? cleanComment),
      createdAt: String(row.created_at ?? localReview.createdAt),
    };
  } catch {
    return localReview;
  }
}

export async function saveOrderToSupabase(
  order: OrderRecord,
  userId?: string | null
): Promise<void> {
  if (!supabase) return;

  const items = order.items.slice(0, 20).map((it) => ({
    key: clampString(it.key, 80),
    productId: clampString(it.productId, 64) || 'vlr-01',
    nameAr: clampString(it.name.ar, 120),
    nameEn: clampString(it.name.en, 120),
    size: sanitizeSize(it.size),
    colorId: clampString(it.colorId, 40),
    colorAr: clampString(it.colorLabel.ar, 60),
    colorEn: clampString(it.colorLabel.en, 60),
    colorHex: clampString(it.colorHex, 16),
    image: it.image.startsWith('data:')
      ? '/assets/catalog/ivory-pleated.webp'
      : clampString(it.image, 500),
    imagePosition: clampString(it.imagePosition ?? 'object-center', 60),
    unitPriceEgp: it.unitPriceEgp,
    unitPriceUsd: it.unitPriceUsd,
    quantity: Math.min(10, Math.max(1, Math.round(it.quantity))),
  }));

  const { error } = await supabase.from('orders').insert({
    order_number: clampString(order.orderNumber, 24),
    user_id: userId ?? null,
    status: 'preparing',
    item_count: Math.min(50, Math.max(1, Math.round(order.totals.itemCount))),
    subtotal_egp: order.totals.subtotalEgp,
    discount_egp: order.totals.discountEgp,
    shipping_egp: order.totals.shippingEgp,
    total_egp: order.totals.totalEgp,
    subtotal_usd: order.totals.subtotalUsd,
    discount_usd: order.totals.discountUsd,
    shipping_usd: order.totals.shippingUsd,
    total_usd: order.totals.totalUsd,
    promo_code: clampString(order.promoCode ?? '', 24) || null,
    items,
    customer_name: clampString(order.customer.fullName, 80),
    customer_phone: clampString(order.customer.phone, 24),
    customer_city: clampString(order.customer.city, 60),
    customer_address: clampString(order.customer.address, 240),
    payment_method: sanitizePaymentMethod(order.customer.paymentMethod),
    payment_summary: clampString(order.paymentSummary ?? '', 120) || null,
    store_phone: VELOR_STORE_PHONE,
  });

  if (error) {
    console.error('Supabase order insert error:', error.message);
    if (error.message.includes('FIRST_ORDER_PROMO_ALREADY_USED')) {
      throw new Error('FIRST_ORDER_PROMO_ALREADY_USED');
    }
    throw error;
  }
}

export async function fetchUserOrders(userId: string): Promise<OrderRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(25);

  if (error || !data) return [];
  return data.map((row) => mapOrderRow(row as Record<string, unknown>));
}

export async function fetchAdminOrders(): Promise<AdminOrderRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) throw error;
  return (data ?? []).map((row) => mapOrderRow(row as Record<string, unknown>));
}

export async function updateAdminOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }
  const { error } = await supabase
    .from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', orderId);

  if (error) throw error;
}

export async function deleteAdminOrder(orderId: string): Promise<void> {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }
  const { error } = await supabase.from('orders').delete().eq('id', orderId);
  if (error) throw error;
}

export async function ensureUserProfile(
  user: AuthUser,
  defaults: {
    displayName?: string;
    city?: string;
    phone?: string;
    preferredSize?: SizeCode;
    wishlistIds?: string[];
    theme: ThemeMode;
    lang: Lang;
  }
): Promise<UserProfileDoc> {
  const fallbackName = clampString(
    defaults.displayName || user.displayName || user.email?.split('@')[0] || 'VELOR Member',
    80
  );
  const normalizedDefaultPhone = defaults.phone
    ? normalizePhoneNumber(defaults.phone) || clampString(defaults.phone, 24)
    : '';
  const fallbackDoc: UserProfileDoc = {
    ownerId: user.uid,
    displayName: fallbackName || 'VELOR Member',
    email: clampString(user.email, 160),
    photoUrl: clampString(user.photoURL, 500),
    city: clampString(defaults.city, 60),
    phone: normalizedDefaultPhone,
    preferredSize: sanitizeSize(defaults.preferredSize || 'M'),
    wishlistIds: sanitizeWishlistIds(defaults.wishlistIds ?? []),
    theme: defaults.theme,
    lang: defaults.lang,
  };

  if (!supabase) return fallbackDoc;

  try {
    const { data: existing, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.uid)
      .maybeSingle();

    if (error) return fallbackDoc;

    if (existing) {
      const mergedWishlist = sanitizeWishlistIds([
        ...((existing.wishlist_ids as string[] | null) ?? []),
        ...(defaults.wishlistIds ?? []),
      ]);
      const shouldUpdate =
        Boolean(defaults.displayName && defaults.displayName.trim().length >= 2) ||
        Boolean(defaults.city && defaults.city.trim()) ||
        Boolean(normalizedDefaultPhone) ||
        mergedWishlist.length !== ((existing.wishlist_ids as string[] | null) ?? []).length;

      const resolvedName = clampString(
        defaults.displayName && defaults.displayName.trim().length >= 2
          ? defaults.displayName
          : String(existing.display_name ?? fallbackDoc.displayName),
        80
      );
      const resolvedCity = clampString(defaults.city || String(existing.city ?? ''), 60);
      const existingPhone = String(existing.phone ?? '');
      const resolvedPhone = clampString(
        normalizedDefaultPhone || (existingPhone ? normalizePhoneNumber(existingPhone) || existingPhone : ''),
        24
      );
      const resolvedSize = sanitizeSize(defaults.preferredSize || String(existing.preferred_size ?? 'M'));
      const resolvedPhoto = clampString(user.photoURL ?? String(existing.photo_url ?? ''), 500);

      if (shouldUpdate) {
        await supabase
          .from('profiles')
          .update({
            display_name: resolvedName,
            photo_url: resolvedPhoto,
            city: resolvedCity,
            phone: resolvedPhone,
            preferred_size: resolvedSize,
            wishlist_ids: mergedWishlist,
            theme: defaults.theme,
            lang: defaults.lang,
            updated_at: new Date().toISOString(),
          })
          .eq('id', user.uid);
      }

      return {
        ownerId: user.uid,
        displayName: resolvedName || 'VELOR Member',
        email: String(existing.email ?? fallbackDoc.email),
        photoUrl: resolvedPhoto,
        city: resolvedCity,
        phone: resolvedPhone,
        preferredSize: resolvedSize,
        wishlistIds: mergedWishlist,
        theme: existing.theme === 'dark' ? 'dark' : 'light',
        lang: existing.lang === 'en' ? 'en' : 'ar',
      };
    }

    await supabase.from('profiles').insert({
      id: user.uid,
      display_name: fallbackDoc.displayName,
      email: fallbackDoc.email,
      photo_url: fallbackDoc.photoUrl ?? '',
      city: fallbackDoc.city,
      phone: fallbackDoc.phone,
      preferred_size: fallbackDoc.preferredSize,
      wishlist_ids: fallbackDoc.wishlistIds,
      theme: fallbackDoc.theme,
      lang: fallbackDoc.lang,
    });

    return fallbackDoc;
  } catch {
    return fallbackDoc;
  }
}

export async function updateUserProfileFields(
  userId: string,
  fields: {
    displayName: string;
    city: string;
    phone: string;
    preferredSize: SizeCode;
    photoUrl?: string;
  }
): Promise<void> {
  if (!supabase) return;
  const normalizedPhone = fields.phone.trim()
    ? normalizePhoneNumber(fields.phone) || clampString(fields.phone, 24)
    : '';
  const { error } = await supabase
    .from('profiles')
    .upsert(
      {
        id: userId,
        display_name: clampString(fields.displayName, 80) || 'VELOR Member',
        photo_url: clampString(fields.photoUrl, 500),
        city: clampString(fields.city, 60),
        phone: normalizedPhone,
        preferred_size: sanitizeSize(fields.preferredSize),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
  if (error) {
    if (error.code === '23505' || error.message.toLowerCase().includes('phone')) {
      throw new Error('PHONE_ALREADY_REGISTERED');
    }
    throw error;
  }
}

export async function syncUserWishlist(userId: string, wishlistIds: string[]): Promise<void> {
  if (!supabase) return;
  await supabase
    .from('profiles')
    .update({
      wishlist_ids: sanitizeWishlistIds(wishlistIds),
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);
}

export async function syncUserPreferences(
  userId: string,
  theme: ThemeMode,
  lang: Lang
): Promise<void> {
  if (!supabase) return;
  await supabase
    .from('profiles')
    .update({
      theme,
      lang,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);
}

const COLLECTION_HERO_STORAGE_KEY = 'velor_collection_hero_v1';

export function sanitizeCollectionHeroConfig(raw: unknown): CollectionHeroConfig {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const kickerObj = (obj.kicker && typeof obj.kicker === 'object' ? obj.kicker : {}) as Record<string, unknown>;
  const titleObj = (obj.title && typeof obj.title === 'object' ? obj.title : {}) as Record<string, unknown>;
  const subObj = (obj.subtitle && typeof obj.subtitle === 'object' ? obj.subtitle : {}) as Record<string, unknown>;

  return {
    image: sanitizeImageValue(
      typeof obj.image === 'string' ? obj.image : '',
      DEFAULT_COLLECTION_HERO.image
    ),
    kicker: {
      ar:
        typeof kickerObj.ar === 'string' && kickerObj.ar.trim()
          ? clampString(kickerObj.ar, 120)
          : DEFAULT_COLLECTION_HERO.kicker.ar,
      en:
        typeof kickerObj.en === 'string' && kickerObj.en.trim()
          ? clampString(kickerObj.en, 120)
          : DEFAULT_COLLECTION_HERO.kicker.en,
    },
    title: {
      ar:
        typeof titleObj.ar === 'string' && titleObj.ar.trim()
          ? clampString(titleObj.ar, 100)
          : DEFAULT_COLLECTION_HERO.title.ar,
      en:
        typeof titleObj.en === 'string' && titleObj.en.trim()
          ? clampString(titleObj.en, 100)
          : DEFAULT_COLLECTION_HERO.title.en,
    },
    subtitle: {
      ar:
        typeof subObj.ar === 'string' && subObj.ar.trim()
          ? clampString(subObj.ar, 280)
          : DEFAULT_COLLECTION_HERO.subtitle.ar,
      en:
        typeof subObj.en === 'string' && subObj.en.trim()
          ? clampString(subObj.en, 280)
          : DEFAULT_COLLECTION_HERO.subtitle.en,
    },
  };
}

export function readLocalCollectionHero(): CollectionHeroConfig {
  if (typeof window === 'undefined') return DEFAULT_COLLECTION_HERO;
  try {
    const raw = window.localStorage.getItem(COLLECTION_HERO_STORAGE_KEY);
    return raw ? sanitizeCollectionHeroConfig(JSON.parse(raw)) : DEFAULT_COLLECTION_HERO;
  } catch {
    return DEFAULT_COLLECTION_HERO;
  }
}

export function writeLocalCollectionHero(config: CollectionHeroConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COLLECTION_HERO_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}

export async function fetchCollectionHeroConfig(): Promise<CollectionHeroConfig> {
  const local = readLocalCollectionHero();
  if (!supabase) return local;
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
      .eq('id', 'collection_hero')
      .maybeSingle();

    if (error || !data?.value) return local;
    const clean = sanitizeCollectionHeroConfig(data.value);
    writeLocalCollectionHero(clean);
    return clean;
  } catch {
    return local;
  }
}

export async function upsertCollectionHeroConfig(
  config: CollectionHeroConfig
): Promise<CollectionHeroConfig> {
  const clean = sanitizeCollectionHeroConfig(config);
  writeLocalCollectionHero(clean);
  if (!supabase) return clean;

  const { error } = await supabase
    .from('site_settings')
    .upsert(
      {
        id: 'collection_hero',
        value: clean,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

  if (error) throw error;
  return clean;
}
