import React from 'react';
import HeroSection from '../components/HeroSection';
import PropertySection from '../components/PropertySection';
import Footer from '../components/Footer';

export const LandingPage: React.FC = () => (
  <div className="bg-[#F8F7F3] min-h-screen flex flex-col justify-between selection:bg-[#DCE7DC] selection:text-[#1C221F]">
    {/* 1. Architectural Framed Hero + Asymmetric Manifesto & 2x2 Ledger */}
    <HeroSection />

    {/* 2. Live Verified Pune Living Spaces Showcase */}
    <PropertySection />

    {/* 3. Minimal Architectural Colophon */}
    <Footer />
  </div>
);

export default LandingPage;
