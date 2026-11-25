import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const FinalCTA: React.FC = () => (
  <section className="py-24 lg:py-32 bg-[#F8F7F3] relative overflow-hidden">
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55 }}
        className="relative bg-[#243B35] rounded-3xl sm:rounded-[40px] px-8 py-16 sm:px-14 sm:py-20 lg:py-24 text-center overflow-hidden border border-[#345348] shadow-minimal-lg"
      >
        {/* Subtle ambient glows inside the card */}
        <div className="absolute -top-32 -left-32 w-80 h-80 bg-[#345348] opacity-50 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-[#DCE7DC] opacity-15 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 max-w-3xl mx-auto">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#DCE7DC] text-xs font-bold uppercase tracking-wider mb-6 shadow-minimal-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#DCE7DC]" />
            <span>Verified Living Community in Pune</span>
          </div>

          {/* Signature Headline */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-white leading-[1.1] tracking-tight">
            Your next chapter starts with the right people.
          </h2>

          <p className="text-base sm:text-lg text-[#DCE7DC]/85 mt-5 max-w-xl mx-auto leading-relaxed font-normal">
            Move into a home where you belong. Connect with verified human flatmates across Baner, Koregaon Park, Kothrud, and Pune&apos;s leading hubs.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-9">
            <Link
              to="/discover"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white hover:bg-[#F4F5F1] active:scale-[0.97] min-h-[48px] text-[#243B35] text-sm font-bold rounded-2xl transition-all duration-200 shadow-minimal-sm hover:shadow-minimal-hover"
            >
              <span>Find your flatmate</span>
              <ArrowRight className="w-4 h-4 text-[#243B35]" />
            </Link>
            <Link
              to="/explore"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-white/10 hover:bg-white/15 active:scale-[0.97] min-h-[48px] text-white text-sm font-bold rounded-2xl transition-all duration-200 border border-white/20"
            >
              Explore homes
            </Link>
          </div>

          {/* Security & Verification Assurance */}
          <div className="mt-10 pt-6 border-t border-white/15 flex flex-wrap items-center justify-center gap-6 text-xs text-[#DCE7DC]/75">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#DCE7DC]" /> 100% Verified Profiles
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#DCE7DC]" /> Mandatory 6-Photo Policy
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#DCE7DC]" /> Direct Owner Communication
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  </section>
);

export default FinalCTA;
