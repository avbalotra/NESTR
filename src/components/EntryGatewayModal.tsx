import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Building2,
  Users,
  Sparkles,
  ArrowRight,
  X,
  ShieldCheck,
  Video,
  HeartHandshake,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { playTap, playSuccess } from '../utils/soundEngine';
import BrandLogo from './BrandLogo';

export interface EntryGatewayModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPath?: (path: 'host' | 'seeker') => void;
}

export const EntryGatewayModal: React.FC<EntryGatewayModalProps> = ({
  isOpen,
  onClose,
  onSelectPath,
}) => {
  const navigate = useNavigate();
  const { user, profile, refreshProfile } = useAuth();
  const [submitting, setSubmitting] = useState<'host' | 'seeker' | null>(null);

  const handleSelect = async (path: 'host' | 'seeker') => {
    playTap();
    setSubmitting(path);

    try {
      if (user && isSupabaseConfigured) {
        const hasRoom = path === 'host';
        await supabase
          .from('profiles')
          .update({
            role_mode: path,
            has_room: hasRoom,
            updated_at: new Date().toISOString(),
          } as any)
          .eq('id', user.id);

        await refreshProfile?.();
      }

      playSuccess();

      if (onSelectPath) {
        onSelectPath(path);
      }

      onClose();

      if (path === 'host') {
        // Route directly into the Property Listing Workspace + 10-sec camera walkthrough
        if (!user) {
          navigate('/login?redirect=' + encodeURIComponent('/explore?action=list-room'));
        } else {
          navigate('/explore?action=list-room');
        }
      } else {
        // Route into the 3-Step Guided Flatmate Match Funnel
        if (!user) {
          navigate('/signup?role=seeker');
        } else {
          navigate('/onboarding');
        }
      }
    } catch (err) {
      console.error('Error selecting entry gateway path:', err);
      onClose();
      navigate(path === 'host' ? '/explore?action=list-room' : '/onboarding');
    } finally {
      setSubmitting(null);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#14221E]/60 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 14 }}
          transition={{ type: 'spring', damping: 28, stiffness: 360 }}
          className="relative w-full max-w-2xl bg-[#F8F7F3] rounded-[32px] border border-[#14221E]/10 shadow-[0_24px_64px_-16px_rgba(20,34,30,0.28)] p-6 sm:p-8 z-10 overflow-hidden"
        >
          {/* Subtle architectural ambient aura */}
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#DCE7DC]/60 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-[#345348]/10 blur-3xl pointer-events-none" />

          {/* Close button */}
          <button
            type="button"
            onClick={() => {
              playTap();
              onClose();
            }}
            className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/80 hover:bg-white border border-[#14221E]/10 flex items-center justify-center text-[#5A6560] hover:text-[#14221E] transition active:scale-95 shadow-minimal-xs"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Header */}
          <div className="text-center max-w-md mx-auto mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCE7DC] border border-[#345348]/20 text-[#345348] text-[11px] font-bold uppercase tracking-wider mb-3 shadow-minimal-xs">
              <BrandLogo size={12} theme="dark" />
              <span>Choose Your Pune Journey</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-[#14221E] tracking-tight leading-tight">
              Welcome to <span className="italic font-normal text-[#345348]">TrueNest</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#5A6560] mt-1.5 leading-relaxed font-sans">
              Select how you want to begin. You can switch or list spaces at any time.
            </p>
          </div>

          {/* Dual Interactive Split Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {/* CARD A — List My Property */}
            <motion.div
              whileHover={{ y: -3, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => !submitting && handleSelect('host')}
              className={`group relative cursor-pointer p-6 rounded-[26px] bg-white border border-[#14221E]/[0.08] hover:border-[#345348] hover:shadow-[0_12px_32px_-12px_rgba(52,83,72,0.18)] transition-all duration-200 flex flex-col justify-between ${
                submitting === 'host' ? 'opacity-70 pointer-events-none' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#DCE7DC] text-[#345348] flex items-center justify-center group-hover:bg-[#345348] group-hover:text-[#F8F7F3] transition-colors shadow-minimal-xs">
                    <Building2 className="w-6 h-6" strokeWidth={1.65} />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F4F5F1] text-[10px] font-bold text-[#345348] border border-[#E9EBE6] group-hover:border-[#345348]/30">
                    Host & Owner
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#14221E] group-hover:text-[#345348] transition-colors flex items-center gap-1.5">
                  <span>List My Property</span>
                </h3>
                <p className="text-xs text-[#5A6560] mt-2 leading-relaxed">
                  Have a flat or spare room in Pune? List with a 10-sec live walkthrough &amp; find verified tenants.
                </p>

                {/* Feature Highlights */}
                <div className="mt-4 space-y-2 pt-3 border-t border-[#14221E]/[0.06]">
                  <div className="flex items-center gap-2 text-[11px] text-[#5A6560]">
                    <Video className="w-3.5 h-3.5 text-[#345348] shrink-0" />
                    <span>Anti-Broker 10-sec live camera verification</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-[#5A6560]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#345348] shrink-0" />
                    <span>Zero brokerage · Direct resident agreements</span>
                  </div>
                </div>
              </div>

              {/* Action Pill */}
              <div className="mt-6 flex items-center justify-between pt-3">
                <span className="text-xs font-bold text-[#345348] group-hover:translate-x-1 transition-transform">
                  List Space in 60s
                </span>
                <div className="w-7 h-7 rounded-full bg-[#DCE7DC] group-hover:bg-[#345348] text-[#345348] group-hover:text-white flex items-center justify-center transition-colors shadow-minimal-xs">
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                </div>
              </div>
            </motion.div>

            {/* CARD B — Find a Flatmate Match */}
            <motion.div
              whileHover={{ y: -3, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => !submitting && handleSelect('seeker')}
              className={`group relative cursor-pointer p-6 rounded-[26px] bg-gradient-to-br from-[#345348] to-[#14221E] text-white border border-[#345348] hover:shadow-[0_16px_36px_-12px_rgba(20,34,30,0.36)] transition-all duration-200 flex flex-col justify-between ${
                submitting === 'seeker' ? 'opacity-70 pointer-events-none' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md text-[#DCE7DC] flex items-center justify-center group-hover:bg-white group-hover:text-[#345348] transition-colors shadow-minimal-xs border border-white/20">
                    <Users className="w-6 h-6" strokeWidth={1.65} />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md text-[10px] font-bold text-[#DCE7DC] border border-white/20">
                    Seeker · Roommate
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white flex items-center gap-1.5">
                  <span>Find a Flatmate Match</span>
                  <Sparkles className="w-4 h-4 text-[#DCE7DC]" />
                </h3>
                <p className="text-xs text-[#DCE7DC]/80 mt-2 leading-relaxed">
                  Match with verified Pune students &amp; professionals based on habits, budget, and vibe.
                </p>

                {/* Feature Highlights */}
                <div className="mt-4 space-y-2 pt-3 border-t border-white/10">
                  <div className="flex items-center gap-2 text-[11px] text-[#DCE7DC]/90">
                    <HeartHandshake className="w-3.5 h-3.5 text-[#DCE7DC] shrink-0" />
                    <span>3-Step Guided Match Funnel with exact 3-word vibe</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-[#DCE7DC]/90">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#DCE7DC] shrink-0" />
                    <span>Verified campus (.edu) &amp; IT park trust badges</span>
                  </div>
                </div>
              </div>

              {/* Action Pill */}
              <div className="mt-6 flex items-center justify-between pt-3">
                <span className="text-xs font-bold text-[#DCE7DC] group-hover:translate-x-1 transition-transform">
                  Start 3-Step Match
                </span>
                <div className="w-7 h-7 rounded-full bg-white text-[#14221E] flex items-center justify-center transition-colors shadow-minimal-xs">
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Bottom Security Note */}
          <div className="mt-6 text-center">
            <p className="text-[11px] text-[#858C87] flex items-center justify-center gap-1.5 font-sans">
              <ShieldCheck className="w-3.5 h-3.5 text-[#345348]" />
              <span>DPDP Act Compliant · Authentic Registered Pune Profiles Only · Zero Fake Data</span>
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default EntryGatewayModal;
