import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  Building2,
  CheckCircle2,
  ShieldCheck,
  Mail,
  Loader2,
  AlertCircle,
  KeyRound,
  RotateCcw,
} from 'lucide-react';
import { institutionService } from '../../services/institutionService';
import { playSuccess, playNotificationChime } from '../../utils/soundEngine';

interface InstitutionalVerificationCardProps {
  userId: string;
  verifiedInstitution?: string | null;
  onVerified?: () => void;
}

export const InstitutionalVerificationCard: React.FC<InstitutionalVerificationCardProps> = ({
  userId,
  verifiedInstitution,
  onVerified,
}) => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'input' | 'otp'>('input');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devOtpNotification, setDevOtpNotification] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !userId) return;

    setError(null);
    setLoading(true);
    try {
      const res = await institutionService.requestOtp(userId, email.trim());
      if (!res.success) {
        setError(res.error || 'Failed to request verification code.');
        return;
      }

      setStep('otp');
      playNotificationChime();

      if (res.devOtp) {
        setDevOtpNotification(`Local Dev OTP: ${res.devOtp} (Instant test code)`);
      }
    } catch (err: any) {
      console.error('Error requesting institutional OTP:', err);
      setError(err.message || 'Error sending verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim() || !userId) return;

    setError(null);
    setLoading(true);
    try {
      const res = await institutionService.verifyOtp(userId, email.trim(), otp.trim());
      if (!res.success) {
        setError(res.error || 'Invalid or expired OTP code.');
        return;
      }

      playSuccess();
      setSuccessToast(`Verified with ${res.institutionLabel}! Institutional badge added.`);
      setDevOtpNotification(null);
      setStep('input');
      setEmail('');
      setOtp('');
      onVerified?.();
      setTimeout(() => setSuccessToast(null), 3500);
    } catch (err: any) {
      console.error('Error verifying institutional OTP:', err);
      setError(err.message || 'Error verifying code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E9EBE6] shadow-minimal-xs space-y-4">
      {/* Toast Notification */}
      <AnimatePresence>
        {successToast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 bg-[#243B35] text-white text-xs font-semibold rounded-2xl flex items-center gap-2 shadow-minimal-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-[#DCE7DC]" />
            <span>{successToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#DCE7DC] text-[#345348] flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-base text-[#243B35]">
              Campus & Work Institutional Trust
            </h3>
            <span className="text-[11px] text-[#858C87]">
              Verify your Pune college or corporate employer
            </span>
          </div>
        </div>

        {verifiedInstitution && (
          <span className="px-3 py-1 rounded-full bg-[#DCE7DC] text-[#345348] text-xs font-bold flex items-center gap-1.5 border border-[#345348]/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{verifiedInstitution}</span>
          </span>
        )}
      </div>

      {verifiedInstitution ? (
        <div className="p-4 rounded-2xl bg-[#DCE7DC]/40 border border-[#345348]/20 text-xs space-y-2">
          <div className="flex items-center gap-2 text-[#345348] font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Institutional Status: Verified · {verifiedInstitution}</span>
          </div>
          <p className="text-[#5A6560] leading-relaxed text-[11px]">
            Your college / corporate badge is displayed on your public flatmate card and resident dossier. In strict accordance with the DPDP Act, your raw email address is never stored or displayed.
          </p>
          <button
            type="button"
            onClick={() => {
              setStep('input');
              setError(null);
            }}
            className="text-[11px] text-[#345348] font-bold underline hover:text-[#243B35]"
          >
            Re-verify with another institution
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-[#5A6560] leading-relaxed">
            Connect your official college email (<span className="font-mono text-[#243B35]">.edu.in</span>, <span className="font-mono text-[#243B35]">.ac.in</span>) or corporate workplace domain (<span className="font-mono text-[#243B35]">@infosys.com</span>, <span className="font-mono text-[#243B35]">@tcs.com</span>, <span className="font-mono text-[#243B35]">@ubs.com</span>) to unlock the high-trust badge.
          </p>

          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {devOtpNotification && (
            <div className="p-3 rounded-2xl bg-[#DCE7DC] border border-[#345348]/30 text-[#243B35] text-xs font-mono font-bold flex items-center justify-between">
              <span>{devOtpNotification}</span>
              <button
                type="button"
                onClick={() => {
                  const match = devOtpNotification.match(/\d{6}/);
                  if (match) setOtp(match[0]);
                }}
                className="px-2 py-0.5 rounded bg-white text-[#345348] text-[10px] uppercase font-bold"
              >
                Auto-Fill
              </button>
            </div>
          )}

          {step === 'input' ? (
            <form onSubmit={handleRequestOtp} className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-[#858C87] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="e.g. name@adypu.edu.in or name@infosys.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#F8F7F3] border border-[#E9EBE6] text-xs text-[#252B28] focus:outline-none focus:border-[#345348] focus:bg-white transition"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="px-5 py-2.5 rounded-2xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-bold transition shadow-minimal-xs disabled:opacity-50 flex items-center justify-center gap-1.5 shrink-0 active:scale-95"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                <span>Send Code</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#5A6560]">
                <span>Enter 6-digit code sent to <strong className="text-[#243B35]">{email}</strong>:</span>
                <button
                  type="button"
                  onClick={() => setStep('input')}
                  className="text-xs text-[#345348] underline flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Change Email
                </button>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <KeyRound className="w-4 h-4 text-[#858C87] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#F8F7F3] border border-[#E9EBE6] text-xs font-mono tracking-widest text-[#252B28] focus:outline-none focus:border-[#345348] focus:bg-white transition"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || otp.trim().length !== 6}
                  className="px-5 py-2.5 rounded-2xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-bold transition shadow-minimal-xs disabled:opacity-50 flex items-center justify-center gap-1.5 shrink-0 active:scale-95"
                >
                  {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Verify Code</span>
                </button>
              </div>
            </form>
          )}

          <div className="text-[10px] text-[#858C87] flex items-center gap-1 pt-1">
            <ShieldCheck className="w-3 h-3 text-[#345348]" />
            <span>DPDP Act Compliant: Institutional domains are hashed or translated to badges. Raw email is never stored.</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstitutionalVerificationCard;
