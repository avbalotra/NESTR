import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Camera,
  RefreshCw,
  Copy,
  Check,
  Video,
  Upload,
  X,
  Loader2,
  Lock,
} from 'lucide-react';
import {
  verificationService,
  type VerificationStatus,
  type VerificationSubmissionRow,
} from '../../services/verificationService';
import { triggerInAppPillToast } from '../NotificationCenter';

interface TrustVerificationCardProps {
  userId: string;
  initialStatus?: VerificationStatus;
  isVerified?: boolean;
  onStatusUpdated?: () => void;
}

export const TrustVerificationCard: React.FC<TrustVerificationCardProps> = ({
  userId,
  initialStatus,
  isVerified = false,
  onStatusUpdated,
}) => {
  const [status, setStatus] = useState<VerificationStatus>(initialStatus || 'not_verified');
  const [latestSubmission, setLatestSubmission] = useState<VerificationSubmissionRow | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(false);

  // Form & Challenge Phrase State
  const [isOpen, setIsOpen] = useState(false);
  const [challengePhrase, setChallengePhrase] = useState(() =>
    verificationService.generateChallengePhrase()
  );
  const [isCopied, setIsCopied] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load verification status on mount or when userId changes
  useEffect(() => {
    if (!userId) return;
    let isMounted = true;
    setIsLoadingStatus(true);

    verificationService
      .getMyVerificationStatus(userId)
      .then(res => {
        if (!isMounted) return;
        setStatus(res.status);
        setLatestSubmission(res.latestSubmission);
      })
      .catch(err => {
        console.error('Error fetching verification status:', err);
      })
      .finally(() => {
        if (isMounted) setIsLoadingStatus(false);
      });

    return () => {
      isMounted = false;
    };
  }, [userId]);

  // Clean up preview object URL
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleRefreshPhrase = () => {
    setChallengePhrase(verificationService.generateChallengePhrase());
  };

  const handleCopyPhrase = () => {
    navigator.clipboard.writeText(challengePhrase);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('Video size exceeds 15MB limit. Please record a brief 5–10 second clip.');
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleClearSelectedVideo = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmitVerification = async () => {
    if (!selectedFile) {
      setErrorMsg('Please record or select a video selfie before submitting.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await verificationService.submitVideoVerification(
        userId,
        selectedFile,
        challengePhrase
      );

      if (res.success) {
        setStatus('pending');
        setIsOpen(false);
        handleClearSelectedVideo();
        setSuccessToast('Verification video submitted securely! Our team will review within 24h.');
        triggerInAppPillToast({
          id: `trust-${userId}-${Date.now()}`,
          user_id: userId,
          type: 'system',
          title: 'Verification In Review',
          body: 'Your challenge video selfie was submitted securely to the private trust queue.',
          link: '/my-profile',
          is_read: false,
          created_at: new Date().toISOString(),
        });
        setTimeout(() => setSuccessToast(null), 4500);
        onStatusUpdated?.();
      } else {
        setErrorMsg(res.error || 'Failed to submit verification video.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during submission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-[#E9EBE6] shadow-minimal-md relative overflow-hidden">
      {/* Toast Notification */}
      <AnimatePresence>
        {successToast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-4 p-3.5 rounded-2xl bg-[#DCE7DC] border border-[#345348]/20 text-[#243B35] text-xs font-semibold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#345348] shrink-0" />
            <span>{successToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header and Current Status Indicator */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              status === 'verified' || isVerified
                ? 'bg-[#DCE7DC] text-[#243B35]'
                : status === 'pending' || status === 'under_review'
                ? 'bg-amber-50 text-amber-700'
                : status === 'resubmission_required'
                ? 'bg-orange-50 text-orange-700'
                : 'bg-[#F4F5F1] text-[#345348]'
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-serif text-[#243B35] leading-snug">
              TrueNest Trust & Identity
            </h3>
            <p className="text-xs text-[#858C87] mt-0.5">
              Verified resident status & human liveness check
            </p>
          </div>
        </div>

        {/* Status Pill */}
        {isLoadingStatus ? (
          <div className="px-3 py-1 rounded-full bg-[#F4F5F1] text-[#858C87] text-[11px] font-bold flex items-center gap-1.5">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>Checking...</span>
          </div>
        ) : status === 'verified' || isVerified ? (
          <span className="px-3 py-1 rounded-full bg-[#DCE7DC] text-[#243B35] text-[11px] font-bold border border-[#345348]/20 flex items-center gap-1.5 shadow-minimal-xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#345348]" />
            <span>Verified Resident</span>
          </span>
        ) : status === 'pending' || status === 'under_review' ? (
          <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold border border-amber-200 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            <span>In Review (24h)</span>
          </span>
        ) : status === 'resubmission_required' ? (
          <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-800 text-[11px] font-bold border border-orange-200 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-orange-600" />
            <span>Resubmission Required</span>
          </span>
        ) : status === 'rejected' ? (
          <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-800 text-[11px] font-bold border border-rose-200 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
            <span>Unverified</span>
          </span>
        ) : (
          <span className="px-3 py-1 rounded-full bg-[#F4F5F1] text-[#6A706C] text-[11px] font-bold border border-[#E9EBE6]">
            Not Verified
          </span>
        )}
      </div>

      {/* Description / Callout */}
      <div className="mt-4 pt-4 border-t border-[#E9EBE6]">
        {status === 'verified' || isVerified ? (
          <div className="p-3.5 rounded-2xl bg-[#F8F7F3] border border-[#E9EBE6] text-xs text-[#345348] flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#345348] shrink-0" />
            <span>
              Your profile is verified. Other residents see the green verified badge on your profile and flat listings.
            </span>
          </div>
        ) : status === 'pending' || status === 'under_review' ? (
          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1">
            <div className="font-semibold flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-700" />
              <span>Video Selfie Submitted</span>
            </div>
            <p className="text-[11px] text-amber-800/90 leading-relaxed">
              Your challenge-phrase video is currently being reviewed by our Pune Trust & Safety team. You will be notified as soon as verification is approved.
            </p>
          </div>
        ) : status === 'resubmission_required' ? (
          <div className="p-3.5 rounded-2xl bg-orange-50/70 border border-orange-200/80 text-xs text-orange-950 space-y-1.5 mb-3">
            <div className="font-bold flex items-center gap-1.5 text-orange-800">
              <AlertCircle className="w-3.5 h-3.5 text-orange-600" />
              <span>Reviewer Note:</span>
            </div>
            <p className="text-xs text-orange-900 bg-white/70 p-2 rounded-xl border border-orange-200/60 font-mono">
              {latestSubmission?.reviewer_notes || 'Please record a clear 5-10 second video selfie speaking the challenge phrase.'}
            </p>
            <p className="text-[11px] text-orange-800/80">
              Tap the button below to generate a new phrase and re-record your verification selfie.
            </p>
          </div>
        ) : (
          <div className="text-xs text-[#6A706C] leading-relaxed mb-4">
            Get the <strong className="text-[#243B35]">Verified Resident Badge</strong> on your profile. Verified members receive 4.2× faster flatmate responses and unlock verified-only flat viewings.
          </div>
        )}

        {/* Trigger Button if not verified or resubmission requested */}
        {status !== 'verified' && !isVerified && status !== 'pending' && status !== 'under_review' && (
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="w-full mt-2 py-2.5 px-4 rounded-2xl bg-[#243B35] hover:bg-[#1a2b26] active:scale-[0.98] text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-minimal-sm"
          >
            <Camera className="w-4 h-4 text-[#DCE7DC]" />
            <span>{status === 'resubmission_required' ? 'Re-record Video Selfie' : 'Get TrueNest Verified'}</span>
          </button>
        )}
      </div>

      {/* Expandable Verification Submission Form */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-5 pt-5 border-t border-[#E9EBE6] space-y-4">
              {/* Privacy Minimization Banner */}
              <div className="p-3.5 rounded-2xl bg-[#F8F7F3] border border-[#E9EBE6] text-xs text-[#252B28] flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-[#345348] shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  <strong className="font-bold text-[#243B35]">Zero Aadhaar / Govt ID Policy:</strong> In compliance with Indian data privacy minimization (DPDP Act), TrueNest never asks for or stores government ID numbers. Verification is conducted purely through an ephemeral spoken video selfie challenge.
                </div>
              </div>

              {/* Challenge Phrase Box */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#345348] block mb-1.5">
                  Your Spoken Challenge Phrase
                </label>
                <div className="p-3.5 rounded-2xl bg-[#243B35] text-white flex items-center justify-between gap-3 shadow-minimal-xs">
                  <div className="font-mono text-xs sm:text-sm font-bold tracking-wide text-[#DCE7DC]">
                    "{challengePhrase}"
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyPhrase}
                      className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
                      title="Copy phrase"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={handleRefreshPhrase}
                      className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
                      title="Generate new phrase"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-[10px] text-[#858C87] mt-1">
                  Hold your camera up and clearly read the phrase out loud in a 5–10 second video.
                </p>
              </div>

              {/* Video Recording / Upload Field */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  capture="user"
                  onChange={handleFileChange}
                  className="hidden"
                  id="truenest-video-selfie-input"
                />

                {!selectedFile ? (
                  <label
                    htmlFor="truenest-video-selfie-input"
                    className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-[#CCD2C9] hover:border-[#345348] bg-[#F8F7F3] hover:bg-[#F2F4EE] transition cursor-pointer text-center group"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-white border border-[#E9EBE6] flex items-center justify-center text-[#345348] group-hover:scale-105 transition shadow-minimal-xs mb-2">
                      <Camera className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-[#243B35]">
                      Record Video Selfie or Select File
                    </span>
                    <span className="text-[11px] text-[#858C87] mt-0.5">
                      Front-camera capture recommended • Max 15MB • 5–10 seconds
                    </span>
                  </label>
                ) : (
                  <div className="space-y-2">
                    <div className="relative rounded-2xl overflow-hidden bg-black aspect-video max-h-56 flex items-center justify-center">
                      {previewUrl && (
                        <video
                          src={previewUrl}
                          controls
                          className="w-full h-full object-contain"
                        />
                      )}
                      <button
                        type="button"
                        onClick={handleClearSelectedVideo}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 hover:bg-black text-white text-xs transition"
                        title="Remove video"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#858C87] px-1">
                      <span className="truncate max-w-[200px]">{selectedFile.name}</span>
                      <span>{(selectedFile.size / (1024 * 1024)).toFixed(1)} MB</span>
                    </div>
                  </div>
                )}
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Action Buttons (Meets >= 44px touch targets) */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2.5 min-h-[44px] rounded-2xl bg-[#F4F5F1] hover:bg-[#E9EBE6] text-[#252B28] text-xs font-bold transition flex items-center justify-center active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmitVerification}
                  disabled={!selectedFile || isSubmitting}
                  className="flex-1 py-2.5 px-4 min-h-[44px] rounded-2xl bg-[#243B35] hover:bg-[#1a2b26] disabled:opacity-50 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-minimal-sm active:scale-[0.98]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#DCE7DC]" />
                      <span>Encrypting & Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-[#DCE7DC]" />
                      <span>Submit for Verification</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
