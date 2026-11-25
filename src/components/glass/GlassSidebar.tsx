import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Compass,
  Sparkles,
  MessageCircle,
  Home,
  User,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export interface GlassSidebarProps {
  initialCollapsed?: boolean;
  className?: string;
}

const navItems = [
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/matches', label: 'Matches', icon: Sparkles, badge: '4' },
  { to: '/messages', label: 'Messages', icon: MessageCircle, badge: '2' },
  { to: '/explore', label: 'Explore Homes', icon: Home },
  { to: '/my-profile', label: 'My Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const GlassSidebar: React.FC<GlassSidebarProps> = ({
  initialCollapsed = true,
  className = '',
}) => {
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const location = useLocation();

  return (
    <aside
      className={`hidden lg:flex flex-col justify-between transition-all duration-200 h-full bg-white border-r border-[#E9EBE6] z-40 select-none ${
        collapsed ? 'w-[72px]' : 'w-[240px]'
      } ${className}`}
    >
      {/* Top Header / Collapse Toggle */}
      <div>
        <div className="p-3.5 flex items-center justify-between border-b border-[#E9EBE6]">
          {!collapsed && (
            <div className="flex items-center gap-2 pl-2">
              <span className="text-[11px] font-bold tracking-wider text-[#858C87] uppercase">
                Menu
              </span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg bg-[#F8F7F3] hover:bg-[#F4F5F1] text-[#858C87] hover:text-[#252B28] border border-[#E9EBE6] transition mx-auto"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-2 space-y-1 mt-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.to ||
              (item.to === '/messages' && location.pathname.startsWith('/messages'));

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 group ${
                  isActive
                    ? 'bg-[#345348] text-white shadow-minimal-xs'
                    : 'text-[#858C87] hover:text-[#252B28] hover:bg-[#F4F5F1]'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-105 ${
                    isActive ? 'text-white' : 'text-[#858C87]'
                  }`}
                />

                {!collapsed && (
                  <span className="flex-1 truncate">{item.label}</span>
                )}

                {item.badge && (
                  <span
                    className={`text-[10px] font-bold rounded-full px-1.5 py-0.2 shrink-0 ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-[#DCE7DC] text-[#345348]'
                    } ${collapsed ? 'absolute top-1 right-1' : ''}`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile Status Card */}
      <div className="p-2.5 border-t border-[#E9EBE6] bg-[#F8F7F3]">
        <Link
          to="/my-profile"
          className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-white transition border border-transparent hover:border-[#E9EBE6] group"
          title={collapsed ? 'Ananya Roy (Verified)' : undefined}
        >
          <div className="relative shrink-0">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
              alt="Ananya"
              className="w-8 h-8 rounded-lg object-cover ring-1 ring-[#E9EBE6]"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#345348] ring-1 ring-white" />
          </div>

          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <span className="text-xs font-semibold text-[#252B28] truncate">
                  Ananya Roy
                </span>
                <ShieldCheck className="w-3 h-3 text-[#345348] shrink-0" />
              </div>
              <p className="text-[10px] text-[#858C87] truncate">Koregaon Park</p>
            </div>
          )}
        </Link>
      </div>
    </aside>
  );
};

export default GlassSidebar;
