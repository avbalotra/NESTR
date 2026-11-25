import React from 'react';
import { motion } from 'framer-motion';
import { Heart, ShieldCheck, MapPin, GraduationCap } from 'lucide-react';
import type { PropertyWithHost } from '../../services/propertyService';
import { playBookmark } from '../../utils/soundEngine';

export interface PropertyCardProps {
  property: PropertyWithHost;
  isSaved?: boolean;
  onToggleSave?: (id: string, title: string) => void;
  onClick?: () => void;
  index?: number;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  isSaved = false,
  onToggleSave,
  onClick,
  index = 0,
}) => {
  const images = property.images && property.images.length > 0 ? property.images : [];
  const coverImage =
    images[0] ||
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80';

  const hostProfile = property.profiles;
  const hostPhoto =
    hostProfile?.photos?.[0] ||
    hostProfile?.image_url ||
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80';

  const hostName = hostProfile?.name ? hostProfile.name.split(' ')[0] : 'Resident';
  const isHostVerified = hostProfile?.is_verified ?? property.is_verified ?? false;

  // Format availability date e.g. "1 Dec" or "Immediate"
  const formatAvailableFrom = (dateStr: string | null | undefined): string => {
    if (!dateStr || dateStr.toLowerCase() === 'immediate') return 'Immediate';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    } catch {
      return dateStr || 'Immediate';
    }
  };

  const availableDateFormatted = formatAvailableFrom(property.available_from);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        delay: Math.min(index, 6) * 0.04,
        duration: 0.36,
        ease: [0.22, 1, 0.36, 1],
      }}
      onClick={onClick}
      className="aspect-[3/4] rounded-[28px] overflow-hidden relative group cursor-pointer border border-[#252B28]/[0.08] shadow-[0_2px_8px_rgba(27,45,40,0.03),0_16px_40px_-12px_rgba(27,45,40,0.07)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_4px_16px_rgba(27,45,40,0.05),0_24px_48px_-12px_rgba(27,45,40,0.10)] active:scale-[0.97] bg-[#182722] select-none gpu-card-contain"
    >
      {/* ========================================================= */}
      {/* 1. FULL-BLEED ARCHITECTURAL PHOTOGRAPHY                   */}
      {/* ========================================================= */}
      <img
        src={coverImage}
        alt={property.title}
        loading={index < 4 ? 'eager' : 'lazy'}
        decoding="async"
        className="object-cover w-full h-full aspect-[3/4] transition-transform duration-500 ease-apple group-hover:scale-[1.03] bg-[#EFECE6]"
      />

      {/* Top subtle scrim for top controls readability */}
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/50 via-black/20 to-transparent pointer-events-none" />

      {/* ========================================================= */}
      {/* 2. TOP BAR OVERLAY: HOST PILL + HEART BOOKMARK BUTTON     */}
      {/* ========================================================= */}
      <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between z-10 pointer-events-auto">
        {/* Top-Left: Compact Frosted Resident Host Pill & Verified Space Badge */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="bg-black/30 hover:bg-black/40 backdrop-blur-md border border-white/20 rounded-full pl-1.5 pr-3 py-1 flex items-center gap-2 shadow-minimal-xs transition">
            <div className="relative w-5 h-5 rounded-full overflow-hidden bg-white/20 shrink-0">
              <img src={hostPhoto} alt={hostName} className="w-full h-full object-cover" />
              {isHostVerified && (
                <span
                  className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-[#DCE7DC] border border-white"
                  title="Verified Resident Host"
                />
              )}
            </div>
            <span className="text-[11px] font-semibold text-white truncate max-w-[84px]">
              {hostName}
            </span>
            {isHostVerified && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#DCE7DC] shrink-0" title="Verified Resident Host" />
            )}
          </div>

          {property.space_verified && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium text-[#14221E] bg-[#DCE7DC]/95 border border-white/20 flex items-center gap-1 shadow-minimal-xs shrink-0 backdrop-blur-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-[#345348]" strokeWidth={1.65} />
              <span>Verified Space</span>
            </span>
          )}

          {hostProfile?.verified_institution && (
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-medium text-[#14221E] bg-[#DCE7DC]/95 border border-white/20 flex items-center gap-1 shadow-minimal-xs shrink-0 backdrop-blur-sm"
              title={`Verified at ${hostProfile.verified_institution}`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-[#345348]" strokeWidth={1.65} />
              <span className="truncate max-w-[110px]">Verified · {hostProfile.verified_institution}</span>
            </span>
          )}
        </div>

        {/* Top-Right: Circular Frosted Heart Bookmark Button (>= 44px touch target on mobile) */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          animate={isSaved ? { scale: [1, 1.25, 1] } : { scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 25 }}
          onClick={e => {
            e.stopPropagation();
            playBookmark(!isSaved);
            onToggleSave?.(property.id, property.title);
          }}
          className="w-10 h-10 min-w-[44px] min-h-[44px] sm:w-9 sm:h-9 sm:min-w-0 sm:min-h-0 rounded-full bg-white/25 hover:bg-white/35 backdrop-blur-md border border-white/25 flex items-center justify-center transition-colors duration-150 shadow-minimal-xs"
          title={isSaved ? 'Remove from shortlist' : 'Save to shortlist'}
          aria-label="Save property"
        >
          <Heart
            className={`w-4 h-4 transition ${
              isSaved ? 'text-rose-500 fill-rose-500' : 'text-white'
            }`}
            strokeWidth={1.65}
          />
        </motion.button>
      </div>

      {/* ========================================================= */}
      {/* 3. BOTTOM HIGH-OPACITY FROSTED METADATA DOCK (60fps safe) */}
      {/* ========================================================= */}
      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#13201C]/96 via-[#182722]/88 to-[#182722]/65 sm:backdrop-blur-md border-t border-white/15 text-[#F8F7F3] pointer-events-auto">
        {/* Locality & Room Eyebrow */}
        <div className="text-[11px] uppercase tracking-wider text-[#DCE7DC]/90 font-medium flex items-center gap-1.5 truncate">
          <MapPin className="w-3 h-3 text-[#DCE7DC] shrink-0" strokeWidth={1.65} />
          <span>{property.locality}</span>
          <span className="text-white/40">·</span>
          <span>{property.room_type}</span>
        </div>

        {/* Property Title */}
        <h3 className="font-sans font-semibold text-base text-white truncate mt-0.5 leading-snug group-hover:text-[#DCE7DC] transition-colors">
          {property.title}
        </h3>

        {/* 2-Column Bottom Ledger Bar (Available date + Monthly Rent) */}
        <div className="mt-3 pt-2.5 border-t border-white/15 grid grid-cols-2 gap-2 tabular-nums items-end">
          {/* Left Column: Availability */}
          <div>
            <span className="text-[10px] text-white/60 block uppercase font-medium tracking-wide">
              Available
            </span>
            <span className="text-xs font-semibold text-white block mt-0.5 truncate">
              {availableDateFormatted}
            </span>
          </div>

          {/* Right Column: Monthly Rent (Right-Aligned) */}
          <div className="text-right">
            <span className="text-[10px] text-white/60 block uppercase font-medium tracking-wide">
              Monthly Rent
            </span>
            <span className="text-sm font-bold text-[#DCE7DC] block mt-0.5 truncate">
              ₹{Number(property.rent).toLocaleString('en-IN')}
              <span className="text-[11px] font-normal text-white/70">/mo</span>
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;
