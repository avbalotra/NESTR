import React from 'react';

export interface BrandWordmarkProps {
  /** 'light' = dark text for light surfaces, 'dark' = ivory text for dark/glass surfaces */
  tone?: 'light' | 'dark';
  /** Tailwind text-size classes, e.g. "text-base" or "text-lg sm:text-2xl" */
  sizeClassName?: string;
  className?: string;
}

/**
 * Tru-Nest brand wordmark — rendered as TRU-NEST in Plus Jakarta Sans.
 * The hyphen carries the brand's Sage / Forest Green "verified" accent.
 */
export const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  tone = 'light',
  sizeClassName = 'text-base',
  className = '',
}) => {
  const isDark = tone === 'dark';
  return (
    <span
      className={`font-sans font-bold uppercase tracking-[0.06em] leading-none whitespace-nowrap ${
        isDark ? 'text-[#F8F7F3]' : 'text-[#14221E]'
      } ${sizeClassName} ${className}`}
      aria-label="Tru-Nest"
    >
      TRU<span className={isDark ? 'text-[#DCE7DC]' : 'text-[#345348]'}>-</span>NEST
    </span>
  );
};

export default BrandWordmark;
