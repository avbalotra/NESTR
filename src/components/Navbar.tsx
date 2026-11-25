import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../context/AuthContext';
import GlassNavbar, { GlassNavbarProps } from './glass/GlassNavbar';
import { preloadRoute } from '../utils/queryCache';
import { playTap, isSoundEnabled, toggleSound } from '../utils/soundEngine';

export interface FloatingHeroNavbarProps {
  className?: string;
}

/**
 * Floating VisionOS / macOS Liquid Glass Capsule for NESTR Hero
 * Multi-layered specular glass: bg-[#F8F7F3]/78 backdrop-blur-2xl backdrop-saturate-[180%]
 * border border-[#252B28]/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.85),0_12px_36px_-8px_rgba(27,45,40,0.08)]
 */
export const FloatingHeroNavbar: React.FC<FloatingHeroNavbarProps> = ({ className = '' }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [soundActive, setSoundActive] = useState(() => isSoundEnabled());

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && typeof detail.enabled === 'boolean') {
        setSoundActive(detail.enabled);
      }
    };
    window.addEventListener('nestr:sound-toggle', handler);
    return () => window.removeEventListener('nestr:sound-toggle', handler);
  }, []);

  const handleToggleSound = () => {
    playTap();
    const next = toggleSound();
    setSoundActive(next);
  };

  const isExplore = location.pathname.startsWith('/explore');
  const isDiscover = location.pathname.startsWith('/discover');
  const isMatches = location.pathname.startsWith('/matches');
  const isMessages = location.pathname.startsWith('/messages');

  const navItems = [
    { to: '/explore', label: 'Homes', active: isExplore },
    { to: '/discover', label: 'Flatmates', active: isDiscover },
    { to: '/matches', label: 'Matches', active: isMatches },
    { to: '/messages', label: 'Messages', active: isMessages },
  ];

  return (
    <header
      className={`relative z-20 w-full max-w-4xl mx-auto rounded-full bg-[#F8F7F3]/82 backdrop-blur-2xl backdrop-saturate-[185%] border border-[#1C221F]/[0.08] px-3 sm:px-4 md:px-3 lg:px-5 py-2 sm:py-2.5 flex items-center justify-between shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9),0_10px_30px_-10px_rgba(20,34,30,0.09)] transition-all ${className}`}
    >
      {/* Brand: Editorial NESTR wordmark + Pune badge */}
      <Link
        to="/"
        onClick={() => playTap()}
        className="flex items-center gap-2 shrink-0 focus:outline-none min-h-[44px] min-w-[44px] group active:scale-[0.97] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        <div className="w-8 h-8 rounded-xl bg-white border border-[#1C221F]/[0.08] flex items-center justify-center shadow-minimal-xs group-hover:border-[#345348]/40 transition-colors">
          <BrandLogo size={16} theme="light" />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xl font-serif text-[#1C221F] font-black tracking-tight leading-none lowercase">
            nestr
          </span>
          <span className="text-[9px] font-sans font-bold tracking-wider uppercase text-[#345348] bg-[#DCE7DC] px-2 py-0.5 rounded-full border border-[#345348]/15">
            Pune
          </span>
        </div>
      </Link>

      {/* Center Specular Gliding Pill Segment with Spring Physics (Hidden on Mobile < 768px to prevent crowding) */}
      <nav className="hidden md:flex items-center gap-1 bg-[#1C221F]/[0.04] p-1 rounded-full border border-[#1C221F]/[0.06] relative">
        {navItems.map(item => (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => playTap()}
            onMouseEnter={() => preloadRoute(item.to)}
            onTouchStart={() => preloadRoute(item.to)}
            className={`relative z-10 px-2.5 lg:px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors duration-200 active:scale-[0.97] ${
              item.active
                ? 'text-[#F8F7F3]'
                : 'text-[#5A6560] hover:text-[#1C221F] hover:bg-[#1C221F]/[0.03]'
            }`}
          >
            {item.active && (
              <motion.div
                layoutId="floating-hero-active-pill"
                className="absolute inset-0 rounded-full bg-[#345348] shadow-[0_2px_8px_rgba(52,83,72,0.28)] -z-10"
                transition={{ type: 'spring', stiffness: 450, damping: 35 }}
              />
            )}
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Right Controls: Sound Mute Toggle + Tactile Pill Action */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggleSound}
          className="w-10 h-10 min-w-[44px] min-h-[44px] sm:w-9 sm:h-9 sm:min-w-0 sm:min-h-0 rounded-full bg-white/70 hover:bg-white text-[#5A6560] hover:text-[#1C221F] border border-[#1C221F]/[0.08] flex items-center justify-center transition-all duration-150 active:scale-[0.92] shadow-minimal-xs"
          title={soundActive ? 'Mute acoustics' : 'Enable acoustics'}
          aria-label={soundActive ? 'Mute interface sounds' : 'Enable interface sounds'}
        >
          {soundActive ? (
            <Volume2 className="w-4 h-4 text-[#345348]" strokeWidth={1.65} />
          ) : (
            <VolumeX className="w-4 h-4 text-[#858C87]" strokeWidth={1.65} />
          )}
        </button>

        {user ? (
          <Link
            to="/my-profile"
            onClick={() => playTap()}
            onMouseEnter={() => preloadRoute('/my-profile')}
            onTouchStart={() => preloadRoute('/my-profile')}
            className="px-3.5 sm:px-4 py-2 min-h-[44px] sm:min-h-[38px] rounded-full bg-[#345348] hover:bg-[#243B35] text-[#F8F7F3] text-xs font-semibold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] flex items-center gap-1.5 shadow-[0_2px_8px_rgba(52,83,72,0.24)] shrink-0"
          >
            <span>My Profile</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#DCE7DC]" strokeWidth={1.65} />
          </Link>
        ) : (
          <Link
            to="/login"
            onClick={() => playTap()}
            onMouseEnter={() => preloadRoute('/login')}
            onTouchStart={() => preloadRoute('/login')}
            className="px-3.5 sm:px-4 py-2 min-h-[44px] sm:min-h-[38px] rounded-full bg-[#345348] hover:bg-[#243B35] text-[#F8F7F3] text-xs font-semibold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] flex items-center gap-1.5 shadow-[0_2px_8px_rgba(52,83,72,0.24)] shrink-0"
          >
            <span>Sign in</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#DCE7DC]" strokeWidth={1.65} />
          </Link>
        )}
      </div>
    </header>
  );
};

export interface ExtendedNavbarProps extends GlassNavbarProps {
  variant?: 'standard' | 'floating-hero';
}

export const Navbar: React.FC<ExtendedNavbarProps> = ({ variant = 'standard', ...props }) => {
  if (variant === 'floating-hero') {
    return <FloatingHeroNavbar className={props.className} />;
  }
  return <GlassNavbar {...props} />;
};

export default Navbar;
