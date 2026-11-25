import React from 'react';
import BrandLogo from './BrandLogo';

const Logo: React.FC<{ size?: number; className?: string; theme?: 'dark' | 'light' }> = (props) => (
  <BrandLogo {...props} />
);

export default Logo;
