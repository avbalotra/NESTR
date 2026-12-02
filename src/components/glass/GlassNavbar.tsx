import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Menu,
  X,
  User,
  Settings,
  Bell,
  MessageCircle,
  Bookmark,
  ChevronDown,
  ArrowRight,
  Sparkles,
  Compass,
  LogOut,
  LogIn,
  Volume2,
  VolumeX,
} from 'lucide-react';
import BrandLogo from '../BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { NotificationBell } from '../NotificationCenter';
import { messagingService } from '../../services/messagingService';
import { preloadRoute } from '../../utils/queryCache';
import { playTap, isSoundEnabled, toggleSound } from '../../utils/soundEngine';

export interface NavLinkItem {
  to: string;
  label: string;
}

export interface GlassNavbarProps {
  links?: NavLinkItem[];
  className?: string;
}

const defaultLinks: NavLinkItem[] = [
  { to: '/discover', label: 'Discover' },
  { to: '/explore', label: 'Explore Homes' },
  { to: '/#how-it-works', label: 'How It Works' },
  { to: '/#safety', label: 'Safety' },
];

export const GlassNavbar: React.FC<GlassNavbarProps> = ({
  links = defaultLinks,
  className = '',
}) => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [soundActive, setSoundActive] = useState(() => isSoundEnabled());
  const location = useLocation();

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && typeof detail.enabled === 'boolean') {
        setSoundActive(detail.enabled);
      }
    };
    window.addEventListener('truenest:sound-toggle', handler);
    return () => window.removeEventListener('truenest:sound-toggle', handler);
  }, []);

  const handleToggleSound = () => {
    playTap();
    const next = toggleSound();
    setSoundActive(next);
  };

  useEffect(() => {
    if (!user) {
      setUnreadMessages(0);
      return;
    }
    let isMounted = true;
    messagingService.getConversations(user.id).then(convs => {
      if (isMounted) {
        const count = convs.reduce((acc, c) => acc + (c.unreadCount || 0), 0);
        setUnreadMessages(count);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [user, location.pathname]);

  const isHashActive = (hash: string) => location.hash === hash;

  const handleSignOut = async () => {
    setProfileMenuOpen(false);
    setMobileOpen(false);
    await signOut();
    navigate('/login');
  };

  const displayName = profile?.name || (user?.email ? user.email.split('@')[0] : 'Resident');
  const displayLocation = profile?.locality ? `${profile.locality}, ${profile.city}` : 'Pune';

  return (
    <header
      className={`sticky top-0 z-50 h-[72px] flex items-center bg-[#F8F7F3]/85 backdrop-blur-2xl backdrop-saturate-[185%] border-b border-[#1C221F]/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9),0_8px_24px_-8px_rgba(20,34,30,0.06)] transition-all ${className}`}
    >
      <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-between">
        {/* Left: Brand Identity */}
        <Link
          to="/"
          className="flex items-center gap-3 shrink-0 group focus:outline-none active:scale-[0.97] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          <div className="w-9 h-9 rounded-xl bg-white border border-[#1C221F]/[0.08] flex items-center justify-center transition-all group-hover:border-[#345348]/40 shadow-minimal-xs">
            <BrandLogo size={22} theme="light" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-[#1C221F] leading-none font-display">
                TrueNest
              </span>
              <span className="text-[10px] font-semibold text-[#345348] bg-[#DCE7DC] px-2 py-0.5 rounded-full border border-[#345348]/15">
                Pune
              </span>
            </div>
            <span className="text-[11px] font-normal text-[#5A6560] mt-0.5">
              Find your people. Find your place.
            </span>
          </div>
        </Link>

        {/* Center: Clean Floating Pill Navigation */}
        <nav className="hidden md:flex items-center gap-1 bg-[#1C221F]/[0.04] p-1 rounded-full border border-[#1C221F]/[0.06] relative">
          {links.map(link => {
            const isHash = link.to.startsWith('/#');
            const isActive = isHash
              ? isHashActive(link.to.replace('/', ''))
              : location.pathname === link.to;

            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => playTap()}
                onMouseEnter={() => !isHash && preloadRoute(link.to)}
                onTouchStart={() => !isHash && preloadRoute(link.to)}
                className={`relative z-10 px-4 py-1.5 text-xs font-semibold rounded-full transition-colors duration-200 active:scale-[0.97] ${
                  isActive
                    ? 'text-[#F8F7F3]'
                    : 'text-[#5A6560] hover:text-[#1C221F] hover:bg-[#1C221F]/[0.03]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="glass-nav-active-pill"
                    className="absolute inset-0 rounded-full bg-[#345348] shadow-[0_2px_8px_rgba(52,83,72,0.28)] -z-10"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  />
                )}
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Right: Quick Actions & Profile Menu */}
        <div className="hidden md:flex items-center gap-2">
          {/* Universal Sound Mute Toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            className="w-9 h-9 rounded-xl bg-white hover:bg-[#F4F5F1] text-[#5A6560] hover:text-[#1C221F] border border-[#1C221F]/[0.08] flex items-center justify-center transition shadow-minimal-xs active:scale-[0.94]"
            title={soundActive ? 'Mute interface sounds' : 'Enable interface sounds'}
            aria-label={soundActive ? 'Mute interface sounds' : 'Enable interface sounds'}
          >
            {soundActive ? (
              <Volume2 className="w-4 h-4 text-[#345348]" strokeWidth={1.65} />
            ) : (
              <VolumeX className="w-4 h-4 text-[#858C87]" strokeWidth={1.65} />
            )}
          </button>

          {user ? (
            <>
              {/* Real In-Memory Cached Notification Bell */}
              <NotificationBell />

              {/* Messages Direct Link with Real Unread Count */}
              <Link
                to="/messages"
                title="Messages"
                onMouseEnter={() => preloadRoute('/messages')}
                onTouchStart={() => preloadRoute('/messages')}
                className="relative p-2 rounded-xl bg-white hover:bg-[#F4F5F1] text-[#5A6560] hover:text-[#1C221F] border border-[#1C221F]/[0.08] transition shadow-minimal-xs active:scale-[0.97]"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.65} />
                {unreadMessages > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#345348] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {unreadMessages}
                  </span>
                )}
              </Link>

              {/* Matches Link */}
              <Link
                to="/matches"
                title="Matches"
                onMouseEnter={() => preloadRoute('/matches')}
                onTouchStart={() => preloadRoute('/matches')}
                className="p-2 rounded-xl bg-white hover:bg-[#F4F5F1] text-[#5A6560] hover:text-[#1C221F] border border-[#1C221F]/[0.08] transition shadow-minimal-xs active:scale-[0.97]"
              >
                <Bookmark className="w-4 h-4" strokeWidth={1.65} />
              </Link>

              {/* Resident Profile Button & Menu */}
              <div className="relative ml-1">
                <button
                  onClick={() => {
                    setProfileMenuOpen(!profileMenuOpen);
                  }}
                  className="flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-xl bg-white hover:bg-[#F4F5F1] border border-[#1C221F]/[0.08] transition shadow-minimal-xs focus:outline-none active:scale-[0.97]"
                >
                  <div className="relative w-7 h-7 rounded-lg overflow-hidden ring-1 ring-[#1C221F]/[0.08] bg-[#DCE7DC] flex items-center justify-center">
                    {profile?.image_url ? (
                      <img
                        src={profile.image_url}
                        alt={displayName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-bold text-[#345348]">
                        {displayName.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#345348] ring-1 ring-white" />
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#5A6560]" strokeWidth={1.65} />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-3 w-56 rounded-2xl bg-white border border-[#1C221F]/[0.08] p-1.5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.95),0_8px_32px_-8px_rgba(20,34,30,0.12)] z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-3 py-2 border-b border-[#1C221F]/[0.06] mb-1">
                      <p className="text-xs font-bold text-[#1C221F] truncate">{displayName}</p>
                      <p className="text-[11px] text-[#5A6560] truncate">{displayLocation}</p>
                    </div>

                    <Link
                      to="/my-profile"
                      onMouseEnter={() => preloadRoute('/my-profile')}
                      onTouchStart={() => preloadRoute('/my-profile')}
                      onClick={() => setProfileMenuOpen(false)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#1C221F] hover:bg-[#F4F5F1] rounded-lg transition"
                    >
                      <User className="w-3.5 h-3.5 text-[#5A6560]" strokeWidth={1.65} />
                      <span>My Profile</span>
                    </Link>

                    <Link
                      to="/matches"
                      onMouseEnter={() => preloadRoute('/matches')}
                      onTouchStart={() => preloadRoute('/matches')}
                      onClick={() => setProfileMenuOpen(false)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#1C221F] hover:bg-[#F4F5F1] rounded-lg transition"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#5A6560]" strokeWidth={1.65} />
                      <span>Mutual Matches</span>
                    </Link>

                    <Link
                      to="/settings"
                      onMouseEnter={() => preloadRoute('/settings')}
                      onTouchStart={() => preloadRoute('/settings')}
                      onClick={() => setProfileMenuOpen(false)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#1C221F] hover:bg-[#F4F5F1] rounded-lg transition"
                    >
                      <Settings className="w-3.5 h-3.5 text-[#5A6560]" strokeWidth={1.65} />
                      <span>Settings & Privacy</span>
                    </Link>

                    <div className="mt-1 pt-1 border-t border-[#1C221F]/[0.06]">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition text-left"
                      >
                        <LogOut className="w-3.5 h-3.5" strokeWidth={1.65} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Primary Action Button */}
              <Link
                to="/discover"
                className="ml-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-semibold transition shadow-minimal-xs active:scale-[0.97]"
              >
                <span>Discover</span>
                <ArrowRight className="w-3.5 h-3.5 text-white/80" strokeWidth={1.65} />
              </Link>
            </>
          ) : (
            /* Unauthenticated state */
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F4F5F1] border border-[#1C221F]/[0.08] text-[#1C221F] text-xs font-semibold transition shadow-minimal-xs flex items-center gap-1.5 active:scale-[0.97]"
              >
                <LogIn className="w-3.5 h-3.5 text-[#5A6560]" strokeWidth={1.65} />
                <span>Sign In</span>
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 rounded-xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-semibold transition shadow-minimal-xs flex items-center gap-1.5 active:scale-[0.97]"
              >
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5 text-white/80" strokeWidth={1.65} />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden min-w-[44px] min-h-[44px] p-2.5 rounded-xl bg-white hover:bg-[#F4F5F1] active:scale-[0.98] text-[#252B28] border border-[#E9EBE6] transition shadow-minimal-xs flex items-center justify-center"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-x-0 top-[72px] p-5 bg-white border-b border-[#E9EBE6] shadow-minimal-lg z-50 animate-in fade-in slide-in-from-top-4 space-y-3">
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-[#E9EBE6]">
            {links.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2.5 min-h-[44px] flex items-center justify-center rounded-xl bg-[#F8F7F3] hover:bg-[#F4F5F1] active:scale-[0.98] border border-[#E9EBE6] text-xs font-semibold text-[#252B28] text-center transition"
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {user ? (
            <>
              <div className="grid grid-cols-3 gap-2 pb-3 border-b border-[#E9EBE6]">
                <Link
                  to="/discover"
                  onMouseEnter={() => preloadRoute('/discover')}
                  onTouchStart={() => preloadRoute('/discover')}
                  onClick={() => setMobileOpen(false)}
                  className="p-3 rounded-xl bg-[#F8F7F3] text-center flex flex-col items-center gap-1 text-[#252B28] text-[11px] font-semibold"
                >
                  <Compass className="w-4 h-4 text-[#345348]" />
                  <span>Discover</span>
                </Link>
                <Link
                  to="/matches"
                  onMouseEnter={() => preloadRoute('/matches')}
                  onTouchStart={() => preloadRoute('/matches')}
                  onClick={() => setMobileOpen(false)}
                  className="p-3 rounded-xl bg-[#F8F7F3] text-center flex flex-col items-center gap-1 text-[#252B28] text-[11px] font-semibold"
                >
                  <Sparkles className="w-4 h-4 text-[#345348]" />
                  <span>Matches</span>
                </Link>
                <Link
                  to="/messages"
                  onMouseEnter={() => preloadRoute('/messages')}
                  onTouchStart={() => preloadRoute('/messages')}
                  onClick={() => setMobileOpen(false)}
                  className="p-3 rounded-xl bg-[#F8F7F3] text-center flex flex-col items-center gap-1 text-[#252B28] text-[11px] font-semibold"
                >
                  <MessageCircle className="w-4 h-4 text-[#345348]" />
                  <span>Messages</span>
                </Link>
              </div>

              <div className="flex gap-2 pt-1">
                <Link
                  to="/my-profile"
                  onMouseEnter={() => preloadRoute('/my-profile')}
                  onTouchStart={() => preloadRoute('/my-profile')}
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 min-h-[44px] flex items-center justify-center text-center rounded-xl bg-[#F8F7F3] hover:bg-[#F4F5F1] active:scale-[0.98] border border-[#E9EBE6] text-xs font-semibold text-[#252B28] transition"
                >
                  My Profile
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex-1 min-h-[44px] flex items-center justify-center text-center rounded-xl bg-rose-50 hover:bg-rose-100 active:scale-[0.98] border border-rose-200 text-xs font-semibold text-rose-600 transition"
                >
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="flex gap-2 pt-1">
              <Link
                to="/login"
                onMouseEnter={() => preloadRoute('/login')}
                onTouchStart={() => preloadRoute('/login')}
                onClick={() => setMobileOpen(false)}
                className="flex-1 min-h-[44px] flex items-center justify-center text-center rounded-xl bg-[#F8F7F3] hover:bg-[#F4F5F1] active:scale-[0.98] border border-[#E9EBE6] text-xs font-semibold text-[#252B28] transition"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                onMouseEnter={() => preloadRoute('/signup')}
                onTouchStart={() => preloadRoute('/signup')}
                onClick={() => setMobileOpen(false)}
                className="flex-1 min-h-[44px] flex items-center justify-center text-center rounded-xl bg-[#345348] hover:bg-[#243B35] active:scale-[0.98] text-xs font-semibold text-white shadow-minimal-xs transition"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default GlassNavbar;
