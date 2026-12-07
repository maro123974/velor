import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  Share2,
  Star,
} from 'lucide-react';
import {
  ALL_SIZES,
  type Lang,
  type Product,
  type SizeCode,
} from '../data/products';
import { COPY } from '../data/translations';
import { formatPrice } from '../utils/storeLogic';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: Product | null;
  lang: Lang;
  isFavorite: boolean;
  defaultSizeHint?: SizeCode;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product, size: SizeCode, colorId: string) => void;
}

export function ProductDetailModal({
  product,
  lang,
  isFavorite,
  defaultSizeHint,
  onClose,
  onToggleFavorite,
  onAddToCart,
}: ProductDetailModalProps) {
  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const [selectedSize, setSelectedSize] = useState<SizeCode>('M');
  const [selectedColorId, setSelectedColorId] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!product) return;
    const preferred =
      defaultSizeHint && product.availableSizes.includes(defaultSizeHint)
        ? defaultSizeHint
        : product.availableSizes.includes('M')
        ? 'M'
        : product.availableSizes[0];
    setSelectedSize(preferred);
    setSelectedColorId(product.colors[0]?.id ?? '');
    setCopied(false);
    setJustAdded(false);
  }, [product, defaultSizeHint]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  const handleShare = async () => {
    if (!product) return;
    const url = `${window.location.origin}${window.location.pathname}#${product.slug}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard may be unavailable inside sandboxed frames; still show confirmation
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleAdd = () => {
    if (!product || !product.availableSizes.includes(selectedSize)) return;
    onAddToCart(product, selectedSize, selectedColorId);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const activeColor = product?.colors.find((c) => c.id === selectedColorId) ?? product?.colors[0];

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="pdp-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-40 flex items-end lg:items-center justify-center bg-[#0A0C0E]/60 lg:p-5 overflow-hidden"
        >
          <motion.div
            key={product.id}
            initial={{ y: 40, opacity: 0, scale: 0.985 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 32, opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex w-full max-h-[96svh] h-[96svh] sm:h-[94svh] lg:h-[min(640px,88svh)] lg:max-h-[88svh] lg:max-w-[960px] flex-col lg:grid lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] overflow-hidden rounded-t-[28px] lg:rounded-[34px] bg-[#E8E2DA] dark:bg-[#14171B] dark:border dark:border-white/10 shadow-[0_32px_80px_-24px_rgba(10,12,14,0.55)]"
          >
            {/* Visual gallery side — absolute image prevents intrinsic height from stretching the grid */}
            <div className="relative lg:col-span-6 h-[38svh] min-h-[210px] max-h-[360px] lg:max-h-none lg:h-full lg:min-h-0 bg-[#DDD8D1] dark:bg-[#1B1F25] shrink-0 overflow-hidden">
              <ResilientImage
                src={product.image}
                alt={product.name[lang]}
                fallbackTitle={product.name[lang]}
                className={`absolute inset-0 h-full w-full object-cover ${product.imagePosition ?? 'object-center'}`}
              />

              {/* Subtle top scrim for floating frosted circular action controls */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/22 to-transparent"
              />

              {/* Floating circular Back, Share, Favorite buttons */}
              <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.backLabel}
                  className="hero-glass-btn inline-flex h-11 w-11 items-center justify-center rounded-full text-white shadow-sm transition-transform active:scale-95"
                >
                  {isRtl ? (
                    <ArrowRight className="h-5 w-5" strokeWidth={1.75} />
                  ) : (
                    <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
                  )}
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label={copied ? t.copiedLink : t.shareLabel}
                    className="hero-glass-btn inline-flex h-11 w-11 items-center justify-center rounded-full text-white shadow-sm transition-transform active:scale-95"
                  >
                    {copied ? (
                      <Check className="h-[18px] w-[18px]" strokeWidth={2} />
                    ) : (
                      <Share2 className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    )}
                  </button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.86 }}
                    onClick={() => onToggleFavorite(product.id)}
                    aria-pressed={isFavorite}
                    aria-label={
                      isFavorite
                        ? t.favoriteRemove(product.name[lang])
                        : t.favoriteAdd(product.name[lang])
                    }
                    className="hero-glass-btn inline-flex h-11 w-11 items-center justify-center rounded-full text-white shadow-sm"
                  >
                    <Heart
                      className={`h-[19px] w-[19px] transition-colors ${
                        isFavorite ? 'fill-white text-white' : 'text-white'
                      }`}
                      strokeWidth={1.75}
                    />
                  </motion.button>
                </div>
              </div>

              {copied && (
                <div
                  role="status"
                  className="absolute bottom-12 lg:bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-[#1E1B18]/92 px-4 py-1.5 text-xs font-medium text-[#F8F6F3] whitespace-nowrap"
                >
                  {t.copiedLink}
                </div>
              )}
            </div>

            {/* Warm frosted sand-glass contiguous purchase sheet — pinned footer guarantees full CTA visibility */}
            <div className="sand-glass-sheet relative -mt-6 lg:mt-0 lg:col-span-6 flex flex-1 min-h-0 lg:h-full flex-col overflow-hidden rounded-t-[28px] lg:rounded-none">
              <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-4 pb-4 sm:px-7 sm:pt-7 sm:pb-5">
                {/* Tactile sheet grabber cue on mobile */}
                <div
                  aria-hidden="true"
                  className="mx-auto mb-3 h-1 w-9 rounded-full bg-[#1E1B18]/15 dark:bg-white/20 lg:hidden"
                />

                {/* Header row: serif title + soft ivory star rating */}
                <div className="flex items-start justify-between gap-3">
                  <h2
                    id="pdp-title"
                    className="font-editorial text-[26px] sm:text-[36px] font-normal leading-[1.12] text-[#1E1B18] dark:text-[#F2EFEA]"
                  >
                    {product.name[lang]}
                  </h2>

                  <div
                    className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/78 dark:bg-white/10 px-3 py-1 text-xs sm:text-[13px] font-semibold tabular-nums text-[#1E1B18] dark:text-[#F2EFEA] shadow-[0_2px_10px_-4px_rgba(30,27,24,0.12)]"
                    aria-label={`${product.rating} / 5 (${product.reviewCount})`}
                  >
                    <Star className="h-3.5 w-3.5 fill-[#EAB308] text-[#EAB308]" aria-hidden="true" />
                    <span>{product.rating.toFixed(1)}</span>
                  </div>
                </div>

                {/* Editorial description */}
                <p className="mt-2.5 sm:mt-3.5 text-[13.5px] sm:text-[15.5px] leading-[1.6] sm:leading-[1.68] text-[#433E39] dark:text-[#C5BFB6]">
                  {product.description[lang]}
                </p>

                {/* Quiet unboxed fabric specs */}
                <p className="mt-2.5 sm:mt-4 text-[12px] sm:text-[12.5px] text-[#666059] dark:text-[#9C968E]">
                  {product.fabricSpec[lang]}
                  <span className="hidden sm:inline"> · {product.fitType[lang]}</span>
                </p>

                {/* Color selector */}
                <div className="mt-4 sm:mt-6 flex items-center justify-between gap-3">
                  <div className="text-[12px] text-[#6A645D] dark:text-[#9C968E]">
                    <span>{t.colorLabel}: </span>
                    <span className="font-medium text-[#1E1B18] dark:text-[#F2EFEA]">
                      {activeColor?.label[lang]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {product.colors.map((color) => {
                      const active = color.id === selectedColorId;
                      return (
                        <button
                          key={color.id}
                          type="button"
                          onClick={() => setSelectedColorId(color.id)}
                          aria-label={color.label[lang]}
                          aria-pressed={active}
                          className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border transition-all ${
                            active
                              ? 'border-[#1E1B18] dark:border-[#F2EFEA] scale-105 ring-2 ring-[#1E1B18]/18 dark:ring-[#F2EFEA]/25'
                              : 'border-[#1E1B18]/18 dark:border-white/20 hover:border-[#1E1B18]/50 dark:hover:border-white/50'
                          }`}
                        >
                          <span
                            className="h-5 w-5 sm:h-6 sm:w-6 rounded-full border border-black/10 dark:border-white/15"
                            style={{ backgroundColor: color.hex }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Rounded pill size selector — all sizes open and selectable */}
                <div className="mt-4 sm:mt-6">
                  <span className="block text-[12px] tracking-[0.06em] text-[#6A645D] dark:text-[#9C968E]">
                    {t.sizeLabel}
                  </span>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2" role="group" aria-label={t.sizeLabel}>
                    {ALL_SIZES.map((size) => {
                      const available = product.availableSizes.includes(size);
                      const isSelected = available && selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          disabled={!available}
                          onClick={() => available && setSelectedSize(size)}
                          aria-pressed={isSelected}
                          aria-label={available ? size : `${size} (${t.soldOutSize})`}
                          className={`h-10 min-w-[56px] rounded-full px-4 text-sm font-medium tabular-nums transition-colors duration-150 whitespace-nowrap ${
                            isSelected
                              ? 'bg-[#1E1B18] dark:bg-[#F2EFEA] text-[#F8F6F3] dark:text-[#111316] shadow-[0_6px_16px_-6px_rgba(30,27,24,0.45)]'
                              : available
                              ? 'bg-white/75 dark:bg-white/10 text-[#1E1B18] dark:text-[#F2EFEA] hover:bg-white dark:hover:bg-white/18'
                              : 'bg-white/30 dark:bg-white/4 text-[#9B948B] dark:text-[#66615A] line-through cursor-not-allowed'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Pinned bottom contiguous price + rounded Add to Cart CTA — always 100% visible */}
              <div className="shrink-0 flex items-center justify-between gap-4 border-t border-[#1E1B18]/10 dark:border-white/10 bg-[#F4F0EA] dark:bg-[#121519] px-5 py-3.5 sm:px-7 sm:py-4 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
                <div className="shrink-0">
                  <span className="block text-[10.5px] tracking-[0.08em] text-[#6B655E] dark:text-[#9C968E]">
                    {t.priceLabel}
                  </span>
                  <span className="mt-0.5 block text-[22px] sm:text-[26px] font-semibold leading-none tabular-nums text-[#1E1B18] dark:text-[#F2EFEA]">
                    {formatPrice(product.priceEgp, product.priceUsd, lang)}
                  </span>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAdd}
                  className="inline-flex h-12 sm:h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-6 text-[14.5px] sm:text-[15px] font-medium text-[#F8F6F3] dark:text-[#111316] shadow-[0_14px_30px_-14px_rgba(20,18,16,0.65)] transition-colors hover:bg-[#2F2A25] dark:hover:bg-white whitespace-nowrap"
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={2.2} />
                      <span>{t.addedFeedback}</span>
                    </>
                  ) : (
                    <span>{t.addToCart}</span>
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
