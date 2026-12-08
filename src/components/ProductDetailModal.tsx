import { useEffect, useState, type FormEvent } from 'react';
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
import { formatPrice, type ProductReview } from '../utils/storeLogic';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: Product | null;
  lang: Lang;
  isFavorite: boolean;
  defaultSizeHint?: SizeCode;
  reviews: ProductReview[];
  defaultReviewerName?: string;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product, size: SizeCode, colorId: string) => void;
  onSubmitReview: (
    productId: string,
    stars: number,
    reviewerName: string,
    comment: string
  ) => Promise<void>;
}

export function ProductDetailModal({
  product,
  lang,
  isFavorite,
  defaultSizeHint,
  reviews,
  defaultReviewerName,
  onClose,
  onToggleFavorite,
  onAddToCart,
  onSubmitReview,
}: ProductDetailModalProps) {
  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const [selectedSize, setSelectedSize] = useState<SizeCode>('M');
  const [selectedColorId, setSelectedColorId] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  // Interactive star rating & review state
  const [ratingStars, setRatingStars] = useState(5);
  const [hoverStars, setHoverStars] = useState(0);
  const [reviewerName, setReviewerName] = useState(defaultReviewerName ?? '');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSaved, setReviewSaved] = useState(false);

  const productId = product?.id ?? '';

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
  }, [productId, defaultSizeHint]);

  useEffect(() => {
    setRatingStars(5);
    setHoverStars(0);
    setReviewerName(defaultReviewerName ?? '');
    setReviewComment('');
    setReviewSaved(false);
  }, [productId, defaultReviewerName]);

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
  }, [productId, onClose]);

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

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!product || submittingReview) return;
    setSubmittingReview(true);
    try {
      await onSubmitReview(product.id, ratingStars, reviewerName.trim(), reviewComment.trim());
      setReviewComment('');
      setReviewSaved(true);
      window.setTimeout(() => setReviewSaved(false), 2600);
    } finally {
      setSubmittingReview(false);
    }
  };

  const activeColor = product?.colors.find((c) => c.id === selectedColorId) ?? product?.colors[0];
  const displayStars = hoverStars || ratingStars;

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
            className="relative flex w-full max-h-[96svh] h-[96svh] sm:h-[94svh] lg:h-[min(680px,88svh)] lg:max-h-[88svh] lg:max-w-[960px] flex-col lg:grid lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] overflow-hidden rounded-t-[28px] lg:rounded-[34px] bg-[#E8E2DA] dark:bg-[#14171B] dark:border dark:border-white/10 shadow-[0_32px_80px_-24px_rgba(10,12,14,0.55)]"
          >
            {/* Visual gallery side */}
            <div className="relative lg:col-span-6 h-[36svh] min-h-[200px] max-h-[340px] lg:max-h-none lg:h-full lg:min-h-0 bg-[#DDD8D1] dark:bg-[#1B1F25] shrink-0 overflow-hidden">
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
                        isFavorite ? 'fill-[#E11D48] text-[#E11D48]' : 'text-white'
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
              <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-4 pb-5 sm:px-7 sm:pt-7 sm:pb-6">
                {/* Tactile sheet grabber cue on mobile */}
                <div
                  aria-hidden="true"
                  className="mx-auto mb-3 h-1 w-9 rounded-full bg-[#1E1B18]/15 dark:bg-white/20 lg:hidden"
                />

                {/* Header row: serif title + soft ivory live star rating */}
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
                    {product.reviewCount > 0 && (
                      <span className="text-[11px] font-normal opacity-70">
                        ({product.reviewCount})
                      </span>
                    )}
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

                {/* Rounded pill size selector */}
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

                {/* Live Customer Star Rating & Reviews Section */}
                <div className="mt-6 border-t border-[#1E1B18]/10 dark:border-white/10 pt-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1E1B18] dark:text-[#F2EFEA]">
                      {t.rateProductTitle}
                    </span>
                    <span className="text-[11px] tabular-nums text-[#6B655E] dark:text-[#9C968E]">
                      {product.rating.toFixed(1)} / 5 · {product.reviewCount}
                    </span>
                  </div>

                  <form onSubmit={handleReviewSubmit} className="mt-2.5 space-y-2.5">
                    <div
                      className="flex items-center gap-1"
                      role="group"
                      aria-label={t.rateProductTitle}
                      onMouseLeave={() => setHoverStars(0)}
                    >
                      {[1, 2, 3, 4, 5].map((starValue) => {
                        const active = starValue <= displayStars;
                        return (
                          <button
                            key={starValue}
                            type="button"
                            onMouseEnter={() => setHoverStars(starValue)}
                            onClick={() => setRatingStars(starValue)}
                            aria-label={t.starLabel(starValue)}
                            aria-pressed={ratingStars === starValue}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/60 dark:hover:bg-white/10 transition-colors"
                          >
                            <Star
                              className={`h-[18px] w-[18px] transition-colors ${
                                active
                                  ? 'fill-[#EAB308] text-[#EAB308]'
                                  : 'text-[#9B948B] dark:text-[#6F6A62]'
                              }`}
                              strokeWidth={1.75}
                            />
                          </button>
                        );
                      })}
                      <span className="ms-2 text-xs font-medium tabular-nums text-[#5F5A54] dark:text-[#A9A39A]">
                        {ratingStars}/5
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {!defaultReviewerName && (
                        <input
                          type="text"
                          maxLength={60}
                          value={reviewerName}
                          onChange={(e) => setReviewerName(e.target.value)}
                          placeholder={t.reviewerNamePlaceholder}
                          className="h-9 rounded-[12px] border border-[#1E1B18]/12 dark:border-white/12 bg-white/75 dark:bg-[#1B1F25] px-3 text-xs text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#8E877E]"
                        />
                      )}
                      <input
                        type="text"
                        maxLength={240}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder={t.reviewCommentPlaceholder}
                        className={`h-9 rounded-[12px] border border-[#1E1B18]/12 dark:border-white/12 bg-white/75 dark:bg-[#1B1F25] px-3 text-xs text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#8E877E] ${
                          defaultReviewerName ? 'sm:col-span-2' : ''
                        }`}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="inline-flex h-8 items-center justify-center rounded-full bg-white/90 dark:bg-white/12 px-4 text-xs font-medium text-[#1E1B18] dark:text-[#F2EFEA] border border-[#1E1B18]/12 dark:border-white/14 hover:bg-white dark:hover:bg-white/20 transition-colors disabled:opacity-60"
                      >
                        {t.submitRatingBtn}
                      </button>

                      {reviewSaved && (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2E5D6B] dark:text-[#8FB7C4]"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {t.ratingSavedToast}
                        </span>
                      )}
                    </div>
                  </form>

                  {/* Recent customer reviews list */}
                  <div className="mt-4 space-y-2">
                    <p className="text-[11px] font-medium text-[#6B655E] dark:text-[#9C968E]">
                      {t.reviewsLabel}
                    </p>
                    {reviews.length === 0 ? (
                      <p className="text-[11px] text-[#7A746C] dark:text-[#8E877E]">
                        {t.noReviewsYet}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {reviews.slice(0, 4).map((rev) => (
                          <div
                            key={rev.id}
                            className="rounded-[12px] bg-white/60 dark:bg-white/6 px-3 py-2 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-[#1E1B18] dark:text-[#F2EFEA] truncate">
                                {rev.reviewerName}
                              </span>
                              <span className="inline-flex items-center gap-0.5 shrink-0 tabular-nums text-[11px]">
                                <Star className="h-3 w-3 fill-[#EAB308] text-[#EAB308]" />
                                {rev.stars}
                              </span>
                            </div>
                            {rev.comment && (
                              <p className="mt-1 text-[11px] leading-relaxed text-[#524C46] dark:text-[#B9B3AA]">
                                {rev.comment}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Pinned bottom contiguous price + rounded Add to Cart CTA */}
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
