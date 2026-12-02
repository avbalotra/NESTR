import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  X,
  CreditCard,
  Smartphone,
  CheckCircle2,
  Lock,
  Loader2,
  Sparkles,
  Zap,
  ArrowRight,
  IndianRupee,
} from 'lucide-react';
import { playTap, playSuccess } from '../../utils/soundEngine';

export interface SandboxCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  amount: number;
  description: string;
  perks?: string[];
  onPaymentSuccess: () => Promise<void> | void;
}

export const SandboxCheckoutModal: React.FC<SandboxCheckoutModalProps> = ({
  isOpen,
  onClose,
  title,
  amount,
  description,
  perks = [],
  onPaymentSuccess,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<'upi' | 'card'>('upi');
  const [simulating, setSimulating] = useState(false);
  const [upiId, setUpiId] = useState('user@oksbi');

  if (!isOpen) return null;

  const handleSimulatePayment = async () => {
    playTap();
    setSimulating(true);

    try {
      // Simulate 600ms network roundtrip
      await new Promise(res => setTimeout(res, 600));
      await onPaymentSuccess();
      playSuccess();
      onClose();
    } catch (err) {
      console.error('Payment simulation error:', err);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-md bg-[#F8F7F3] rounded-[32px] overflow-hidden border border-[#252B28]/10 shadow-[0_24px_64px_rgba(20,34,30,0.22)]"
        >
          {/* Header */}
          <div className="p-6 bg-white border-b border-[#252B28]/[0.08] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#345348] text-white flex items-center justify-center shadow-minimal-xs">
                <Lock className="w-4 h-4 text-[#DCE7DC]" strokeWidth={2} />
              </div>
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#345348] block">
                  TrueNest Secure Checkout
                </span>
                <h3 className="font-serif font-bold text-lg text-[#14221E] leading-tight">
                  {title}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playTap();
                onClose();
              }}
              className="w-8 h-8 rounded-full bg-[#F4F5F1] hover:bg-[#EAEBE6] text-[#5A6560] flex items-center justify-center transition active:scale-95"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-5">
            {/* Amount Banner */}
            <div className="p-4 rounded-2xl bg-[#14221E] text-white flex items-center justify-between shadow-minimal-md">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#DCE7DC]/80 block tracking-wider">
                  Total Payable
                </span>
                <span className="text-2xl font-sans font-black tabular-nums tracking-tight text-white flex items-center">
                  ₹{amount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="text-right">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#345348] text-[#DCE7DC] border border-white/10 flex items-center gap-1 shadow-minimal-xs">
                  <Zap className="w-3 h-3 text-[#DCE7DC]" />
                  <span>Instant Activation</span>
                </span>
                <span className="text-[10px] text-white/60 block mt-1">One-time payment</span>
              </div>
            </div>

            {/* Description & Perks */}
            <div>
              <p className="text-xs text-[#5A6560] leading-relaxed mb-3">
                {description}
              </p>

              {perks.length > 0 && (
                <div className="space-y-1.5 p-3.5 rounded-2xl bg-white border border-[#252B28]/[0.08]">
                  {perks.map((p, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-[#14221E]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#345348] shrink-0 mt-0.5" strokeWidth={2} />
                      <span className="leading-snug">{p}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#5A6560] block mb-2">
                Select Payment Channel
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setSelectedMethod('upi');
                  }}
                  className={`p-3 rounded-2xl border text-left transition flex items-center gap-2.5 ${
                    selectedMethod === 'upi'
                      ? 'bg-white border-[#345348] shadow-minimal-xs ring-1 ring-[#345348]'
                      : 'bg-white/60 border-[#252B28]/10 hover:bg-white'
                  }`}
                >
                  <div className="w-7 h-7 rounded-lg bg-[#DCE7DC] text-[#345348] flex items-center justify-center shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#14221E] block">Instant UPI</span>
                    <span className="text-[10px] text-[#5A6560]">GPay / PhonePe</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setSelectedMethod('card');
                  }}
                  className={`p-3 rounded-2xl border text-left transition flex items-center gap-2.5 ${
                    selectedMethod === 'card'
                      ? 'bg-white border-[#345348] shadow-minimal-xs ring-1 ring-[#345348]'
                      : 'bg-white/60 border-[#252B28]/10 hover:bg-white'
                  }`}
                >
                  <div className="w-7 h-7 rounded-lg bg-[#DCE7DC] text-[#345348] flex items-center justify-center shrink-0">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#14221E] block">Card / NetBanking</span>
                    <span className="text-[10px] text-[#5A6560]">Visa / MC / RuPay</span>
                  </div>
                </button>
              </div>

              {selectedMethod === 'upi' ? (
                <div className="mt-3">
                  <div className="relative">
                    <input
                      type="text"
                      value={upiId}
                      onChange={e => setUpiId(e.target.value)}
                      placeholder="Virtual Payment Address (VPA)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#252B28]/10 text-xs text-[#14221E] focus:outline-none focus:border-[#345348]"
                    />
                    <span className="absolute right-3 top-2.5 text-[10px] font-bold text-[#345348] uppercase">
                      Verified UPI
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-3 p-3 rounded-xl bg-white border border-[#252B28]/10 text-xs text-[#5A6560] flex items-center justify-between">
                  <span className="font-mono">•••• •••• •••• 4242</span>
                  <span className="text-[10px] font-bold text-[#345348]">Sandbox Test Card</span>
                </div>
              )}
            </div>

            {/* Sandbox Notice */}
            <div className="p-3 rounded-xl bg-[#DCE7DC]/70 border border-[#345348]/20 flex items-center gap-2 text-[11px] text-[#345348]">
              <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.8} />
              <span>
                <strong>Sandbox Active:</strong> Simulated checkout unlocks live Supabase records instantly with zero external fees.
              </span>
            </div>

            {/* Action Button */}
            <button
              type="button"
              disabled={simulating}
              onClick={handleSimulatePayment}
              className="w-full py-3.5 rounded-2xl bg-[#345348] hover:bg-[#243B35] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-minimal-md transition active:scale-[0.98]"
            >
              {simulating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#DCE7DC]" />
                  <span>Processing ₹{amount.toLocaleString('en-IN')} Simulation...</span>
                </>
              ) : (
                <>
                  <span>Simulate ₹{amount.toLocaleString('en-IN')} Payment & Unlock</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#DCE7DC]" strokeWidth={2} />
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SandboxCheckoutModal;
