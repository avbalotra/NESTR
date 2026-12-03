import React from 'react';

/**
 * Tru-Nest 10.0 — Minimal Ambient Background
 * Soft warm-ivory canvas with subtle airy lighting and restrained architectural elegance.
 */
interface CinematicBackgroundProps {
  imageUrl?: string;
  photoOpacity?: number;
  showAmbientGlows?: boolean;
}

export const CinematicBackground: React.FC<CinematicBackgroundProps> = ({
  showAmbientGlows = true,
}) => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none bg-[#F8F7F3]"
    >
      {/* Subtle Airy Light Accents */}
      {showAmbientGlows && (
        <>
          {/* Top-Right Soft Sage Ambient Light */}
          <div className="absolute -top-32 right-[5%] w-[640px] h-[640px] bg-[#DCE7DC]/40 rounded-full blur-[140px] will-change-transform" />

          {/* Center-Left Warm Neutral Highlight */}
          <div className="absolute top-[35%] left-[2%] w-[580px] h-[580px] bg-[#D9CBB8]/20 rounded-full blur-[160px] will-change-transform" />

          {/* Bottom Soft Warm Glow */}
          <div className="absolute -bottom-20 right-[25%] w-[500px] h-[500px] bg-[#F4F5F1]/80 rounded-full blur-[120px] will-change-transform" />
        </>
      )}

      {/* Ultra-subtle linear architectural grid texture (barely visible) */}
      <div 
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `radial-gradient(#252B28 1px, transparent 1px)`,
          backgroundSize: '32px 32px'
        }}
      />
    </div>
  );
};

export default CinematicBackground;
