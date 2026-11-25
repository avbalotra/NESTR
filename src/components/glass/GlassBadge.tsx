import React from 'react';

export type GlassBadgeVariant =
  | 'sage'
  | 'clay'
  | 'forest'
  | 'champagne'
  | 'verified'
  | 'neutral';

export type GlassBadgeSize = 'sm' | 'md';

export interface GlassBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: GlassBadgeVariant;
  size?: GlassBadgeSize;
  dot?: boolean;
  pulse?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const variantStyles: Record<
  GlassBadgeVariant,
  { container: string; dot: string }
> = {
  sage: {
    container: 'bg-[#DCE7DC] text-[#345348] border-transparent',
    dot: 'bg-[#345348]',
  },
  clay: {
    container: 'bg-[#F4F5F1] text-[#BD8062] border-[#E9EBE6]',
    dot: 'bg-[#BD8062]',
  },
  forest: {
    container: 'bg-[#345348] text-white border-transparent',
    dot: 'bg-[#DCE7DC]',
  },
  champagne: {
    container: 'bg-[#F8F7F3] text-[#856E52] border-[#E9EBE6]',
    dot: 'bg-[#856E52]',
  },
  verified: {
    container: 'bg-[#DCE7DC] text-[#243B35] border-transparent',
    dot: 'bg-[#345348]',
  },
  neutral: {
    container: 'bg-[#F4F5F1] text-[#252B28] border-[#E9EBE6]',
    dot: 'bg-[#858C87]',
  },
};

const sizeStyles: Record<GlassBadgeSize, string> = {
  sm: 'px-2 py-0.5 text-[10px] gap-1',
  md: 'px-2.5 py-0.5 text-xs gap-1.5',
};

export const GlassBadge: React.FC<GlassBadgeProps> = ({
  variant = 'neutral',
  size = 'md',
  dot = false,
  pulse = false,
  icon,
  children,
  className = '',
  ...props
}) => {
  const styles = variantStyles[variant];

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full border select-none ${styles.container} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {dot && (
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          {pulse && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${styles.dot}`}
            />
          )}
          <span
            className={`relative inline-flex rounded-full h-1.5 w-1.5 ${styles.dot}`}
          />
        </span>
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};

export default GlassBadge;
