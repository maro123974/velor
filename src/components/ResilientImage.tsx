import { memo, useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export const ResilientImage = memo(function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'VELOR',
  loading = 'lazy',
  fetchPriority = 'auto',
}: ResilientImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#DDD8D1] via-[#E8E3DC] to-[#CFC8BE] dark:from-[#1B1F25] dark:via-[#15181D] dark:to-[#0F1216] text-[#4C4741] dark:text-[#A9A39A] p-6 text-center ${className}`}
      >
        <span className="font-latin-serif text-xl tracking-[0.28em] opacity-75">VELOR</span>
        <span className="mt-2 text-xs opacity-65 max-w-[18ch]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
});
