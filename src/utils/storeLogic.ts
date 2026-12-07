import type { CategoryId, Lang, Product, SizeCode, SortOption } from '../data/products';

export interface CartItem {
  key: string;
  productId: string;
  name: Record<Lang, string>;
  image: string;
  imagePosition?: string;
  size: SizeCode;
  colorId: string;
  colorLabel: Record<Lang, string>;
  colorHex: string;
  unitPriceEgp: number;
  unitPriceUsd: number;
  quantity: number;
}

export interface PromoResult {
  code: string;
  discountPercent: number;
  valid: boolean;
}

export interface CartTotals {
  itemCount: number;
  subtotalEgp: number;
  subtotalUsd: number;
  discountPercent: number;
  discountEgp: number;
  discountUsd: number;
  shippingEgp: number;
  shippingUsd: number;
  freeShippingUnlocked: boolean;
  remainingForFreeShippingEgp: number;
  remainingForFreeShippingUsd: number;
  totalEgp: number;
  totalUsd: number;
}

export type DrapePreference = 'tailored' | 'relaxed' | 'oversized';

export type PaymentMethod = 'cod' | 'vodafone_cash' | 'instapay';

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: PaymentMethod;
}

/** Ephemeral payment fields kept strictly in React memory — NEVER persisted to localStorage or Firestore. */
export interface EphemeralPaymentDetails {
  vodafonePhone?: string;
  vodafoneRef?: string;
  instapayAccount?: string;
  instapayRef?: string;
}

export type CheckoutErrors = Partial<
  Record<keyof CheckoutFormData | keyof EphemeralPaymentDetails, string>
>;

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  items: CartItem[];
  totals: CartTotals;
  customer: CheckoutFormData;
  /** Safe masked summary for local receipt display (e.g. "InstaPay · ka***@instapay"). */
  paymentSummary?: string;
  promoCode: string | null;
}

export const VELOR_VODAFONE_CASH_NUMBER = '+201022973345';
export const VELOR_INSTAPAY_HANDLE = 'velor@instapay';
export const VELOR_CONTACT_PHONE = '+201022973345';

export const SHIPPING_FEE_EGP = 95;
export const SHIPPING_FEE_USD = 2;

const PROMO_CODES: Record<string, number> = {
  VELOR10: 10,
  WELCOME15: 15,
};

export function makeCartItemKey(productId: string, size: SizeCode, colorId: string): string {
  return `${productId}__${size}__${colorId}`;
}

export function evaluatePromoCode(rawCode: string): PromoResult {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return { code: '', discountPercent: 0, valid: false };
  }
  const discountPercent = PROMO_CODES[normalized];
  if (discountPercent) {
    return { code: normalized, discountPercent, valid: true };
  }
  return { code: normalized, discountPercent: 0, valid: false };
}

export function filterAndSortProducts(
  products: Product[],
  options: {
    category: CategoryId;
    query: string;
    sortBy: SortOption;
    wishlistIds?: string[];
    onlyWishlist?: boolean;
  }
): Product[] {
  const { category, query, sortBy, wishlistIds = [], onlyWishlist = false } = options;
  const trimmedQuery = query.trim().toLowerCase();

  let list = products.filter((product) => {
    if (onlyWishlist && !wishlistIds.includes(product.id)) {
      return false;
    }
    if (category !== 'all' && !product.categories.includes(category)) {
      return false;
    }
    if (trimmedQuery) {
      const haystack = [
        product.name.ar,
        product.name.en,
        product.subtitle.ar,
        product.subtitle.en,
        product.description.ar,
        product.description.en,
        product.fabricSpec.ar,
        product.fabricSpec.en,
        ...product.colors.flatMap((c) => [c.label.ar, c.label.en]),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(trimmedQuery);
    }
    return true;
  });

  if (sortBy === 'price-asc') {
    list = [...list].sort((a, b) => a.priceEgp - b.priceEgp);
  } else if (sortBy === 'price-desc') {
    list = [...list].sort((a, b) => b.priceEgp - a.priceEgp);
  } else if (sortBy === 'rating') {
    list = [...list].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  }

  return list;
}

export function addToCart(
  items: CartItem[],
  product: Product,
  size: SizeCode,
  colorId: string
): CartItem[] {
  if (!product.availableSizes.includes(size)) {
    return items;
  }
  const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];
  const key = makeCartItemKey(product.id, size, color.id);
  const existing = items.find((item) => item.key === key);

  if (existing) {
    return items.map((item) =>
      item.key === key ? { ...item, quantity: Math.min(item.quantity + 1, 10) } : item
    );
  }

  return [
    ...items,
    {
      key,
      productId: product.id,
      name: product.name,
      image: product.image,
      imagePosition: product.imagePosition,
      size,
      colorId: color.id,
      colorLabel: color.label,
      colorHex: color.hex,
      unitPriceEgp: product.priceEgp,
      unitPriceUsd: product.priceUsd,
      quantity: 1,
    },
  ];
}

export function updateCartQuantity(items: CartItem[], key: string, delta: number): CartItem[] {
  return items
    .map((item) => {
      if (item.key !== key) return item;
      return { ...item, quantity: Math.min(item.quantity + delta, 10) };
    })
    .filter((item) => item.quantity > 0);
}

export function removeFromCart(items: CartItem[], key: string): CartItem[] {
  return items.filter((item) => item.key !== key);
}

export function calculateCartTotals(items: CartItem[], promoCode: string | null): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalEgp = items.reduce((sum, item) => sum + item.unitPriceEgp * item.quantity, 0);
  const subtotalUsd = items.reduce((sum, item) => sum + item.unitPriceUsd * item.quantity, 0);

  const promo = promoCode ? evaluatePromoCode(promoCode) : { valid: false, discountPercent: 0, code: '' };
  const discountPercent = promo.valid ? promo.discountPercent : 0;
  const discountEgp = Math.round((subtotalEgp * discountPercent) / 100);
  const discountUsd = Math.round(((subtotalUsd * discountPercent) / 100) * 100) / 100;

  const afterDiscountEgp = Math.max(0, subtotalEgp - discountEgp);
  const afterDiscountUsd = Math.max(0, Math.round((subtotalUsd - discountUsd) * 100) / 100);

  const shippingEgp = itemCount === 0 ? 0 : SHIPPING_FEE_EGP;
  const shippingUsd = itemCount === 0 ? 0 : SHIPPING_FEE_USD;

  return {
    itemCount,
    subtotalEgp,
    subtotalUsd,
    discountPercent,
    discountEgp,
    discountUsd,
    shippingEgp,
    shippingUsd,
    freeShippingUnlocked: false,
    remainingForFreeShippingEgp: 0,
    remainingForFreeShippingUsd: 0,
    totalEgp: afterDiscountEgp + shippingEgp,
    totalUsd: Math.round((afterDiscountUsd + shippingUsd) * 100) / 100,
  };
}

export function recommendSize(params: {
  heightCm: number;
  weightKg: number;
  fitPreference: DrapePreference;
}): SizeCode {
  const clampedH = Math.min(210, Math.max(145, params.heightCm));
  const clampedW = Math.min(140, Math.max(40, params.weightKg));
  // Weighted body index tuned for relaxed unisex sharwal tailoring
  const score = clampedW + (clampedH - 165) * 0.42;

  let index = 2; // M default
  if (score < 58) index = 0; // XS
  else if (score < 68) index = 1; // S
  else if (score < 80) index = 2; // M
  else if (score < 93) index = 3; // L
  else index = 4; // XL

  if (params.fitPreference === 'tailored') index = Math.max(0, index - 1);
  if (params.fitPreference === 'oversized') index = Math.min(4, index + 1);

  const sizes: SizeCode[] = ['XS', 'S', 'M', 'L', 'XL'];
  return sizes[index];
}

function maskInstapayAccount(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.includes('@')) {
    const [userPart, domainPart] = trimmed.split('@');
    if (userPart && domainPart) {
      const visible = userPart.slice(0, Math.min(2, userPart.length));
      return `InstaPay · ${visible}***@${domainPart.toLowerCase()}`;
    }
  }
  const digits = trimmed.replace(/[^\d]/g, '');
  if (digits.length >= 4) {
    return `InstaPay •••• ${digits.slice(-4)}`;
  }
  return undefined;
}

export function buildSafePaymentSummary(
  method: PaymentMethod,
  details?: EphemeralPaymentDetails
): string | undefined {
  if (method === 'instapay') {
    return maskInstapayAccount(details?.instapayAccount ?? '') ?? 'InstaPay';
  }
  if (method === 'vodafone_cash') {
    const digits = (details?.vodafonePhone ?? '').replace(/[^\d]/g, '');
    if (digits.length >= 4) {
      return `Vodafone Cash •••• ${digits.slice(-4)}`;
    }
    return 'Vodafone Cash';
  }
  return undefined;
}

export function validateCheckoutForm(
  form: CheckoutFormData,
  lang: Lang,
  paymentDetails?: EphemeralPaymentDetails
): CheckoutErrors {
  const errors: CheckoutErrors = {};
  const name = form.fullName.trim();
  const digitsOnly = form.phone.replace(/[^\d]/g, '');
  const city = form.city.trim();
  const address = form.address.trim();

  if (name.length < 3) {
    errors.fullName =
      lang === 'ar'
        ? 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل).'
        : 'Please enter your full name (at least 3 characters).';
  }

  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.phone =
      lang === 'ar'
        ? 'يرجى إدخال رقم موبايل صحيح (10 إلى 15 رقماً).'
        : 'Please enter a valid phone number (10–15 digits).';
  }

  if (!city) {
    errors.city =
      lang === 'ar' ? 'يرجى اختيار المحافظة أو المدينة.' : 'Please select your city.';
  }

  if (address.length < 8) {
    errors.address =
      lang === 'ar'
        ? 'يرجى إدخال عنوان واضح يشمل الشارع ورقم المبنى.'
        : 'Please enter a complete street address (at least 8 characters).';
  }

  if (form.paymentMethod === 'instapay') {
    const rawAccount = (paymentDetails?.instapayAccount ?? '').trim();
    const isIpaHandle = /^[a-zA-Z0-9._-]{2,40}@[a-zA-Z0-9.-]{2,30}$/.test(rawAccount);
    const rawDigits = rawAccount.replace(/[^\d]/g, '');
    const normalizedMobile =
      rawDigits.startsWith('20') && rawDigits.length === 12
        ? `0${rawDigits.slice(2)}`
        : rawDigits;
    const isEgyptMobile = !rawAccount.includes('@') && /^01[0125]\d{8}$/.test(normalizedMobile);

    if (!isIpaHandle && !isEgyptMobile) {
      errors.instapayAccount =
        lang === 'ar'
          ? 'أدخل عنوان إنستا باي صحيح (مثل name@instapay) أو رقم موبايل مصري (11 رقماً).'
          : 'Enter a valid InstaPay address (e.g. name@instapay) or 11-digit Egyptian mobile.';
    }

    const ref = (paymentDetails?.instapayRef ?? '').trim();
    if (ref.length > 0 && (ref.length < 4 || ref.length > 24)) {
      errors.instapayRef =
        lang === 'ar'
          ? 'الرقم المرجعي يجب أن يكون بين 4 و24 رمزاً.'
          : 'Reference code must be 4–24 characters.';
    }
  }

  if (form.paymentMethod === 'vodafone_cash') {
    const rawWallet = (paymentDetails?.vodafonePhone ?? '').replace(/[^\d]/g, '');
    const normalizedWallet = rawWallet.startsWith('20') && rawWallet.length === 12 ? `0${rawWallet.slice(2)}` : rawWallet;
    if (!/^010\d{8}$/.test(normalizedWallet)) {
      errors.vodafonePhone =
        lang === 'ar'
          ? 'يرجى إدخال رقم فودافون كاش صحيح (11 رقماً يبدأ بـ 010).'
          : 'Enter a valid Vodafone Cash number (11 digits starting with 010).';
    }
    const ref = (paymentDetails?.vodafoneRef ?? '').trim();
    if (ref.length > 0 && (ref.length < 4 || ref.length > 24)) {
      errors.vodafoneRef =
        lang === 'ar'
          ? 'الرقم المرجعي يجب أن يكون بين 4 و24 رمزاً.'
          : 'Reference code must be 4–24 characters.';
    }
  }

  return errors;
}

export function formatPrice(egp: number, _usd: number, lang: Lang): string {
  const formatted = Math.round(egp).toLocaleString('en-US');
  if (lang === 'ar') {
    return `${formatted} ج.م`;
  }
  return `EGP ${formatted}`;
}

export function toggleWishlistId(ids: string[], productId: string): string[] {
  return ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId];
}

export function generateOrderNumber(seed = Date.now()): string {
  const num = 1000 + (Math.abs(seed) % 9000);
  return `VLR-${num}`;
}

export interface ProfileFormErrors {
  displayName?: string;
  phone?: string;
}

export function validateMemberProfile(
  input: { displayName: string; phone: string },
  lang: Lang,
  requireName = true
): ProfileFormErrors {
  const errors: ProfileFormErrors = {};
  const trimmedName = input.displayName.trim();
  const trimmedPhone = input.phone.trim();

  if (requireName && trimmedName.length < 2) {
    errors.displayName =
      lang === 'ar'
        ? 'يرجى إدخال اسم من حرفين على الأقل.'
        : 'Please enter a name (at least 2 characters).';
  } else if (trimmedName.length > 80) {
    errors.displayName =
      lang === 'ar'
        ? 'الاسم طويل جداً (الحد الأقصى 80 حرفاً).'
        : 'Name must be 80 characters or fewer.';
  }

  if (trimmedPhone.length > 0) {
    const digits = trimmedPhone.replace(/[^\d]/g, '');
    if (digits.length < 10 || digits.length > 15) {
      errors.phone =
        lang === 'ar'
          ? 'رقم الموبايل يجب أن يحتوي على 10 إلى 15 رقماً.'
          : 'Phone number must be 10–15 digits.';
    }
  }

  return errors;
}

export function getInitials(nameOrEmail: string | null | undefined): string {
  const raw = (nameOrEmail ?? '').trim();
  if (!raw) return 'V';
  const parts = raw.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return raw.slice(0, 2).toUpperCase();
}

export function getIntroChapterIndex(seconds: number): number {
  if (seconds < 1.25) return 0;
  if (seconds < 2.35) return 1;
  if (seconds < 3.45) return 2;
  if (seconds < 4.55) return 3;
  return 4;
}

