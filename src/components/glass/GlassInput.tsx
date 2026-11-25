import React from 'react';

export interface GlassInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerClassName?: string;
}

export const GlassInput = React.forwardRef<HTMLInputElement, GlassInputProps>(
  (
    {
      label,
      helperText,
      error,
      leftIcon,
      rightIcon,
      id,
      className = '',
      containerClassName = '',
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    const borderClass = error
      ? 'border-rose-300 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 bg-rose-50/30'
      : 'border-[#E9EBE6] focus:border-[#345348] focus:ring-1 focus:ring-[#345348] bg-white';

    const disabledClass = disabled
      ? 'opacity-50 cursor-not-allowed bg-[#F4F5F1]'
      : 'hover:border-[#DCE7DC]';

    return (
      <div className={`w-full flex flex-col ${containerClassName}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold text-[#252B28] mb-1.5 flex items-center justify-between select-none"
          >
            <span>{label}</span>
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3.5 text-[#858C87] pointer-events-none flex items-center justify-center">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            className={`w-full py-2.5 text-sm text-[#252B28] placeholder-[#858C87]/70 rounded-xl border transition-all duration-150 outline-none shadow-minimal-xs ${leftIcon ? 'pl-10' : 'pl-3.5'} ${rightIcon ? 'pr-10' : 'pr-3.5'} ${borderClass} ${disabledClass} ${className}`}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-3.5 text-[#858C87] flex items-center justify-center">
              {rightIcon}
            </div>
          )}
        </div>

        {error ? (
          <p className="text-[11px] font-medium text-rose-600 mt-1.5">{error}</p>
        ) : helperText ? (
          <p className="text-[11px] text-[#858C87] mt-1.5">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

GlassInput.displayName = 'GlassInput';

export default GlassInput;
