import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Home, PlusCircle, Sparkles } from 'lucide-react';
import { propertyService, type PropertyWithHost } from '../services/propertyService';
import PropertyCard from './property/PropertyCard';
import { playBookmark, playTap } from '../utils/soundEngine';

export const PropertySection: React.FC = () => {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<PropertyWithHost[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    propertyService.getProperties({ pageSize: 4 }).then(data => {
      if (isMounted) {
        setProperties(data);
        setLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleSave = (id: string, title: string) => {
    const isSaved = savedIds.includes(id);
    playBookmark(!isSaved);
    setSavedIds(prev => (isSaved ? prev.filter(item => item !== id) : [...prev, id]));
    setToastMessage(isSaved ? `Removed ${title}` : `Saved ${title} to shortlist`);
    setTimeout(() => setToastMessage(null), 2000);
  };

  return (
    <section className="py-20 sm:py-28 bg-[#F8F7F3] text-[#1C221F] relative border-b border-[#252B28]/[0.08] overflow-hidden">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#1C221F] text-white text-xs font-semibold px-4 py-2 rounded-full shadow-minimal-lg flex items-center gap-2 animate-in fade-in">
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#345348] block mb-2">
              Curated Spaces in Pune
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-serif text-[#1C221F] tracking-[-0.03em] leading-[1.04] text-balance">
              Verified flats and quiet rooms for compatible residents.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start sm:self-end">
            <Link
              to="/explore?action=list-room"
              onClick={() => playTap()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#345348] bg-[#DCE7DC] hover:bg-[#cde0cd] border border-[#345348]/20 px-4 py-2.5 rounded-full transition active:scale-[0.97]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Have a Spare Room? List in 60s →</span>
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#1C221F] bg-white border border-[#1C221F]/[0.08] hover:bg-[#EFECE6] px-5 py-2.5 rounded-full transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] shadow-minimal-xs"
            >
              <span>Explore all homes</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#345348]" strokeWidth={1.65} />
            </Link>
          </div>
        </div>

        {/* Content: Real Properties or Architectural Empty Callout */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] rounded-[28px] shimmer-mask border border-[#1C221F]/[0.07]"
              />
            ))}
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {properties.map((prop, i) => (
              <PropertyCard
                key={prop.id}
                property={prop}
                index={i}
                isSaved={savedIds.includes(prop.id)}
                onToggleSave={(id, title) => toggleSave(id, title)}
                onClick={() => {
                  navigate(`/explore?property=${prop.id}`);
                }}
              />
            ))}
          </div>
        ) : (
          /* Architectural "Be the first host in Pune" Callout */
          <div className="bg-white rounded-[28px] p-8 sm:p-12 border border-[#1C221F]/[0.07] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9),0_1px_2px_rgba(20,34,30,0.03),0_12px_32px_-12px_rgba(20,34,30,0.06)] max-w-3xl mx-auto text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#DCE7DC] text-[#345348] flex items-center justify-center mx-auto mb-4">
              <Home className="w-6 h-6 stroke-[1.65]" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-serif text-[#1C221F] tracking-[-0.03em] leading-[1.04] text-balance">
              Be the first host in Pune.
            </h3>
            <p className="text-xs sm:text-sm text-[#5A6560] max-w-md mx-auto mt-2 leading-relaxed font-sans tracking-apple-body">
              Have an extra room or looking to fill a vacant flat in Baner, KP, or Viman Nagar? List in 3 minutes with zero brokerage and verified flatmates.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/explore"
                className="px-6 py-2.5 rounded-full bg-[#345348] hover:bg-[#243B35] text-white text-xs font-semibold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] flex items-center gap-2 shadow-sm"
              >
                <PlusCircle className="w-4 h-4 text-[#DCE7DC]" strokeWidth={1.65} />
                <span>List a Space in Pune</span>
              </Link>
              <Link
                to="/discover"
                className="px-5 py-2.5 rounded-full bg-[#EFECE6] hover:bg-[#E2DFD9] text-[#1C221F] text-xs font-semibold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97]"
              >
                <span>Browse Flatmates</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default PropertySection;
