import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Users, Compass, Heart, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { messagingService } from '../../services/messagingService';
import { preloadRoute } from '../../utils/queryCache';
import { playTap } from '../../utils/soundEngine';

/**
 * NESTR Responsive Mobile Bottom Dock
 * Fixed floating liquid-glass capsule for mobile viewports (< 768px).
 * 5 primary tabs: Home, Flatmates, Homes, Matches, Messages.
 * Meets >= 44x44px touch target guidelines, safe-area bottom offset, and crisp 11px typography.
 */
export const MobileBottomNav: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [unreadTotal, setUnreadTotal] = useState(0);

  // Hide on auth, onboarding, and active individual chat routes
  const hidePaths = ['/login', '/signup', '/forgot-password', '/onboarding'];
  const isMessageDetail = location.pathname.startsWith('/messages/') && location.pathname !== '/messages';

  if (hidePaths.includes(location.pathname) || isMessageDetail) {
    return null;
  }

  // Fetch real unread message count
  useEffect(() => {
    if (!user) {
      setUnreadTotal(0);
      return;
    }
    let isMounted = true;
    messagingService.getConversations(user.id).then(convs => {
      if (isMounted) {
        const count = convs.reduce((acc, c) => acc + (c.unreadCount || 0), 0);
        setUnreadTotal(count);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [user, location.pathname]);

  const navItems = [
    {
      to: '/',
      label: 'Home',
      icon: Home,
      exact: true,
    },
    {
      to: '/discover',
      label: 'Flatmates',
      icon: Users,
    },
    {
      to: '/explore',
      label: 'Homes',
      icon: Compass,
    },
    {
      to: '/matches',
      label: 'Matches',
      icon: Heart,
    },
    {
      to: '/messages',
      label: 'Messages',
      icon: MessageSquare,
      badge: unreadTotal,
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation Dock"
      className="fixed inset-x-3 max-w-lg mx-auto z-50 md:hidden bg-[#F8F7F3]/92 backdrop-blur-2xl backdrop-saturate-[185%] border border-[#252B28]/[0.10] rounded-full shadow-[inset_0_1px_0_0_rgba(255,255,255,0.95),0_12px_36px_-8px_rgba(20,34,30,0.16)] px-1.5 py-1 transition-all"
      style={{ bottom: 'max(0.75rem, env(safe-area-inset-bottom, 0.75rem))' }}
    >
      <div className="grid grid-cols-5 items-center justify-around h-12">
        {navItems.map(item => {
          const isActive = item.exact
            ? location.pathname === '/'
            : location.pathname.startsWith(item.to);
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => playTap()}
              onMouseEnter={() => preloadRoute(item.to)}
              onTouchStart={() => preloadRoute(item.to)}
              className={`flex flex-col items-center justify-center h-full min-h-[44px] min-w-[44px] px-1 rounded-full transition-all duration-150 select-none active:scale-[0.95] ${
                isActive
                  ? 'text-[#345348] font-bold'
                  : 'text-[#5A6560] hover:text-[#1C221F] font-medium'
              }`}
            >
              <div
                className={`relative flex items-center justify-center w-7 h-7 rounded-full transition-all ${
                  isActive
                    ? 'bg-[#345348]/[0.12] text-[#345348] ring-1 ring-[#345348]/20'
                    : 'bg-transparent text-[#5A6560]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-transform ${
                    isActive ? 'scale-110 text-[#345348]' : 'text-[#5A6560]'
                  }`}
                  strokeWidth={isActive ? 2 : 1.65}
                />

                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1 -right-1 min-w-[15px] h-3.5 px-1 rounded-full bg-[#345348] text-white text-[9px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span
                className={`text-[11px] leading-tight tracking-tight mt-0.5 ${
                  isActive ? 'font-bold text-[#345348]' : 'text-[#5A6560]'
                }`}
              >
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
