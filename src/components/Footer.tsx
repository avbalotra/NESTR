import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';

export const Footer: React.FC = () => (
  <footer className="w-full bg-[#F8F7F3] border-t border-[#252B28]/[0.08] py-10 px-4 sm:px-6 lg:px-12">
    <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5A6560]">
      <div className="flex items-center gap-2">
        <BrandLogo size={18} theme="light" />
        <span className="font-serif font-bold text-sm text-[#1C221F] tracking-tight lowercase">nestr</span>
        <span className="text-[#5A6560]">·</span>
        <span className="font-medium">Pune</span>
        <span className="text-[#5A6560]">·</span>
        <span className="tabular-nums">© 2026</span>
      </div>
      <div className="flex items-center gap-6 font-medium">
        <Link to="/explore" className="hover:text-[#1C221F] transition-colors active:scale-[0.97]">
          Homes
        </Link>
        <Link to="/discover" className="hover:text-[#1C221F] transition-colors active:scale-[0.97]">
          Flatmates
        </Link>
        <Link to="/matches" className="hover:text-[#1C221F] transition-colors active:scale-[0.97]">
          Matches
        </Link>
        <span className="text-[#5A6560]">·</span>
        <span className="text-[#5A6560]">Zero Brokerage Community</span>
      </div>
    </div>
  </footer>
);

export default Footer;
