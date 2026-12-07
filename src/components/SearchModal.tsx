import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import type { Lang, Product } from '../data/products';
import { COPY } from '../data/translations';
import { filterAndSortProducts, formatPrice } from '../utils/storeLogic';
import { ResilientImage } from './ResilientImage';

interface SearchModalProps {
  open: boolean;
  lang: Lang;
  query: string;
  products: Product[];
  onQueryChange: (q: string) => void;
  onSelectProduct: (product: Product) => void;
  onClose: () => void;
}

export function SearchModal({
  open,
  lang,
  query,
  products,
  onQueryChange,
  onSelectProduct,
  onClose,
}: SearchModalProps) {
  const t = COPY[lang];
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const matches = filterAndSortProducts(products, {
    category: 'all',
    query,
    sortBy: 'featured',
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.searchLabel}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-40 flex items-start justify-center bg-[#0A0C0E]/58 px-4 pt-16 sm:pt-24"
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.985 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[600px] overflow-hidden rounded-[28px] bg-[#F8F6F3] dark:bg-[#14171B] dark:border dark:border-white/10 shadow-[0_28px_70px_-20px_rgba(10,12,14,0.45)]"
          >
            <div className="flex items-center gap-3 border-b border-[#1E1B18]/10 dark:border-white/10 px-5 py-4">
              <Search className="h-5 w-5 shrink-0 text-[#6B655E] dark:text-[#9C968E]" strokeWidth={1.75} />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchLabel}
                className="flex-1 bg-transparent text-sm sm:text-[15px] text-[#1E1B18] dark:text-[#F2EFEA] placeholder:text-[#8B847B] dark:placeholder:text-[#7E7870] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label={t.closeLabel}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#EAE5DF] dark:bg-white/10 text-[#1E1B18] dark:text-[#F2EFEA] hover:bg-[#DDD7CE] dark:hover:bg-white/18 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-3">
              {matches.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#6B655E] dark:text-[#9C968E]">
                  {t.searchEmpty}
                </p>
              ) : (
                <ul className="divide-y divide-[#1E1B18]/6 dark:divide-white/8">
                  {matches.map((product) => (
                    <li key={product.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectProduct(product);
                          onClose();
                        }}
                        className="flex w-full items-center gap-4 rounded-[18px] p-2.5 text-start transition-colors hover:bg-[#EFECE7] dark:hover:bg-white/6"
                      >
                        <div className="h-16 w-12 shrink-0 overflow-hidden rounded-[12px] bg-[#DDD8D1] dark:bg-[#1E2228]">
                          <ResilientImage
                            src={product.image}
                            alt={product.name[lang]}
                            fallbackTitle={product.name[lang]}
                            className={`h-full w-full object-cover ${product.imagePosition ?? 'object-center'}`}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#1E1B18] dark:text-[#F2EFEA]">
                            {product.name[lang]}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-[#6B655E] dark:text-[#9C968E]">
                            {product.subtitle[lang]}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-medium tabular-nums text-[#1E1B18] dark:text-[#E6E1D9]">
                          {formatPrice(product.priceEgp, product.priceUsd, lang)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
