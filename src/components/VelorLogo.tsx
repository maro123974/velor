import { memo } from 'react';

interface VelorLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<
  NonNullable<VelorLogoProps['size']>,
  { svg: string; text: string; gap: string }
> = {
  sm: { svg: 'h-6 w-auto', text: 'text-[17px] tracking-[0.26em]', gap: 'gap-1' },
  md: { svg: 'h-7 w-auto', text: 'text-[20px] tracking-[0.28em]', gap: 'gap-1.5' },
  lg: { svg: 'h-10 w-auto', text: 'text-[27px] tracking-[0.3em]', gap: 'gap-2' },
  xl: {
    svg: 'h-16 sm:h-20 w-auto',
    text: 'text-[38px] sm:text-[48px] tracking-[0.32em]',
    gap: 'gap-2.5 sm:gap-3.5',
  },
};

export const VelorLogo = memo(function VelorLogo({
  variant = 'light',
  size = 'md',
  className = '',
}: VelorLogoProps) {
  const palette =
    variant === 'light'
      ? {
          leftStroke: '#F2EFEA',
          rightStroke: '#C6C1B7',
          accentSlash: '#6692A0',
          wordmark: '#F2EFEA',
        }
      : {
          leftStroke: '#1E1B18',
          rightStroke: '#6D6760',
          accentSlash: '#527E8C',
          wordmark: '#1E1B18',
        };

  const dims = SIZE_CLASSES[size];

  return (
    <span
      dir="ltr"
      className={`inline-flex items-end select-none whitespace-nowrap shrink-0 leading-none ${dims.gap} ${className}`}
      aria-label="VELOR"
    >
      {/* Sculpted V monogram: thick left stroke, slender inner slate-teal slash, refined right stroke */}
      <svg
        viewBox="0 0 64 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${dims.svg} block shrink-0 overflow-visible`}
        aria-hidden="true"
      >
        <polygon
          points="31.2,54.8 34.4,22.5 38.2,23.2 33.4,57.5"
          fill={palette.accentSlash}
        />
        <polygon
          points="31.2,65.2 55.6,6 60.4,6 34.4,67.5"
          fill={palette.rightStroke}
        />
        <polygon
          points="4,6 15.2,6 34.4,67.5 29.8,67.5"
          fill={palette.leftStroke}
        />
      </svg>

      {/* Classical serif ELOR wordmark aligned to baseline */}
      <span
        className={`font-latin-serif font-medium inline-flex items-baseline pb-[0.06em] ${dims.text}`}
        style={{ color: palette.wordmark }}
        aria-hidden="true"
      >
        ELOR
      </span>
    </span>
  );
});
