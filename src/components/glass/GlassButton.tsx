import React from 'react';
import { Loader2 } from 'lucide-react';

export type GlassButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive'
  | 'clay'
  | 'warm';

export type GlassButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface GlassButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GlassButtonVariant;
  size?: GlassButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  children?: React.ReactNode;
}

const variantStyles: Record<GlassButtonVariant, string> = {
  primary:
    'bg-[#345348] hover:bg-[#243B35] text-white border border-transparent shadow-minimal-xs active:scale-[0.99]',
  secondary:
    'bg-[#F4F5F1] hover:bg-[#E9EBE6] text-[#252B28] border border-[#E9EBE6] active:scale-[0.99]',
  outline:
    'bg-white hover:bg-[#F4F5F1] text-[#252B28] border border-[#E9EBE6] active:scale-[0.99]',
  ghost:
    'bg-transparent hover:bg-[#F4F5F1] text-[#252B28] border border-transparent active:scale-[0.99]',
  destructive:
    'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 active:scale-[0.99]',
  clay:
    'bg-[#DCE7DC] hover:bg-[#CDDCCD] text-[#243B35] border border-transparent active:scale-[0.99]',
  warm:
    'bg-[#F8F7F3] hover:bg-[#E9EBE6] text-[#252B28] border border-[#E9EBE6] active:scale-[0.99]',
};

const sizeStyles: Record<GlassButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-xl gap-1.5 font-semibold',
  md: 'px-4 py-2.5 text-xs sm:text-sm rounded-xl gap-2 font-semibold',
  lg: 'px-6 py-3 text-sm sm:text-base rounded-xl gap-2.5 font-bold',
  icon: 'p-2.5 rounded-xl justify-center',
};

export const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const widthClass = fullWidth ? 'w-full' : '';
    const disabledClass =
      disabled || isLoading
        ? 'opacity-50 cursor-not-allowed pointer-events-none'
        : 'cursor-pointer';

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`inline-flex items-center justify-center font-display transition-all duration-150 select-none ${variantStyles[variant]} ${sizeStyles[size]} ${widthClass} ${disabledClass} ${className}`}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        {children && <span>{children}</span>}
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

export default GlassButton;
