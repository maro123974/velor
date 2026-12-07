import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { EGYPT_CITIES, type Lang } from '../data/products';
import { COPY } from '../data/translations';
import {
  VELOR_INSTAPAY_HANDLE,
  VELOR_VODAFONE_CASH_NUMBER,
  buildSafePaymentSummary,
  calculateCartTotals,
  evaluatePromoCode,
  formatPrice,
  generateOrderNumber,
  validateCheckoutForm,
  type CartItem,
  type CheckoutErrors,
  type CheckoutFormData,
  type EphemeralPaymentDetails,
  type OrderRecord,
  type PaymentMethod,
} from '../utils/storeLogic';
import { ResilientImage } from './ResilientImage';

export type DrawerView = 'bag' | 'checkout' | 'confirmed' | 'orders';

interface CartDrawerProps {
  open: boolean;
  initialView?: DrawerView;
  lang: Lang;
  items: CartItem[];
  promoCode: string | null;
  orders: OrderRecord[];
  prefillCustomer?: { fullName?: string; phone?: string; city?: string };
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onSetPromoCode: (code: string | null) => void;
  onOrderPlaced: (order: OrderRecord) => void;
}

const INITIAL_FORM: CheckoutFormData = {
  fullName: '',
  phone: '',
  city: '',
  address: '',
  paymentMethod: 'cod',
};

const INITIAL_PAYMENT_DETAILS: EphemeralPaymentDetails = {
  vodafonePhone: '',
  vodafoneRef: '',
  instapayAccount: '',
  instapayRef: '',
};

export function CartDrawer({
  open,
  initialView = 'bag',
  lang,
  items,
  promoCode,
  orders,
  prefillCustomer,
  onClose,
  onUpdateQty,
  onRemove,
  onSetPromoCode,
  onOrderPlaced,
}: CartDrawerProps) {
  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const [view, setView] = useState<DrawerView>(initialView);
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [paymentDetails, setPaymentDetails] = useState<EphemeralPaymentDetails>(
    INITIAL_PAYMENT_DETAILS
  );
  const [copiedWallet, setCopiedWallet] = useState(false);
  const [copiedInstapay, setCopiedInstapay] = useState(false);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (open) {
      setView(initialView);
      setPromoError('');
      setErrors({});
      setCopiedWallet(false);
      setCopiedInstapay(false);
      if (prefillCustomer) {
        setForm((prev) => ({
          ...prev,
          fullName: prev.fullName || prefillCustomer.fullName || '',
          phone: prev.phone || prefillCustomer.phone || '',
          city: prev.city || prefillCustomer.city || '',
        }));
      }
    } else {
      setPaymentDetails(INITIAL_PAYMENT_DETAILS);
    }
  }, [open, initialView, prefillCustomer]);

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

  const totals = calculateCartTotals(items, promoCode);

  const handleApplyPromo = (e: FormEvent) => {
    e.preventDefault();
    const res = evaluatePromoCode(promoInput);
    if (!res.valid) {
      setPromoError(t.promoInvalid);
      return;
    }
    setPromoError('');
    onSetPromoCode(res.code);
    setPromoInput('');
  };

  const handleCopyWallet = () => {
    const clean = VELOR_VODAFONE_CASH_NUMBER.replace(/\s+/g, '');
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(clean).catch(() => {});
    }
    setCopiedWallet(true);
    window.setTimeout(() => setCopiedWallet(false), 2000);
  };

  const handleCopyInstapay = () => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(VELOR_INSTAPAY_HANDLE).catch(() => {});
    }
    setCopiedInstapay(true);
    window.setTimeout(() => setCopiedInstapay(false), 2000);
  };

  const handleSelectPayment = (method: PaymentMethod) => {
    setForm((f) => ({ ...f, paymentMethod: method }));
    setErrors((er) => ({
      ...er,
      vodafonePhone: undefined,
      vodafoneRef: undefined,
      instapayAccount: undefined,
      instapayRef: undefined,
    }));
  };

  const getPaymentLabel = (method: PaymentMethod, summary?: string): string => {
    if (summary) return summary;
    if (method === 'instapay') return t.paymentInstapay;
    if (method === 'vodafone_cash') return t.paymentVodafone;
    return t.paymentCod;
  };

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm(form, lang, paymentDetails);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const paymentSummary = buildSafePaymentSummary(form.paymentMethod, paymentDetails);

    // Strictly persist ONLY safe order metadata — never raw card numbers, expiry, or CVV
    const order: OrderRecord = {
      orderNumber: generateOrderNumber(Date.now()),
      createdAt: new Date().toISOString(),
      items: [...items],
      totals,
      customer: {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        paymentMethod: form.paymentMethod,
      },
      paymentSummary,
      promoCode,
    };
    setLatestOrder(order);
    onOrderPlaced(order);
    setForm(INITIAL_FORM);
    setPaymentDetails(INITIAL_PAYMENT_DETAILS);
    setView('confirmed');
  };

  const cities = EGYPT_CITIES[lang];
  const slideOffset = isRtl ? '-100%' : '100%';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cart-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={t.bagTitle}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-40 flex justify-end bg-[#0A0C0E]/55"
        >
          <motion.aside
            initial={{ x: slideOffset }}
            animate={{ x: 0 }}
            exit={{ x: slideOffset }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full w-full max-w-[440px] flex-col bg-[#F8F6F3] dark:bg-[#121519] text-[#1E1B18] dark:text-[#F2EFEA] dark:border-s dark:border-white/10 shadow-[0_0_60px_rgba(10,12,14,0.3)]"
          >
            {/* Top header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#1E1B18]/10 dark:border-white/10 px-6 py-5">
              <div className="flex items-center gap-2.5">
                {view === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => setView('bag')}
                    aria-label={t.backToBag}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#1E1B18]/6 dark:hover:bg-white/10 transition-colors"
                  >
                    {isRtl ? (
                      <ArrowRight className="h-4 w-4" />
                    ) : (
                      <ArrowLeft className="h-4 w-4" />
                    )}
                  </button>
                )}
                <h2 className="font-editorial text-2xl font-normal text-[#1E1B18] dark:text-[#F2EFEA]">
                  {view === 'bag'
                    ? t.bagTitle
                    : view === 'checkout'
                    ? t.checkoutTitle
                    : view === 'orders'
                    ? t.pastOrdersTitle
                    : t.orderConfirmedTitle}
                </h2>
                {view === 'bag' && totals.itemCount > 0 && (
                  <span className="text-xs tabular-nums text-[#6B655E] dark:text-[#9C968E]">
                    ({totals.itemCount})
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {orders.length > 0 && view === 'bag' && (
                  <button
                    type="button"
                    onClick={() => setView('orders')}
                    className="text-xs font-medium text-[#527E8C] dark:text-[#8FB7C4] hover:text-[#1E1B18] dark:hover:text-white underline-offset-4 hover:underline whitespace-nowrap"
                  >
                    {t.ordersHistoryBtn} ({orders.length})
                  </button>
                )}
                {view === 'orders' && (
                  <button
                    type="button"
                    onClick={() => setView('bag')}
                    className="text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] hover:text-[#1E1B18] dark:hover:text-white underline-offset-4 hover:underline whitespace-nowrap"
                  >
                    {t.bagTitle}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.closeLabel}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#ECE8E2] dark:bg-white/10 text-[#1E1B18] dark:text-[#F2EFEA] hover:bg-[#E1DBD2] dark:hover:bg-white/18 transition-colors"
                >
                  <X className="h-4 w-4" strokeWidth={1.85} />
                </button>
              </div>
            </div>

            {/* BAG VIEW */}
            {view === 'bag' && (
              <>
                {items.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ECE8E2] dark:bg-white/8 text-[#5F5A54] dark:text-[#A9A39A]">
                      <ShoppingBag className="h-7 w-7" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-editorial mt-5 text-2xl text-[#1E1B18] dark:text-[#F2EFEA]">
                      {t.bagEmptyTitle}
                    </h3>
                    <p className="mt-2 max-w-[28ch] text-sm text-[#666059] dark:text-[#9C968E]">
                      {t.bagEmptySubtitle}
                    </p>
                    <button
                      type="button"
                      onClick={onClose}
                      className="mt-7 inline-flex h-11 items-center justify-center rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-7 text-sm font-medium text-[#F8F6F3] dark:text-[#111316] hover:bg-[#2F2A25] dark:hover:bg-white transition-colors"
                    >
                      {t.bagBrowseCta}
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Itemized list */}
                    <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#1E1B18]/8 dark:divide-white/8">
                      {items.map((item) => (
                        <div key={item.key} className="flex gap-4 py-4 first:pt-1">
                          <div className="h-24 w-20 shrink-0 overflow-hidden rounded-[14px] bg-[#DDD8D1] dark:bg-[#1E2228]">
                            <ResilientImage
                              src={item.image}
                              alt={item.name[lang]}
                              fallbackTitle={item.name[lang]}
                              className={`h-full w-full object-cover ${item.imagePosition ?? 'object-center'}`}
                            />
                          </div>

                          <div className="flex flex-1 flex-col justify-between min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h3 className="text-sm font-semibold text-[#1E1B18] dark:text-[#F2EFEA] truncate">
                                  {item.name[lang]}
                                </h3>
                                <p className="mt-0.5 text-xs text-[#6B655E] dark:text-[#9C968E]">
                                  {item.colorLabel[lang]} · {t.sizeLabel}: {item.size}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemove(item.key)}
                                aria-label={t.removeItem(item.name[lang])}
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#7A746C] dark:text-[#9C968E] hover:bg-[#1E1B18]/6 dark:hover:bg-white/10 hover:text-[#1E1B18] dark:hover:text-white transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-3">
                              <div className="inline-flex items-center rounded-full border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25]">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.key, -1)}
                                  aria-label={t.decreaseQty(item.name[lang])}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#1E1B18] dark:text-[#F2EFEA] hover:bg-[#EFECE7] dark:hover:bg-white/10 transition-colors"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span
                                  data-testid={`qty-${item.productId}-${item.size}`}
                                  className="min-w-[24px] text-center text-xs font-semibold tabular-nums"
                                >
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.key, 1)}
                                  aria-label={t.increaseQty(item.name[lang])}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#1E1B18] dark:text-[#F2EFEA] hover:bg-[#EFECE7] dark:hover:bg-white/10 transition-colors"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <span className="text-sm font-semibold tabular-nums text-[#1E1B18] dark:text-[#F2EFEA]">
                                {formatPrice(
                                  item.unitPriceEgp * item.quantity,
                                  item.unitPriceUsd * item.quantity,
                                  lang
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Promo & totals summary footer */}
                    <div className="border-t border-[#1E1B18]/10 dark:border-white/10 bg-[#F3EFE9] dark:bg-[#161A1F] px-6 py-5 space-y-4">
                      {promoCode ? (
                        <div className="flex items-center justify-between rounded-full bg-white dark:bg-[#1F242B] px-4 py-2 text-xs">
                          <span className="font-medium text-[#2E5D6B] dark:text-[#8FB7C4]">
                            {t.promoApplied(promoCode, totals.discountPercent)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onSetPromoCode(null)}
                            className="text-[#6B655E] dark:text-[#A9A39A] hover:text-[#1E1B18] dark:hover:text-white font-medium"
                          >
                            {t.promoRemove}
                          </button>
                        </div>
                      ) : (
                        <form onSubmit={handleApplyPromo} className="space-y-1.5">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={promoInput}
                              onChange={(e) => {
                                setPromoInput(e.target.value);
                                if (promoError) setPromoError('');
                              }}
                              placeholder={t.promoPlaceholder}
                              aria-label={t.promoPlaceholder}
                              className="h-10 flex-1 rounded-full border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-4 text-xs text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#8E877E] dark:placeholder:text-[#7E7870]"
                            />
                            <button
                              type="submit"
                              className="h-10 rounded-full bg-[#E4DFD7] dark:bg-white/12 px-4 text-xs font-medium text-[#1E1B18] dark:text-[#F2EFEA] hover:bg-[#D8D1C7] dark:hover:bg-white/20 transition-colors whitespace-nowrap"
                            >
                              {t.promoApply}
                            </button>
                          </div>
                          {promoError ? (
                            <p role="alert" className="text-[11px] text-[#A23B32] dark:text-[#F09A92] px-2">
                              {promoError}
                            </p>
                          ) : (
                            <p className="text-[11px] text-[#7A746C] dark:text-[#989289] px-2">{t.promoHint}</p>
                          )}
                        </form>
                      )}

                      <dl className="space-y-1.5 text-sm">
                        <div className="flex justify-between text-[#5F5A54] dark:text-[#A9A39A]">
                          <dt>{t.subtotal}</dt>
                          <dd className="tabular-nums">
                            {formatPrice(totals.subtotalEgp, totals.subtotalUsd, lang)}
                          </dd>
                        </div>
                        {totals.discountPercent > 0 && (
                          <div className="flex justify-between text-[#2E5D6B] dark:text-[#8FB7C4]">
                            <dt>
                              {t.discount} ({totals.discountPercent}%)
                            </dt>
                            <dd className="tabular-nums">
                              −{formatPrice(totals.discountEgp, totals.discountUsd, lang)}
                            </dd>
                          </div>
                        )}
                        <div className="flex justify-between text-[#5F5A54] dark:text-[#A9A39A]">
                          <dt>{t.shipping}</dt>
                          <dd data-testid="cart-shipping" className="tabular-nums">
                            {formatPrice(totals.shippingEgp, totals.shippingUsd, lang)}
                          </dd>
                        </div>
                        <div className="flex justify-between border-t border-[#1E1B18]/10 dark:border-white/10 pt-2.5 text-base font-semibold text-[#1E1B18] dark:text-[#F2EFEA]">
                          <dt>{t.total}</dt>
                          <dd data-testid="cart-total" className="tabular-nums">
                            {formatPrice(totals.totalEgp, totals.totalUsd, lang)}
                          </dd>
                        </div>
                      </dl>

                      <button
                        type="button"
                        onClick={() => setView('checkout')}
                        className="flex h-12 w-full items-center justify-center rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] text-sm font-medium text-[#F8F6F3] dark:text-[#111316] hover:bg-[#2F2A25] dark:hover:bg-white transition-colors"
                      >
                        {t.proceedCheckout}
                      </button>
                    </div>
                  </>
                )}
              </>
            )}

            {/* CHECKOUT FORM VIEW */}
            {view === 'checkout' && (
              <form
                onSubmit={handleSubmitOrder}
                noValidate
                className="flex flex-1 flex-col justify-between overflow-y-auto"
              >
                <div className="space-y-4 px-6 py-5">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1.5"
                    >
                      {t.fieldName}
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, fullName: e.target.value }));
                        if (errors.fullName) setErrors((er) => ({ ...er, fullName: undefined }));
                      }}
                      className="h-11 w-full rounded-[14px] border border-[#1E1B18]/16 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-4 text-sm text-[#1E1B18] dark:text-[#F2EFEA]"
                    />
                    {errors.fullName && (
                      <p role="alert" className="mt-1 text-xs text-[#A23B32] dark:text-[#F09A92]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1.5"
                    >
                      {t.fieldPhone}
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      dir="ltr"
                      required
                      placeholder="+20 100 000 0000"
                      value={form.phone}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, phone: e.target.value }));
                        if (errors.phone) setErrors((er) => ({ ...er, phone: undefined }));
                      }}
                      className="h-11 w-full rounded-[14px] border border-[#1E1B18]/16 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-4 text-sm tabular-nums text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#8E877E] text-start"
                    />
                    {errors.phone && (
                      <p role="alert" className="mt-1 text-xs text-[#A23B32] dark:text-[#F09A92]">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-city"
                      className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1.5"
                    >
                      {t.fieldCity}
                    </label>
                    <div className="relative">
                      <select
                        id="checkout-city"
                        required
                        value={form.city}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, city: e.target.value }));
                          if (errors.city) setErrors((er) => ({ ...er, city: undefined }));
                        }}
                        className="h-11 w-full appearance-none rounded-[14px] border border-[#1E1B18]/16 dark:border-white/14 bg-white dark:bg-[#1B1F25] ps-4 pe-9 text-sm text-[#1E1B18] dark:text-[#F2EFEA]"
                      >
                        <option value="">{lang === 'ar' ? 'اختر المحافظة...' : 'Select city...'}</option>
                        {cities.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B655E] dark:text-[#9C968E]"
                      />
                    </div>
                    {errors.city && (
                      <p role="alert" className="mt-1 text-xs text-[#A23B32] dark:text-[#F09A92]">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="block text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1.5"
                    >
                      {t.fieldAddress}
                    </label>
                    <textarea
                      id="checkout-address"
                      rows={3}
                      required
                      value={form.address}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, address: e.target.value }));
                        if (errors.address) setErrors((er) => ({ ...er, address: undefined }));
                      }}
                      className="w-full rounded-[14px] border border-[#1E1B18]/16 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-4 py-3 text-sm text-[#1E1B18] dark:text-[#F2EFEA] resize-none"
                    />
                    {errors.address && (
                      <p role="alert" className="mt-1 text-xs text-[#A23B32] dark:text-[#F09A92]">
                        {errors.address}
                      </p>
                    )}
                  </div>

                  <fieldset className="pt-1">
                    <legend className="text-xs font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-2.5">
                      {t.paymentMethod}
                    </legend>
                    <div className="grid grid-cols-1 gap-2.5">
                      {/* Vodafone Cash */}
                      <div
                        className={`rounded-[16px] border transition-colors overflow-hidden ${
                          form.paymentMethod === 'vodafone_cash'
                            ? 'border-[#1E1B18] dark:border-[#F2EFEA] bg-white dark:bg-[#1F242B] shadow-xs'
                            : 'border-[#1E1B18]/12 dark:border-white/12 bg-white/55 dark:bg-[#181C21] hover:border-[#1E1B18]/28 dark:hover:border-white/25'
                        }`}
                      >
                        <label
                          className={`flex items-center justify-between gap-3 px-4 py-3 cursor-pointer ${
                            form.paymentMethod === 'vodafone_cash'
                              ? 'text-[#1E1B18] dark:text-[#F2EFEA]'
                              : 'text-[#5F5A54] dark:text-[#A9A39A]'
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <input
                              type="radio"
                              name="paymentMethod"
                              value="vodafone_cash"
                              checked={form.paymentMethod === 'vodafone_cash'}
                              onChange={() => handleSelectPayment('vodafone_cash')}
                              className="accent-[#1E1B18] dark:accent-[#8FB7C4] shrink-0"
                            />
                            <span className="min-w-0">
                              <span className="block text-sm font-medium leading-tight">
                                {t.paymentVodafone}
                              </span>
                              <span className="mt-0.5 block text-[11px] text-[#7A746C] dark:text-[#989289]">
                                {t.paymentVodafoneSub}
                              </span>
                            </span>
                          </span>
                          <span className="inline-flex h-8 w-11 shrink-0 items-center justify-center rounded-lg bg-[#E60000] text-white">
                            <Smartphone className="h-4 w-4" strokeWidth={2} />
                          </span>
                        </label>

                        <AnimatePresence initial={false}>
                          {form.paymentMethod === 'vodafone_cash' && (
                            <motion.div
                              key="vodafone-fields"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.22 }}
                              className="overflow-hidden"
                            >
                              <div className="space-y-3 border-t border-[#1E1B18]/10 dark:border-white/10 bg-[#F8F6F3]/80 dark:bg-[#161A1F] px-4 py-3.5">
                                <div className="rounded-[12px] border border-[#E60000]/20 bg-[#E60000]/[0.05] dark:bg-[#E60000]/12 px-3.5 py-2.5">
                                  <p className="text-[11px] font-medium text-[#3F3A35] dark:text-[#E6E1D9]">
                                    {t.vodafoneTransferTitle}
                                  </p>
                                  <div className="mt-1.5 flex items-center justify-between gap-2">
                                    <span
                                      dir="ltr"
                                      className="text-sm font-bold tabular-nums tracking-[0.06em] text-[#B80000] dark:text-[#FF8585]"
                                    >
                                      {VELOR_VODAFONE_CASH_NUMBER}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={handleCopyWallet}
                                      className="inline-flex h-7 items-center gap-1 rounded-full bg-white dark:bg-[#1F242B] px-2.5 text-[11px] font-medium text-[#1E1B18] dark:text-[#F2EFEA] border border-[#1E1B18]/12 dark:border-white/14 hover:bg-[#EFECE7] dark:hover:bg-white/15 transition-colors whitespace-nowrap"
                                    >
                                      {copiedWallet ? (
                                        <>
                                          <Check className="h-3 w-3 text-[#2E7D4F]" />
                                          <span>{t.vodafoneCopied}</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="h-3 w-3" />
                                          <span>{t.vodafoneCopy}</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                  <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#6B655E] dark:text-[#B9B3AA]">
                                    {t.vodafoneTransferHint}
                                  </p>
                                </div>

                                <div>
                                  <label
                                    htmlFor="checkout-vodafone-phone"
                                    className="block text-[11px] font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                                  >
                                    {t.vodafonePhoneLabel}
                                  </label>
                                  <input
                                    id="checkout-vodafone-phone"
                                    type="tel"
                                    dir="ltr"
                                    inputMode="numeric"
                                    placeholder={t.vodafonePhonePlaceholder}
                                    value={paymentDetails.vodafonePhone ?? ''}
                                    onChange={(e) => {
                                      setPaymentDetails((p) => ({
                                        ...p,
                                        vodafonePhone: e.target.value,
                                      }));
                                      if (errors.vodafonePhone)
                                        setErrors((er) => ({ ...er, vodafonePhone: undefined }));
                                    }}
                                    className="h-10 w-full rounded-[11px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3 text-xs tabular-nums text-start text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#9A938A]"
                                  />
                                  {errors.vodafonePhone && (
                                    <p role="alert" className="mt-1 text-[11px] text-[#A23B32] dark:text-[#F09A92]">
                                      {errors.vodafonePhone}
                                    </p>
                                  )}
                                </div>

                                <div>
                                  <label
                                    htmlFor="checkout-vodafone-ref"
                                    className="block text-[11px] font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                                  >
                                    {t.vodafoneRefLabel}
                                  </label>
                                  <input
                                    id="checkout-vodafone-ref"
                                    type="text"
                                    dir="ltr"
                                    maxLength={24}
                                    placeholder={t.vodafoneRefPlaceholder}
                                    value={paymentDetails.vodafoneRef ?? ''}
                                    onChange={(e) => {
                                      setPaymentDetails((p) => ({
                                        ...p,
                                        vodafoneRef: e.target.value,
                                      }));
                                      if (errors.vodafoneRef)
                                        setErrors((er) => ({ ...er, vodafoneRef: undefined }));
                                    }}
                                    className="h-10 w-full rounded-[11px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3 text-xs tabular-nums text-start text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#9A938A]"
                                  />
                                  {errors.vodafoneRef && (
                                    <p role="alert" className="mt-1 text-[11px] text-[#A23B32] dark:text-[#F09A92]">
                                      {errors.vodafoneRef}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* InstaPay */}
                      <div
                        className={`rounded-[16px] border transition-colors overflow-hidden ${
                          form.paymentMethod === 'instapay'
                            ? 'border-[#1E1B18] dark:border-[#F2EFEA] bg-white dark:bg-[#1F242B] shadow-xs'
                            : 'border-[#1E1B18]/12 dark:border-white/12 bg-white/55 dark:bg-[#181C21] hover:border-[#1E1B18]/28 dark:hover:border-white/25'
                        }`}
                      >
                        <label
                          className={`flex items-center justify-between gap-3 px-4 py-3 cursor-pointer ${
                            form.paymentMethod === 'instapay'
                              ? 'text-[#1E1B18] dark:text-[#F2EFEA]'
                              : 'text-[#5F5A54] dark:text-[#A9A39A]'
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <input
                              type="radio"
                              name="paymentMethod"
                              value="instapay"
                              checked={form.paymentMethod === 'instapay'}
                              onChange={() => handleSelectPayment('instapay')}
                              className="accent-[#1E1B18] dark:accent-[#8FB7C4] shrink-0"
                            />
                            <span className="min-w-0">
                              <span className="block text-sm font-medium leading-tight">
                                {t.paymentInstapay}
                              </span>
                              <span className="mt-0.5 block text-[11px] text-[#7A746C] dark:text-[#989289]">
                                {t.paymentInstapaySub}
                              </span>
                            </span>
                          </span>
                          <span
                            dir="ltr"
                            className="inline-flex h-8 w-11 shrink-0 items-center justify-center rounded-lg bg-[#4B1D7C] text-[9.5px] font-extrabold tracking-tight text-white"
                          >
                            IPN
                          </span>
                        </label>

                        <AnimatePresence initial={false}>
                          {form.paymentMethod === 'instapay' && (
                            <motion.div
                              key="instapay-fields"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.22 }}
                              className="overflow-hidden"
                            >
                              <div className="space-y-3 border-t border-[#1E1B18]/10 dark:border-white/10 bg-[#F8F6F3]/80 dark:bg-[#161A1F] px-4 py-3.5">
                                <div className="rounded-[12px] border border-[#4B1D7C]/22 bg-[#4B1D7C]/[0.06] dark:bg-[#6D35A8]/18 px-3.5 py-2.5">
                                  <p className="text-[11px] font-medium text-[#3F3A35] dark:text-[#E6E1D9]">
                                    {t.instapayTransferTitle}
                                  </p>
                                  <div className="mt-1.5 flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                      <span
                                        dir="ltr"
                                        className="block text-sm font-bold tracking-[0.01em] text-[#4B1D7C] dark:text-[#D5B5FA]"
                                      >
                                        {VELOR_INSTAPAY_HANDLE}
                                      </span>
                                      <span
                                        dir="ltr"
                                        className="block text-[11px] font-semibold tabular-nums text-[#5F5A54] dark:text-[#C5BFB6]"
                                      >
                                        {VELOR_VODAFONE_CASH_NUMBER}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={handleCopyInstapay}
                                      className="inline-flex h-7 items-center gap-1 rounded-full bg-white dark:bg-[#1F242B] px-2.5 text-[11px] font-medium text-[#1E1B18] dark:text-[#F2EFEA] border border-[#1E1B18]/12 dark:border-white/14 hover:bg-[#EFECE7] dark:hover:bg-white/15 transition-colors whitespace-nowrap"
                                    >
                                      {copiedInstapay ? (
                                        <>
                                          <Check className="h-3 w-3 text-[#2E7D4F]" />
                                          <span>{t.vodafoneCopied}</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="h-3 w-3" />
                                          <span>{t.vodafoneCopy}</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                  <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#6B655E] dark:text-[#B9B3AA]">
                                    {t.instapayTransferHint}
                                  </p>
                                </div>

                                <div>
                                  <label
                                    htmlFor="checkout-instapay-account"
                                    className="block text-[11px] font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                                  >
                                    {t.instapayAccountLabel}
                                  </label>
                                  <input
                                    id="checkout-instapay-account"
                                    type="text"
                                    dir="ltr"
                                    autoComplete="off"
                                    placeholder={t.instapayAccountPlaceholder}
                                    value={paymentDetails.instapayAccount ?? ''}
                                    onChange={(e) => {
                                      setPaymentDetails((p) => ({
                                        ...p,
                                        instapayAccount: e.target.value,
                                      }));
                                      if (errors.instapayAccount)
                                        setErrors((er) => ({ ...er, instapayAccount: undefined }));
                                    }}
                                    className="h-10 w-full rounded-[11px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3 text-xs text-start text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#9A938A]"
                                  />
                                  {errors.instapayAccount && (
                                    <p role="alert" className="mt-1 text-[11px] text-[#A23B32] dark:text-[#F09A92]">
                                      {errors.instapayAccount}
                                    </p>
                                  )}
                                </div>

                                <div>
                                  <label
                                    htmlFor="checkout-instapay-ref"
                                    className="block text-[11px] font-medium text-[#4B4640] dark:text-[#C5BFB6] mb-1"
                                  >
                                    {t.instapayRefLabel}
                                  </label>
                                  <input
                                    id="checkout-instapay-ref"
                                    type="text"
                                    dir="ltr"
                                    maxLength={24}
                                    placeholder={t.instapayRefPlaceholder}
                                    value={paymentDetails.instapayRef ?? ''}
                                    onChange={(e) => {
                                      setPaymentDetails((p) => ({
                                        ...p,
                                        instapayRef: e.target.value,
                                      }));
                                      if (errors.instapayRef)
                                        setErrors((er) => ({ ...er, instapayRef: undefined }));
                                    }}
                                    className="h-10 w-full rounded-[11px] border border-[#1E1B18]/14 dark:border-white/14 bg-white dark:bg-[#1B1F25] px-3 text-xs tabular-nums text-start text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#9A938A]"
                                  />
                                  {errors.instapayRef && (
                                    <p role="alert" className="mt-1 text-[11px] text-[#A23B32] dark:text-[#F09A92]">
                                      {errors.instapayRef}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Cash on Delivery */}
                      <label
                        className={`flex items-center justify-between gap-3 rounded-[16px] border px-4 py-3 cursor-pointer transition-colors ${
                          form.paymentMethod === 'cod'
                            ? 'border-[#1E1B18] dark:border-[#F2EFEA] bg-white dark:bg-[#1F242B] text-[#1E1B18] dark:text-[#F2EFEA] shadow-xs'
                            : 'border-[#1E1B18]/12 dark:border-white/12 bg-white/55 dark:bg-[#181C21] text-[#5F5A54] dark:text-[#A9A39A] hover:border-[#1E1B18]/28 dark:hover:border-white/25'
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value="cod"
                            checked={form.paymentMethod === 'cod'}
                            onChange={() => handleSelectPayment('cod')}
                            className="accent-[#1E1B18] dark:accent-[#8FB7C4] shrink-0"
                          />
                          <span className="min-w-0">
                            <span className="block text-sm font-medium leading-tight">
                              {t.paymentCod}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-[#7A746C] dark:text-[#989289]">
                              {t.paymentCodSub}
                            </span>
                          </span>
                        </span>
                        <span className="inline-flex h-8 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EFECE7] dark:bg-white/10 text-[#3F3A35] dark:text-[#E6E1D9]">
                          <Banknote className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                      </label>
                    </div>
                  </fieldset>
                </div>

                <div className="border-t border-[#1E1B18]/10 dark:border-white/10 bg-[#F3EFE9] dark:bg-[#161A1F] px-6 py-5 space-y-3">
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span>
                      {t.total} ({totals.itemCount})
                    </span>
                    <span className="tabular-nums">
                      {formatPrice(totals.totalEgp, totals.totalUsd, lang)}
                    </span>
                  </div>
                  <button
                    type="submit"
                    className="flex h-12 w-full items-center justify-center rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] text-sm font-medium text-[#F8F6F3] dark:text-[#111316] hover:bg-[#2F2A25] dark:hover:bg-white transition-colors"
                  >
                    {t.placeOrder}
                  </button>
                </div>
              </form>
            )}

            {/* ORDER CONFIRMED RECEIPT VIEW */}
            {view === 'confirmed' && latestOrder && (
              <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-8">
                <div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E4ECEF] dark:bg-[#20333B] text-[#3B6B7A] dark:text-[#8FB7C4]">
                    <CheckCircle2 className="h-7 w-7" strokeWidth={1.75} />
                  </div>
                  <p className="mt-5 text-xs tracking-wide text-[#527E8C] dark:text-[#8FB7C4] font-semibold">
                    {t.orderPreparing}
                  </p>
                  <h3 className="font-editorial mt-1 text-3xl text-[#1E1B18] dark:text-[#F2EFEA]">
                    {t.orderNumberLabel}: <span className="tabular-nums">{latestOrder.orderNumber}</span>
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#5F5A54] dark:text-[#A9A39A]">
                    {latestOrder.customer.paymentMethod === 'instapay'
                      ? t.orderDeliveryNoteInstapay
                      : latestOrder.customer.paymentMethod === 'vodafone_cash'
                      ? t.orderDeliveryNoteVodafone
                      : t.orderDeliveryNote}
                  </p>

                  <div className="mt-6 border-t border-[#1E1B18]/10 dark:border-white/10 pt-4 space-y-2.5 text-sm">
                    {latestOrder.items.map((it) => (
                      <div key={it.key} className="flex justify-between gap-3 text-[#3F3A35] dark:text-[#D5CFC6]">
                        <span className="truncate">
                          {it.quantity}× {it.name[lang]} ({it.size})
                        </span>
                        <span className="shrink-0 tabular-nums font-medium">
                          {formatPrice(
                            it.unitPriceEgp * it.quantity,
                            it.unitPriceUsd * it.quantity,
                            lang
                          )}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between border-t border-[#1E1B18]/10 dark:border-white/10 pt-3 font-semibold text-[#1E1B18] dark:text-[#F2EFEA]">
                      <span>{t.total}</span>
                      <span className="tabular-nums">
                        {formatPrice(latestOrder.totals.totalEgp, latestOrder.totals.totalUsd, lang)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#1E1B18]/10 dark:border-white/10 pt-4 text-xs text-[#666059] dark:text-[#9C968E] space-y-1">
                    <p className="font-medium text-[#1E1B18] dark:text-[#F2EFEA]">
                      {latestOrder.customer.fullName}
                    </p>
                    <p dir="ltr" className="text-start tabular-nums">
                      {latestOrder.customer.phone}
                    </p>
                    <p>
                      {latestOrder.customer.city} — {latestOrder.customer.address}
                    </p>
                    <p className="pt-1 text-[#3F3A35] dark:text-[#D5CFC6]">
                      <span className="text-[#7A746C] dark:text-[#989289]">{t.paymentBadgeLabel}: </span>
                      <span className="font-medium">
                        {getPaymentLabel(latestOrder.customer.paymentMethod, latestOrder.paymentSummary)}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-8 flex h-12 w-full items-center justify-center rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] text-sm font-medium text-[#F8F6F3] dark:text-[#111316] hover:bg-[#2F2A25] dark:hover:bg-white transition-colors"
                >
                  {t.continueShopping}
                </button>
              </div>
            )}

            {/* PAST ORDERS HISTORY VIEW */}
            {view === 'orders' && (
              <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-[#1E1B18]/10 dark:divide-white/10">
                {orders.map((ord) => (
                  <div key={ord.orderNumber} className="py-4 first:pt-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums text-[#1E1B18] dark:text-[#F2EFEA]">
                        <Package className="h-4 w-4 text-[#527E8C] dark:text-[#8FB7C4]" />
                        {ord.orderNumber}
                      </span>
                      <span className="text-xs text-[#527E8C] dark:text-[#8FB7C4] font-medium">
                        {t.orderPreparing}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B655E] dark:text-[#9C968E]">
                      {ord.customer.fullName} · {ord.customer.city} ·{' '}
                      {getPaymentLabel(ord.customer.paymentMethod, ord.paymentSummary)}
                    </p>
                    <div className="flex items-center justify-between text-xs text-[#4C4741] dark:text-[#C5BFB6]">
                      <span>{t.resultsCount(ord.totals.itemCount)}</span>
                      <span className="font-semibold tabular-nums text-[#1E1B18] dark:text-[#F2EFEA]">
                        {formatPrice(ord.totals.totalEgp, ord.totals.totalUsd, lang)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
