import { memo } from 'react';
import { Heart, Star } from 'lucide-react';
import type { Lang, Product } from '../data/products';
import { COPY } from '../data/translations';
import { formatPrice } from '../utils/storeLogic';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  lang: Lang;
  index: number;
  isFavorite: boolean;
  onSelect: (product: Product) => void;
  onToggleFavorite: (productId: string) => void;
}

export const ProductCard = memo(function ProductCard({
  product,
  lang,
  index,
  isFavorite,
  onSelect,
  onToggleFavorite,
}: ProductCardProps) {
  const t = COPY[lang];
  const name = product.name[lang];

  return (
    <article className="perf-card group relative flex flex-col">
      {/* Floating circular favorite button — sibling outside main card button */}
      <button
        type="button"
        onClick={() => onToggleFavorite(product.id)}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? t.favoriteRemove(name) : t.favoriteAdd(name)}
        className="card-glass-heart absolute top-3 end-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full transition-[transform,background-color] duration-[var(--velor-dur-fast)] active:scale-[0.86]"
      >
        <Heart
          className={`h-[18px] w-[18px] transition-colors duration-[var(--velor-dur-fast)] ${
            isFavorite
              ? 'fill-[#E11D48] text-[#E11D48]'
              : 'text-white'
          }`}
          strokeWidth={1.75}
        />
      </button>

      {/* Main interactive card button */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        aria-label={t.quickInspect(name)}
        className="flex flex-col text-start w-full rounded-[22px] sm:rounded-[26px] transition-transform duration-[var(--velor-dur-fast)] ease-out group-hover:-translate-y-0.5 focus-visible:outline-offset-4"
      >
        {/* Warm greige studio portrait frame matching reference 1 */}
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[22px] sm:rounded-[26px] bg-[#DDD8D1] dark:bg-[#1B1F25] dark:ring-1 dark:ring-white/8">
          <ResilientImage
            src={product.image}
            alt={name}
            fallbackTitle={name}
            loading={index < 3 ? 'eager' : 'lazy'}
            fetchPriority="low"
            className={`h-full w-full object-cover transition-transform duration-[var(--velor-dur-slow)] ease-out group-hover:scale-[1.03] ${
              product.imagePosition ?? 'object-center'
            }`}
          />
        </div>

        {/* Clean unboxed editorial metadata below card */}
        <div className="mt-3 sm:mt-3.5 px-0.5 flex flex-col gap-0.5">
          <div className="flex items-center justify-between gap-2 text-[12px] text-[#6B655E] dark:text-[#9C968E]">
            <span className="truncate">
              {product.subtitle[lang]}
              {product.isSignature
                ? ` · ${t.signatureTag}`
                : product.isNew
                ? ` · ${t.newTag}`
                : ''}
            </span>
            <span className="inline-flex items-center gap-0.5 shrink-0 tabular-nums text-[#534E48] dark:text-[#C9C3BA]">
              <Star className="h-3 w-3 fill-[#EAB308] text-[#EAB308]" aria-hidden="true" />
              <span>{product.rating.toFixed(1)}</span>
              {product.reviewCount > 0 && (
                <span className="opacity-65">({product.reviewCount})</span>
              )}
            </span>
          </div>

          <h3 className="text-[15px] sm:text-[16px] font-semibold leading-snug text-[#1E1B18] dark:text-[#F2EFEA] group-hover:text-[#426A78] dark:group-hover:text-[#8FB7C4] transition-colors duration-[var(--velor-dur-fast)] line-clamp-1">
            {name}
          </h3>

          <p className="mt-0.5 text-[14px] sm:text-[15px] font-medium tabular-nums text-[#3B3631] dark:text-[#CFC9C0]">
            {formatPrice(product.priceEgp, product.priceUsd, lang)}
          </p>
        </div>
      </button>
    </article>
  );
});
