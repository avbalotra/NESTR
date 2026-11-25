import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
  theme?: 'dark' | 'light' | 'glass';
}

const BrandLogo: React.FC<BrandLogoProps> = ({ size = 28, className = '', theme = 'light' }) => {
  const isDark = theme === 'dark';
  const primaryColor = isDark ? '#FFFFFF' : '#345348';
  const accentColor = isDark ? '#DCE7DC' : '#345348';
  const secondaryColor = isDark ? '#D9CBB8' : '#858C87';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Outer nest foundation arch */}
      <path
        d="M8 32C8 19.85 15.16 12 24 12C32.84 12 40 19.85 40 32"
        stroke={primaryColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Inner sheltered arch */}
      <path
        d="M14 32C14 23.5 18.2 18 24 18C29.8 18 34 23.5 34 32"
        stroke={secondaryColor}
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      {/* Base baseline (ground / shared home threshold) */}
      <path
        d="M6 34.5H42"
        stroke={primaryColor}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Two people dots: Connection & Belonging */}
      <circle cx="19.5" cy="27.5" r="2.8" fill={primaryColor} />
      <circle cx="28.5" cy="27.5" r="2.8" fill={accentColor} />
    </svg>
  );
};

export default BrandLogo;
