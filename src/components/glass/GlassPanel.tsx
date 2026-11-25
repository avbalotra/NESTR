import React from 'react';

export type GlassPanelVariant = 'dark' | 'elevated' | 'warm' | 'surface' | 'light';
export type GlassPanelPadding = 'none' | 'sm' | 'md' | 'lg' | 'xl';
export type GlassPanelRounded = 'xl' | '2xl' | '3xl' | '4xl' | 'full';
export type GlassPanelGlow = 'none' | 'forest' | 'sage' | 'clay';

export interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: GlassPanelVariant;
  padding?: GlassPanelPadding;
  rounded?: GlassPanelRounded;
  glow?: GlassPanelGlow;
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

const paddingClasses: Record<GlassPanelPadding, string> = {
  none: 'p-0',
  sm: 'p-3 sm:p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
  xl: 'p-8 sm:p-10',
};

const roundedClasses: Record<GlassPanelRounded, string> = {
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  '3xl': 'rounded-3xl',
  '4xl': 'rounded-4xl',
  full: 'rounded-full',
};

export const GlassPanel = React.forwardRef<HTMLDivElement, GlassPanelProps>(
  (
    {
      variant = 'surface',
      padding = 'md',
      rounded = '2xl',
      border = true,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const borderClass = border ? 'border border-[#E9EBE6]' : '';

    return (
      <div
        ref={ref}
        className={`relative ${variantClasses[variant]} ${borderClass} ${paddingClasses[padding]} ${roundedClasses[rounded]} transition-all ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

GlassPanel.displayName = 'GlassPanel';

export default GlassPanel;
