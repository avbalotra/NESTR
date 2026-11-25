import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users,
  Home,
  Building2,
  ArrowRight,
  ChevronDown,
  Sparkles,
  MapPin,
} from 'lucide-react';
import { FloatingHeroNavbar } from './Navbar';
import AppleBentoGrid from './AppleBentoGrid';
import { useAuth } from '../context/AuthContext';
import { playTap } from '../utils/soundEngine';
import EntryGatewayModal from './EntryGatewayModal';

const PUNE_LOCALITIES = [
  'All Pune Areas',
  'Baner',
  'Koregaon Park',
  'Viman Nagar',
  'Kharadi',
  'Wakad',
  'Kothrud',
  'Hinjawadi',
  'Aundh',
];

export const HeroSection: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedLocality, setSelectedLocality] = useState('All Pune Areas');
  const [searchTarget, setSearchTarget] = useState<'flatmates' | 'homes'>('flatmates');
  const [gatewayOpen, setGatewayOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const queryParam =
      selectedLocality !== 'All Pune Areas'
        ? `?locality=${encodeURIComponent(selectedLocality)}`
        : '';
    if (searchTarget === 'homes') {
      navigate(`/explore${queryParam}`);
    } else {
      navigate(`/discover${queryParam}`);
    }
  };

  return (
    <div className="bg-[#F8F7F3] w-full pt-2 sm:pt-4">
      {/* ========================================================= */}
      {/* 1. ARCHITECTURAL FRAMED HERO (Flagship Precision Craft)   */}
      {/* Full-bleed architectural hero: rounded-[32px]             */}
      {/* ========================================================= */}
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="relative rounded-[32px] overflow-hidden min-h-[580px] sm:min-h-[680px] flex flex-col justify-between p-4 sm:p-8 border border-[#1C221F]/[0.08] ring-1 ring-inset ring-white/20 shadow-[0_2px_8px_rgba(27,45,40,0.03),0_16px_40px_-12px_rgba(27,45,40,0.07)]">
          {/* Full-bleed Architectural Interior Photography */}
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85"
            alt="Bespoke Living Space in Pune"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
          />

          {/* Balanced Multi-Stop Forest Scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1815]/90 via-[#14221E]/42 to-transparent pointer-events-none" />

          {/* Subtle bottom-left radial vignette behind headline for effortless contrast */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-[#0D1815]/85 via-[#0D1815]/30 to-transparent pointer-events-none" />

          {/* Floating Specular Liquid Glass Navbar */}
          <FloatingHeroNavbar />

          {/* Asymmetric Bottom-Anchored Keynote Typography & Search Pill */}
          <div className="relative z-10 w-full max-w-4xl pt-24 sm:pt-28 md:pt-36 pb-3 sm:pb-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 mb-3.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-medium text-[#DCE7DC] shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-[#DCE7DC]" />
                <span className="truncate">Pune Living · Baner · Koregaon Park · Viman Nagar · Wakad</span>
              </div>

              <h1 className="text-[2.15rem] sm:text-5xl lg:text-[4.25rem] font-serif !text-[#F8F7F3] text-[#F8F7F3] tracking-[-0.03em] leading-[1.04] text-balance drop-shadow-[0_2px_18px_rgba(10,18,15,0.55)]">
                Live with people who <em className="italic text-[#DCE7DC]">actually fit</em> your rhythm.
              </h1>

              <p className="text-sm sm:text-base text-[#F8F7F3]/90 font-sans tracking-apple-body font-normal max-w-lg mt-3 sm:mt-4 leading-relaxed drop-shadow-[0_1px_8px_rgba(10,18,15,0.45)]">
                Authentic flatmate discovery and verified Pune spaces. Matched by daily habits, sleep sync, kitchen etiquette, and values.
              </p>
            </div>

            {/* Specular Floating Search Capsule */}
            <form
              onSubmit={handleSearch}
              className="mt-6 sm:mt-8 w-full max-w-xl bg-[#F8F7F3]/96 backdrop-blur-2xl rounded-[26px] sm:rounded-full p-2.5 sm:p-1.5 shadow-[0_24px_48px_-12px_rgba(13,24,21,0.38)] ring-1 ring-black/5 flex flex-col sm:flex-row items-center gap-2.5 sm:gap-0 text-[#1C221F]"
            >
              {/* Tactile Segmented Toggle (Flatmates | Homes) */}
              <div className="w-full sm:w-auto flex items-center bg-[#E8E6E0] p-1 rounded-full shrink-0 relative">
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setSearchTarget('flatmates');
                  }}
                  className={`relative z-10 flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors duration-200 active:scale-[0.97] min-h-[40px] sm:min-h-[34px] ${
                    searchTarget === 'flatmates'
                      ? 'text-[#F8F7F3]'
                      : 'text-[#5A6560] hover:text-[#1C221F]'
                  }`}
                >
                  {searchTarget === 'flatmates' && (
                    <motion.div
                      layoutId="hero-segmented-active-pill"
                      className="absolute inset-0 rounded-full bg-[#345348] shadow-[0_2px_8px_rgba(52,83,72,0.28)] -z-10"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    />
                  )}
                  <Users className={`w-3.5 h-3.5 ${searchTarget === 'flatmates' ? 'text-[#DCE7DC]' : 'text-[#345348]'}`} strokeWidth={1.65} />
                  <span>Flatmates</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setSearchTarget('homes');
                  }}
                  className={`relative z-10 flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors duration-200 active:scale-[0.97] min-h-[40px] sm:min-h-[34px] ${
                    searchTarget === 'homes'
                      ? 'text-[#F8F7F3]'
                      : 'text-[#5A6560] hover:text-[#1C221F]'
                  }`}
                >
                  {searchTarget === 'homes' && (
                    <motion.div
                      layoutId="hero-segmented-active-pill"
                      className="absolute inset-0 rounded-full bg-[#345348] shadow-[0_2px_8px_rgba(52,83,72,0.28)] -z-10"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    />
                  )}
                  <Home className={`w-3.5 h-3.5 ${searchTarget === 'homes' ? 'text-[#DCE7DC]' : 'text-[#345348]'}`} strokeWidth={1.65} />
                  <span>Homes</span>
                </button>
              </div>

              {/* Clean Pune Locality Selector */}
              <div className="relative w-full sm:flex-1 text-left px-3 py-1">
                <label className="block text-[10px] uppercase font-bold text-[#5A6560] tracking-wider">
                  Where in Pune?
                </label>
                <div className="relative">
                  <select
                    value={selectedLocality}
                    onChange={e => setSelectedLocality(e.target.value)}
                    className="w-full bg-transparent text-xs sm:text-sm font-semibold text-[#1C221F] focus:outline-none appearance-none pr-6 cursor-pointer py-0.5"
                  >
                    {PUNE_LOCALITIES.map(loc => (
                      <option key={loc} value={loc} className="text-[#1C221F]">
                        {loc}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#5A6560] absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.65} />
                </div>
              </div>

              {/* Forest Green Action Button */}
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#345348] hover:bg-[#243B35] text-[#F8F7F3] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] shadow-sm hover:shadow-md min-h-[44px] shrink-0"
              >
                <span>Explore</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#DCE7DC]" strokeWidth={1.65} />
              </button>
            </form>

            {/* Dual-Path Entry Gateway & Express Listing CTAs */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setGatewayOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#14221E] hover:bg-[#DCE7DC] border border-white/40 text-xs font-bold shadow-minimal-md transition active:scale-[0.97]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#345348]" />
                <span>Get Started · Dual-Path Entry →</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playTap();
                  setGatewayOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/25 text-[#F8F7F3] text-xs font-semibold shadow-minimal-xs transition active:scale-[0.97]"
              >
                <Building2 className="w-3.5 h-3.5 text-[#DCE7DC]" />
                <span>Have a Spare Room? List in 60s →</span>
              </button>

              <Link
                to="/explore?corridor=Kharadi%20%C2%B7%20EON%20IT%20Park"
                onClick={() => playTap()}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 text-[#DCE7DC] text-[11px] font-medium transition"
              >
                <MapPin className="w-3 h-3 text-[#DCE7DC]" />
                <span>EON IT Park &amp; Kharadi</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. ARCHITECTURAL ASYMMETRIC BENTO GRID (Below Hero)       */}
      {/* ========================================================= */}
      <AppleBentoGrid />

      {/* DUAL-PATH ENTRY GATEWAY MODAL */}
      <EntryGatewayModal
        isOpen={gatewayOpen}
        onClose={() => setGatewayOpen(false)}
      />
    </div>
  );
};

export default HeroSection;
