import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Camera,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  Upload,
  Lock,
  FileText,
  Building,
  GraduationCap,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Sun,
  Eye,
} from 'lucide-react';
import { identityService } from '../services/identityService';
import { playTap, playSuccess } from '../utils/soundEngine';

export interface IdentityVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  onVerificationSubmitted?: () => void;
}

export const IdentityVerificationModal: React.FC<IdentityVerificationModalProps> = ({
  isOpen,
  onClose,
  userId,
  onVerificationSubmitted,
}) => {
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1: Camera state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selfieBlob, setSelfieBlob] = useState<Blob | null>(null);
  const [selfiePreviewUrl, setSelfiePreviewUrl] = useState<string | null>(null);

  // Step 2: ID Proof state
  const [idType, setIdType] = useState<'masked_govt' | 'college' | 'company'>('masked_govt');
  const [pinDigits, setPinDigits] = useState<string[]>(['', '', '', '']);
  const pinInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [idProofFile, setIdProofFile] = useState<File | null>(null);
  const [idProofPreviewUrl, setIdProofPreviewUrl] = useState<string | null>(null);

  // Global state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const aadhaarLast4 = pinDigits.join('');

  // Initialize or stop camera stream
  useEffect(() => {
    if (isOpen && step === 1 && !selfieBlob) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, step, selfieBlob]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 720 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play().catch(() => {});
      }
    } catch (err: any) {
      console.warn('Camera access denied or unavailable:', err);
      setCameraError('Camera access unavailable. Please allow camera permissions in your browser to verify liveness.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleCaptureSelfie = () => {
    if (!videoRef.current) return;
    playTap();

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 720;
    canvas.height = video.videoHeight || 960;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw video frame to canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      blob => {
        if (blob) {
          setSelfieBlob(blob);
          const preview = URL.createObjectURL(blob);
          setSelfiePreviewUrl(preview);
          stopCamera();
          playSuccess();
        }
      },
      'image/webp',
      0.88
    );
  };

  const handleRetakeSelfie = () => {
    playTap();
    setSelfieBlob(null);
    if (selfiePreviewUrl) {
      URL.revokeObjectURL(selfiePreviewUrl);
      setSelfiePreviewUrl(null);
    }
    startCamera();
  };

  const handlePinChange = (idx: number, value: string) => {
    const char = value.slice(-1).replace(/\D/g, '');
    const nextDigits = [...pinDigits];
    nextDigits[idx] = char;
    setPinDigits(nextDigits);

    if (char && idx < 3) {
      pinInputRefs.current[idx + 1]?.focus();
    }
  };

  const handlePinKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pinDigits[idx] && idx > 0) {
      pinInputRefs.current[idx - 1]?.focus();
    }
  };

  const handleIdFileSelect = (file: File | undefined) => {
    if (!file) return;
    playTap();

    if (file.size > 15 * 1024 * 1024) {
      setSubmitError('Document exceeds 15MB limit. Please select a smaller file.');
      return;
    }

    setSubmitError(null);
    setIdProofFile(file);

    if (file.type.startsWith('image/')) {
      const preview = URL.createObjectURL(file);
      setIdProofPreviewUrl(preview);
    } else {
      setIdProofPreviewUrl(null);
    }
  };

  const handleSubmit = async () => {
    if (!selfieBlob || !idProofFile || !userId) return;

    if (idType === 'masked_govt' && aadhaarLast4.length !== 4) {
      setSubmitError('Please enter all 4 digits of your Masked Aadhaar card.');
      return;
    }

    playTap();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await identityService.submitIdentityVerification({
        userId,
        selfieBlob,
        idProofFile,
        aadhaarLast4: idType === 'masked_govt' ? aadhaarLast4 : undefined,
      });

      if (result.success) {
        playSuccess();
        setIsSuccess(true);
        onVerificationSubmitted?.();
      } else {
        setSubmitError(result.error || 'Failed to submit verification. Please try again.');
      }
    } catch (err: any) {
      setSubmitError(err.message || 'An unexpected error occurred during submission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-md animate-fade-in">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="w-full max-w-lg bg-[#F8F7F3] rounded-3xl shadow-2xl border border-white/20 flex flex-col overflow-hidden text-[#14221E] max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-white border-b border-[#E9EBE6] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#345348] text-white flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-4 h-4 text-[#DCE7DC]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#14221E]">
                Identity &amp; Liveness Verification
              </h3>
              <p className="text-[10px] text-[#5A6560]">
                {step === 1 ? 'Step 1 of 2: Live Front Camera Selfie' : 'Step 2 of 2: Masked Aadhaar or Verified ID'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-[#F8F7F3] hover:bg-[#E9EBE6] text-[#5A6560] flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Success Screen */}
          {isSuccess ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-[#345348] text-white flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-8 h-8 text-[#DCE7DC]" />
              </div>
              <h4 className="text-base font-serif font-bold text-[#14221E]">
                Verification Submitted for Approval
              </h4>
              <p className="text-xs text-[#5A6560] max-w-xs mx-auto leading-relaxed">
                Your live selfie and encrypted ID proof have been securely queued for review.
                Once confirmed, your profile will immediately unlock the <strong>Aadhaar &amp; Face Verified</strong> trust shield!
              </p>

              <div className="p-3 rounded-2xl bg-[#DCE7DC]/40 border border-[#345348]/20 text-[11px] text-[#345348] font-semibold max-w-xs mx-auto flex items-center gap-2">
                <Lock className="w-4 h-4 shrink-0" />
                <span>Strict DPDP Privacy: Raw documents are automatically purged upon verification approval.</span>
              </div>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-6 py-2.5 rounded-full bg-[#345348] text-white text-xs font-bold shadow-md hover:bg-[#253D35] transition"
                >
                  Done
                </button>
              </div>
            </div>
          ) : step === 1 ? (
            /* STEP 1: LIVE SELFIE CAMERA */
            <div className="space-y-3.5">
              {/* Live Lighting Tip Banner */}
              <div className="p-2.5 rounded-2xl bg-[#DCE7DC] border border-[#345348]/20 flex items-center gap-2 text-xs text-[#14221E]">
                <Sun className="w-4 h-4 text-[#345348] shrink-0" />
                <span className="font-semibold text-[11px]">
                  Face the camera in good light — gallery uploads are disabled to prevent fake profiles.
                </span>
              </div>

              {/* Camera Preview / Snapshot */}
              <div className="relative rounded-2xl overflow-hidden aspect-[3/4] max-h-[340px] bg-black flex items-center justify-center border border-white/20 shadow-inner">
                {selfiePreviewUrl ? (
                  <img
                    src={selfiePreviewUrl}
                    alt="Selfie Snapshot"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform -scale-x-100"
                    />

                    {/* Oval Face Guide with Pulsing Forest Green Ring */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-44 h-60 rounded-[50%] border-2 border-[#345348] ring-4 ring-[#345348]/40 animate-pulse shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center">
                        <span className="text-[10px] font-semibold text-white/90 bg-[#14221E]/80 px-3 py-1 rounded-full backdrop-blur-md border border-white/20">
                          Align Face Here
                        </span>
                      </div>
                    </div>
                  </>
                )}

                {/* Error Banner */}
                {cameraError && (
                  <div className="absolute inset-0 bg-black/85 p-4 flex flex-col items-center justify-center text-center text-white space-y-2">
                    <AlertCircle className="w-8 h-8 text-amber-400" />
                    <span className="text-xs">{cameraError}</span>
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-4 py-1.5 rounded-full bg-[#345348] text-white text-xs font-bold hover:bg-[#253D35]"
                    >
                      Retry Camera
                    </button>
                  </div>
                )}
              </div>

              {/* Actions for Step 1 */}
              <div className="flex items-center justify-between pt-1">
                {selfieBlob ? (
                  <>
                    <button
                      type="button"
                      onClick={handleRetakeSelfie}
                      className="px-4 py-2 rounded-xl bg-white border border-[#E9EBE6] text-[#5A6560] text-xs font-bold hover:bg-[#F8F7F3] transition flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retake</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        setStep(2);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#345348] text-white text-xs font-bold hover:bg-[#253D35] transition flex items-center gap-1.5 shadow-sm"
                    >
                      <span>Proceed to ID Proof</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <div className="w-full flex flex-col items-center gap-2">
                    {/* Tactile Shutter Button */}
                    <button
                      type="button"
                      onClick={handleCaptureSelfie}
                      disabled={Boolean(cameraError)}
                      className="w-16 h-16 rounded-full border-4 border-white/90 bg-[#345348] hover:bg-[#253D35] active:scale-90 transition-transform shadow-lg flex items-center justify-center text-white disabled:opacity-50"
                      aria-label="Capture Selfie"
                    >
                      <Camera className="w-6 h-6 text-[#DCE7DC]" />
                    </button>
                    <span className="text-[11px] font-semibold text-[#5A6560]">
                      Tap shutter to capture live selfie
                    </span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* STEP 2: ID PROOF UPLOAD */
            <div className="space-y-4">
              {/* ID Type Selector */}
              <div>
                <label className="text-xs font-bold text-[#14221E] block mb-1.5">
                  Select Identification Proof:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      setIdType('masked_govt');
                    }}
                    className={`p-2.5 rounded-xl text-left border text-xs font-semibold flex flex-col items-start gap-1 transition ${
                      idType === 'masked_govt'
                        ? 'bg-[#345348] text-white border-[#345348]'
                        : 'bg-white border-[#E9EBE6] text-[#5A6560] hover:border-[#345348]/30'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span className="text-[11px] leading-tight">Masked Aadhaar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      setIdType('college');
                    }}
                    className={`p-2.5 rounded-xl text-left border text-xs font-semibold flex flex-col items-start gap-1 transition ${
                      idType === 'college'
                        ? 'bg-[#345348] text-white border-[#345348]'
                        : 'bg-white border-[#E9EBE6] text-[#5A6560] hover:border-[#345348]/30'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span className="text-[11px] leading-tight">Student ID</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      setIdType('company');
                    }}
                    className={`p-2.5 rounded-xl text-left border text-xs font-semibold flex flex-col items-start gap-1 transition ${
                      idType === 'company'
                        ? 'bg-[#345348] text-white border-[#345348]'
                        : 'bg-white border-[#E9EBE6] text-[#5A6560] hover:border-[#345348]/30'
                    }`}
                  >
                    <Building className="w-4 h-4" />
                    <span className="text-[11px] leading-tight">Work ID</span>
                  </button>
                </div>
              </div>

              {/* Masked Aadhaar Visual Graphic & 4 PIN Digits (When Masked Aadhaar selected) */}
              {idType === 'masked_govt' && (
                <div className="p-4 bg-white rounded-2xl border border-[#E9EBE6] space-y-3">
                  {/* Visual Masked Aadhaar Helper Graphic */}
                  <div className="p-3 rounded-xl bg-[#F8F7F3] border border-[#E9EBE6] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#345348]/10 text-[#345348] flex items-center justify-center font-bold text-xs">
                        ID
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#345348] block">
                          Masked Format Sample
                        </span>
                        <span className="text-xs font-mono font-bold text-[#14221E]">
                          XXXX · XXXX · <span className="text-[#345348] underline">1234</span>
                        </span>
                      </div>
                    </div>
                    <span className="text-[9px] font-semibold text-[#5A6560] bg-white px-2 py-0.5 rounded border border-[#E9EBE6]">
                      First 8 digits hidden
                    </span>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#14221E] block mb-1.5">
                      Enter Last 4 Digits of Aadhaar *
                    </label>

                    {/* 4 Discrete PIN-style digit boxes */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#858C87] bg-[#F8F7F3] px-3 py-2 rounded-xl border border-[#E9EBE6]">
                        XXXX · XXXX ·
                      </span>
                      {[0, 1, 2, 3].map(idx => (
                        <input
                          key={idx}
                          ref={el => {
                            pinInputRefs.current[idx] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          pattern="[0-9]*"
                          value={pinDigits[idx]}
                          onChange={e => handlePinChange(idx, e.target.value)}
                          onKeyDown={e => handlePinKeyDown(idx, e)}
                          className="w-9 h-10 text-center font-mono font-bold text-sm rounded-xl border border-[#345348]/30 focus:border-[#345348] focus:ring-2 focus:ring-[#345348]/20 focus:outline-none bg-[#F8F7F3]"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Strict UIDAI & DPDP Privacy Banner */}
              <div className="p-3.5 rounded-2xl bg-[#DCE7DC]/40 border border-[#345348]/25 text-xs text-[#243B35] space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <Lock className="w-3.5 h-3.5 text-[#345348]" />
                  <span>UIDAI &amp; DPDP Privacy Shield</span>
                </div>
                <p className="text-[11px] text-[#345348] leading-relaxed">
                  Upload Masked Aadhaar (first 8 digits hidden). Used solely to match your live selfie and prevent fake profiles; raw ID image is purged immediately after verification.
                </p>
              </div>

              {/* ID Proof Uploader */}
              <div>
                <label className="text-xs font-bold text-[#14221E] block mb-1.5">
                  Upload Document (JPEG, PNG, WebP or PDF under 15MB)
                </label>

                <label className="border-2 border-dashed border-[#14221E]/15 hover:border-[#345348]/40 bg-white rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="hidden"
                    onChange={e => handleIdFileSelect(e.target.files?.[0])}
                  />

                  {idProofFile ? (
                    <div className="space-y-2">
                      {idProofPreviewUrl ? (
                        <img
                          src={idProofPreviewUrl}
                          alt="ID Preview"
                          className="h-28 w-auto rounded-xl object-contain mx-auto shadow-sm"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#345348]/10 text-[#345348] flex items-center justify-center mx-auto">
                          <FileText className="w-6 h-6" />
                        </div>
                      )}
                      <p className="text-xs font-bold text-[#14221E]">{idProofFile.name}</p>
                      <p className="text-[10px] text-[#5A6560]">Click to replace file</p>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="w-10 h-10 rounded-xl bg-[#F8F7F3] border border-[#E9EBE6] text-[#5A6560] flex items-center justify-center mx-auto">
                        <Upload className="w-5 h-5 text-[#345348]" />
                      </div>
                      <span className="text-xs font-bold text-[#14221E] block">
                        Tap to upload your {idType === 'college' ? 'Student ID' : idType === 'company' ? 'Work ID' : 'Govt ID'}
                      </span>
                      <span className="text-[10px] text-[#858C87] block">
                        Supports high-resolution camera snapshots or clear scans
                      </span>
                    </div>
                  )}
                </label>
              </div>

              {/* Submit Error */}
              {submitError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Navigation Actions for Step 2 */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setStep(1);
                  }}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-white border border-[#E9EBE6] text-[#5A6560] text-xs font-bold hover:bg-[#F8F7F3] transition flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Selfie</span>
                </button>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!idProofFile || isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-[#345348] text-white text-xs font-bold hover:bg-[#253D35] transition flex items-center gap-2 shadow-md disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-[#DCE7DC]" />
                      <span>Encrypting &amp; Uploading...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 text-[#DCE7DC]" />
                      <span>Submit Verification</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default IdentityVerificationModal;
