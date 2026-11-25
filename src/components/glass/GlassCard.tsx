import React from 'react';
import { GlassPanelVariant, GlassPanelGlow, GlassPanelRounded } from './GlassPanel';

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: GlassPanelVariant;
  rounded?: GlassPanelRounded;
  glow?: GlassPanelGlow;
  hover?: boolean;
  border?: boolean;
  children?: React.ReactNode;
}

const variantClasses: Record<GlassPanelVariant, string> = {
  dark: 'bg-white text-[#252B28] shadow-minimal-sm',
  elevated: 'bg-white text-[#252B28] shadow-minimal-md',
  warm: 'bg-[#F8F7F3] text-[#252B28] shadow-minimal-xs',
  surface: 'bg-white text-[#252B28] shadow-minimal-sm',
  light: 'bg-white text-[#252B28] shadow-minimal-sm',
};

const roundedClasses: Record<GlassPanelRounded, string> = {
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  '3xl': 'rounded-3xl',
  '4xl': 'rounded-4xl',
  full: 'rounded-full',
};

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  (
    {
      variant = 'surface',
      rounded = '2xl',
      hover = true,
      border = true,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const borderClass = border ? 'border border-[#E9EBE6]' : '';

    const hoverClass = hover
      ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-minimal-hover hover:border-[#DCE7DC] cursor-pointer'
      : 'transition-all duration-150';

    return (
      <div
        ref={ref}
        className={`relative overflow-hidden ${variantClasses[variant]} ${roundedClasses[rounded]} ${borderClass} ${hoverClass} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

GlassCard.displayName = 'GlassCard';

export default GlassCard;
