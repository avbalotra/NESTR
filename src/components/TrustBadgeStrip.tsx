import React from 'react';
import { ShieldCheck, Video, Building2, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { playTap } from '../utils/soundEngine';

export interface TrustBadgeStripProps {
  identityVerified?: boolean;
  spaceVerified?: boolean;
  verifiedInstitution?: string | null;
  isOwnerPending?: boolean;
  kycProgressText?: string;
  onOpenVerification?: () => void;
  compact?: boolean;
  className?: string;
}

export const TrustBadgeStrip: React.FC<TrustBadgeStripProps> = ({
  identityVerified = false,
  spaceVerified = false,
  verifiedInstitution,
  isOwnerPending = false,
  kycProgressText = 'Complete KYC to Unlock Live Feed · 2/3 Done',
  onOpenVerification,
  compact = false,
  className = '',
}) => {
  return (
    <div className={`flex flex-wrap items-center gap-1.5 select-none ${className}`}>
      {/* 1. Verified Identity Shield */}
      {identityVerified && (
        <span
          className={`inline-flex items-center gap-1 rounded-full font-bold bg-[#345348] text-[#F8F7F3] border border-[#345348]/40 shadow-minimal-xs tracking-tight transition hover:bg-[#253D35] ${
            compact ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-0.5 text-[10px]'
          }`}
          title="Verified Resident Identity: Live front-camera selfie matched with Masked Aadhaar"
        >
          <ShieldCheck className="w-3 h-3 text-[#DCE7DC] shrink-0" strokeWidth={1.75} />
          <span>Aadhaar &amp; Face Verified</span>
        </span>
      )}

      {/* 2. Verified Space Shield */}
      {spaceVerified && (
        <span
          className={`inline-flex items-center gap-1 rounded-full font-bold bg-[#14221E] text-[#DCE7DC] border border-[#345348]/40 shadow-minimal-xs tracking-tight transition hover:bg-black ${
            compact ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-0.5 text-[10px]'
          }`}
          title="Verified Home Space: Inspected via 5-min live video call or Pune field team on-site"
        >
          <Video className="w-3 h-3 text-[#DCE7DC] shrink-0" strokeWidth={1.75} />
          <span>Video-Call &amp; Space Verified</span>
        </span>
      )}

      {/* 3. Institutional Badge */}
      {verifiedInstitution && (
        <span
          className={`inline-flex items-center gap-1 rounded-full font-semibold bg-[#DCE7DC] text-[#14221E] border border-[#345348]/20 shadow-minimal-xs tracking-tight truncate max-w-[170px] ${
            compact ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-0.5 text-[10px]'
          }`}
          title={`Institution Verified: ${verifiedInstitution}`}
        >
          <Building2 className="w-3 h-3 text-[#345348] shrink-0" strokeWidth={1.75} />
          <span className="truncate">{verifiedInstitution}</span>
        </span>
      )}

      {/* 4. Pending Verification State (Owner Only) */}
      {isOwnerPending && !identityVerified && !spaceVerified && (
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            playTap();
            onOpenVerification?.();
          }}
          className={`inline-flex items-center gap-1.5 rounded-full font-bold bg-[#FBF5EC] hover:bg-[#F3EADB] text-[#7A4B1A] border border-[#DFCEBA] shadow-minimal-xs transition active:scale-95 text-left cursor-pointer ${
            compact ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-0.5 text-[10px]'
          }`}
          title="Click to complete live biometric KYC and unlock 100% marketplace visibility"
        >
          <Lock className="w-3 h-3 text-[#7A4B1A] shrink-0" strokeWidth={1.75} />
          <span className="truncate max-w-[210px]">{kycProgressText}</span>
          <ArrowRight className="w-2.5 h-2.5 text-[#7A4B1A] shrink-0 opacity-70" />
        </button>
      )}
    </div>
  );
};

export default TrustBadgeStrip;
