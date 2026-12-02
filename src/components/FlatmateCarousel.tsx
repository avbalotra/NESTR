import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, ShieldCheck, Users, Sparkles, CheckCircle2 } from 'lucide-react';
import { profileService, type ProfileRow } from '../services/profileService';
import FlatmateCard from './FlatmateCard';

const FlatmateCarousel: React.FC = () => {
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    profileService.getDiscoverProfiles(undefined, 0, 4).then(data => {
      if (isMounted) {
        setProfiles(data);
        setLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="py-24 lg:py-32 relative bg-[#F4F5F1] text-[#252B28] overflow-hidden border-b border-[#E9EBE6]">
      {/* Subtle ambient warmth */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#DCE7DC]/40 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#D9CBB8]/30 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
        {/* Editorial Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-14"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-[#DCE7DC] border border-[#345348]/15 text-[#345348] text-xs font-bold uppercase tracking-wider shadow-minimal-xs">
              <span className="w-2 h-2 rounded-full bg-[#345348]" />
              <span>Curated Flatmate Discovery</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-[#243B35] tracking-tight leading-tight">
              Meet your kind of people.
            </h2>
            <p className="text-base sm:text-lg text-[#858C87] mt-3 leading-relaxed font-normal">
              Compatibility goes beyond rent. Find people whose everyday habits make living together easier.
            </p>
          </div>

          <Link
            to="/discover"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#252B28] bg-white border border-[#E9EBE6] hover:bg-[#F8F7F3] active:scale-[0.98] min-h-[44px] px-6 py-3 rounded-2xl transition-all shadow-minimal-xs shrink-0 self-start sm:self-end"
          >
            <span>View all flatmates</span>
            <ArrowUpRight className="w-4 h-4 text-[#345348]" />
          </Link>
        </motion.div>

        {/* Real Profiles or Honest Resident Cohort Announcement */}
        {profiles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {profiles.map((profile, i) => (
              <FlatmateCard key={profile.id} profile={profile} index={i} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#E9EBE6] shadow-minimal-md max-w-3xl mx-auto text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#DCE7DC] flex items-center justify-center mx-auto mb-5 text-[#345348]">
              <Users className="w-8 h-8" />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F8F7F3] border border-[#E9EBE6] text-xs font-bold text-[#345348] mb-4">
              <ShieldCheck className="w-4 h-4" />
              <span>Strict Human Resident Standard</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-[#252B28] font-display tracking-tight mb-3">
              Pune Resident Cohort Now Onboarding
            </h3>
            <p className="text-xs sm:text-sm text-[#858C87] max-w-xl mx-auto leading-relaxed mb-8">
              TrueNest operates strictly with genuine human residents. We never populate directories with synthetic users or simulated personas. Complete your mandatory 6-photo profile to be matched with verified working professionals in Pune.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/onboarding"
                className="px-6 py-3.5 min-h-[44px] rounded-xl bg-[#345348] hover:bg-[#243B35] active:scale-[0.98] text-white text-xs font-bold shadow-minimal-xs transition flex items-center justify-center gap-2"
              >
                <span>Join Resident Cohort</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                to="/discover"
                className="px-6 py-3.5 min-h-[44px] rounded-xl bg-[#F8F7F3] hover:bg-[#F4F5F1] active:scale-[0.98] border border-[#E9EBE6] text-[#252B28] text-xs font-bold transition flex items-center justify-center"
              >
                Explore Discover Page
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default FlatmateCarousel;
