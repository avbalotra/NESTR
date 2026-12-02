import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  X,
  ShieldCheck,
  CheckCircle2,
  Printer,
  Scale,
  Building,
  User,
  MapPin,
  Calendar,
  IndianRupee,
  Lock,
  ArrowRight,
  Loader2,
  Download,
} from 'lucide-react';
import { playTap, playSuccess } from '../../utils/soundEngine';
import { monetizationService } from '../../services/monetizationService';
import type { LeaseDocumentRow } from '../../types/database.types';
import { SandboxCheckoutModal } from './SandboxCheckoutModal';

export interface LeaveLicenseGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  creatorId: string;
  creatorName: string;
  partnerName?: string;
  squadId?: string | null;
  agreementId?: string | null;
  initialRent?: number;
  initialDeposit?: number;
  initialLockInMonths?: number;
  initialLocality?: string;
  onDocumentCreated?: (doc: LeaseDocumentRow) => void;
}

export const LeaveLicenseGeneratorModal: React.FC<LeaveLicenseGeneratorModalProps> = ({
  isOpen,
  onClose,
  creatorId,
  creatorName,
  partnerName = 'Co-Applicant',
  squadId = null,
  agreementId = null,
  initialRent = 40000,
  initialDeposit = 80000,
  initialLockInMonths = 6,
  initialLocality = 'Baner',
  onDocumentCreated,
}) => {
  const [step, setStep] = useState<'configure' | 'document'>('configure');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [generatedDoc, setGeneratedDoc] = useState<LeaseDocumentRow | null>(null);

  // Form Fields
  const [propertyAddress, setPropertyAddress] = useState(
    `Flat 402, Highline Residency, ${initialLocality}, Pune - 411045`
  );
  const [landlordName, setLandlordName] = useState('Suresh K. Patil');
  const [monthlyRent, setMonthlyRent] = useState(initialRent);
  const [securityDeposit, setSecurityDeposit] = useState(initialDeposit);
  const [lockInMonths, setLockInMonths] = useState(initialLockInMonths);
  const [noticePeriodDays, setNoticePeriodDays] = useState(30);

  if (!isOpen) return null;

  const handleCheckoutSuccess = async () => {
    try {
      const res = await monetizationService.createLeaseDocumentSandbox({
        agreementId,
        squadId,
        creatorId,
        propertyAddress,
        landlordName,
        monthlyRent,
        securityDeposit,
        lockInMonths,
        noticePeriodDays,
      });

      if (res.success && res.document) {
        setGeneratedDoc(res.document);
        setStep('document');
        if (onDocumentCreated) onDocumentCreated(res.document);
      }
    } catch (err) {
      console.error('Error generating lease document:', err);
    }
  };

  const handlePrint = () => {
    playTap();
    window.print();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-3xl bg-[#F8F7F3] rounded-[32px] overflow-hidden border border-[#252B28]/10 shadow-[0_24px_64px_rgba(20,34,30,0.22)] my-8"
        >
          {/* Top Modal Header */}
          <div className="p-6 bg-white border-b border-[#252B28]/[0.08] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#345348] text-white flex items-center justify-center shadow-minimal-xs">
                <Scale className="w-5 h-5 text-[#DCE7DC]" strokeWidth={1.8} />
              </div>
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#345348] block">
                  TrueNest Legal Architecture
                </span>
                <h3 className="font-serif font-bold text-lg text-[#14221E] leading-tight">
                  Maharashtra Leave & License Agreement (Section 55 Compliance)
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

          {/* Modal Content */}
          <div className="p-6 sm:p-8">
            {step === 'configure' ? (
              <div className="space-y-6">
                {/* Intro Callout */}
                <div className="p-4 rounded-2xl bg-[#DCE7DC]/60 border border-[#345348]/20 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#345348] shrink-0 mt-0.5" strokeWidth={1.8} />
                  <div className="text-xs text-[#243B35] leading-relaxed">
                    <strong>Standard Maharashtra Rent Control Act, 1999 (Section 55):</strong> Generate an official, legally structured agreement draft tailored for joint flatmates in Pune with pre-configured lock-in rules, security deposit protection clauses, and police verification summaries.
                  </div>
                </div>

                {/* Form Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-[#14221E] block mb-1.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#345348]" />
                      <span>Property Address in Pune (Licensed Premises)</span>
                    </label>
                    <input
                      type="text"
                      value={propertyAddress}
                      onChange={e => setPropertyAddress(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#252B28]/10 text-xs text-[#14221E] focus:outline-none focus:border-[#345348] shadow-minimal-xs"
                      placeholder="e.g. Flat 301, Marvel Bounty, Viman Nagar, Pune"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#14221E] block mb-1.5 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#345348]" />
                      <span>Licensor / Landlord Name</span>
                    </label>
                    <input
                      type="text"
                      value={landlordName}
                      onChange={e => setLandlordName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#252B28]/10 text-xs text-[#14221E] focus:outline-none focus:border-[#345348] shadow-minimal-xs"
                      placeholder="e.g. Suresh K. Patil"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#14221E] block mb-1.5 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#345348]" />
                      <span>Lock-in Period (Months)</span>
                    </label>
                    <input
                      type="number"
                      value={lockInMonths}
                      onChange={e => setLockInMonths(Number(e.target.value) || 6)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#252B28]/10 text-xs text-[#14221E] focus:outline-none focus:border-[#345348] shadow-minimal-xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#14221E] block mb-1.5 flex items-center gap-1.5">
                      <IndianRupee className="w-3.5 h-3.5 text-[#345348]" />
                      <span>Total Combined Monthly Rent (₹/mo)</span>
                    </label>
                    <input
                      type="number"
                      value={monthlyRent}
                      onChange={e => setMonthlyRent(Number(e.target.value) || 0)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#252B28]/10 text-xs text-[#14221E] focus:outline-none focus:border-[#345348] shadow-minimal-xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#14221E] block mb-1.5 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#345348]" />
                      <span>Total Security Deposit (₹)</span>
                    </label>
                    <input
                      type="number"
                      value={securityDeposit}
                      onChange={e => setSecurityDeposit(Number(e.target.value) || 0)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#252B28]/10 text-xs text-[#14221E] focus:outline-none focus:border-[#345348] shadow-minimal-xs"
                    />
                  </div>
                </div>

                {/* Pre-Populated Co-Licensees Banner */}
                <div className="p-4 rounded-2xl bg-white border border-[#252B28]/10 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A6560] block">
                    Verified Co-Licensees (Tenants)
                  </span>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#14221E]">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-[#345348]" />
                      <span>Licensee 1: {creatorName}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-[#345348]" />
                      <span>Licensee 2: {partnerName}</span>
                    </div>
                  </div>
                </div>

                {/* Price and Checkout Action */}
                <div className="p-5 rounded-2xl bg-[#14221E] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-minimal-md">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#DCE7DC] block tracking-wider">
                      Fixed Preparation Fee
                    </span>
                    <span className="text-xl font-bold font-sans text-white tabular-nums">
                      ₹1,199 (Split between Flatmates)
                    </span>
                    <span className="text-[10px] text-white/60 block mt-0.5">
                      Includes Police Intimation Summary & Print-Ready Formatting
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      setIsCheckoutOpen(true);
                    }}
                    className="px-5 py-3 rounded-2xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-minimal-md transition active:scale-[0.97] shrink-0"
                  >
                    <span>Proceed to Sandbox Checkout (₹1,199)</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#DCE7DC]" strokeWidth={2} />
                  </button>
                </div>
              </div>
            ) : (
              /* Step 2: Document View with Print & Download Action */
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#DCE7DC] text-[#14221E] border border-[#345348]/20">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-[#345348]" />
                    <span className="text-xs font-bold">
                      Document Prepared & Certified on TrueNest Legal Shield
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="px-4 py-2 rounded-xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-bold flex items-center gap-2 shadow-minimal-xs transition active:scale-95"
                    >
                      <Printer className="w-4 h-4 text-[#DCE7DC]" />
                      <span>Print / Save PDF Agreement</span>
                    </button>
                  </div>
                </div>

                {/* Printable Document Sheet */}
                <div className="p-8 sm:p-10 rounded-2xl bg-white border border-[#252B28]/15 shadow-minimal-lg space-y-6 text-[#14221E] print:p-0 print:border-none print:shadow-none print:m-0 font-serif">
                  {/* Document Title Header */}
                  <div className="text-center pb-6 border-b border-[#252B28]/20 space-y-1">
                    <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-[#5A6560] block">
                      Government of Maharashtra · Maharashtra Rent Control Act, 1999
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                      LEAVE AND LICENSE AGREEMENT
                    </h2>
                    <p className="text-xs text-[#5A6560] italic">
                      Under Section 55 of the Maharashtra Rent Control Act, 1999
                    </p>
                    <div className="pt-2 text-[11px] font-mono font-semibold text-[#345348]">
                      TrueNest Certified Verification Reference: {generatedDoc?.id || 'LL-PUNE-2026-X'}
                    </div>
                  </div>

                  {/* Recitals */}
                  <div className="space-y-4 text-xs sm:text-sm leading-relaxed text-[#252B28]">
                    <p>
                      This Leave and License Agreement is executed on this <strong>{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>, at Pune, Maharashtra, by and between:
                    </p>

                    <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#252B28]/10 space-y-1">
                      <strong>LICENSOR (Landlord):</strong>
                      <p>{landlordName}, residing at Pune, Maharashtra (hereinafter called the &ldquo;Licensor&rdquo;, which expression shall include his/her legal heirs and assigns).</p>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#252B28]/10 space-y-1">
                      <strong>CO-LICENSEES (Tenants / Flatmates):</strong>
                      <p>1. <strong>{creatorName}</strong> (Licensee 1)</p>
                      <p>2. <strong>{partnerName}</strong> (Licensee 2)</p>
                      <p>(hereinafter collectively referred to as the &ldquo;Licensees&rdquo;).</p>
                    </div>

                    <p>
                      WHEREAS the Licensor is the lawful owner of the residential property situated at:
                      <br />
                      <strong className="block mt-1 text-[#14221E]">{propertyAddress}</strong>
                      (hereinafter referred to as the &ldquo;Licensed Premises&rdquo;).
                    </p>

                    <h4 className="font-bold text-sm uppercase pt-2 border-t border-[#252B28]/10">
                      NOW THIS AGREEMENT WITNESSETH AS FOLLOWS:
                    </h4>

                    <ol className="list-decimal pl-5 space-y-2.5 text-xs sm:text-sm">
                      <li>
                        <strong>PERIOD OF LICENSE:</strong> The license is granted for a term of 11 (eleven) months commencing from <strong>{new Date().toLocaleDateString('en-IN')}</strong>.
                      </li>
                      <li>
                        <strong>LOCK-IN PERIOD:</strong> Both parties mutually agree to an initial lock-in period of <strong>{lockInMonths} months</strong>. Neither party shall terminate this agreement during this lock-in period.
                      </li>
                      <li>
                        <strong>LICENSE FEE (RENT):</strong> The Licensees shall pay a monthly combined license fee of <strong>₹{monthlyRent.toLocaleString('en-IN')}</strong> on or before the 5th day of every English calendar month.
                      </li>
                      <li>
                        <strong>SECURITY DEPOSIT:</strong> The Licensees have paid an interest-free refundable security deposit of <strong>₹{securityDeposit.toLocaleString('en-IN')}</strong>. The Licensor shall refund this amount on the day of vacating the premises, subject to physical inspection.
                      </li>
                      <li>
                        <strong>NOTICE PERIOD:</strong> After the expiry of the lock-in period, either party may terminate this agreement by providing <strong>{noticePeriodDays} days&rsquo; prior written notice</strong>.
                      </li>
                      <li>
                        <strong>POLICE INTIMATION & SAFETY COMPLIANCE:</strong> The Licensor and Licensees confirm that mandatory Tenant Police Intimation will be filed through the Pune City Police Citizen Portal within 7 days of occupancy.
                      </li>
                    </ol>
                  </div>

                  {/* Signatures */}
                  <div className="pt-8 border-t border-[#252B28]/20 grid grid-cols-3 gap-6 text-center text-xs">
                    <div className="space-y-12">
                      <div className="border-b border-black/40 h-10 flex items-end justify-center pb-1 font-mono text-[11px]">
                        {landlordName}
                      </div>
                      <span className="font-bold block uppercase text-[10px]">Licensor Signature</span>
                    </div>

                    <div className="space-y-12">
                      <div className="border-b border-black/40 h-10 flex items-end justify-center pb-1 font-mono text-[11px]">
                        {creatorName}
                      </div>
                      <span className="font-bold block uppercase text-[10px]">Licensee 1 Signature</span>
                    </div>

                    <div className="space-y-12">
                      <div className="border-b border-black/40 h-10 flex items-end justify-center pb-1 font-mono text-[11px]">
                        {partnerName}
                      </div>
                      <span className="font-bold block uppercase text-[10px]">Licensee 2 Signature</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      setStep('configure');
                    }}
                    className="text-xs font-semibold text-[#5A6560] hover:text-[#14221E] hover:underline"
                  >
                    ← Edit Agreement Details
                  </button>

                  <button
                    type="button"
                    onClick={handlePrint}
                    className="px-6 py-3 rounded-2xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-bold flex items-center gap-2 shadow-minimal-md transition active:scale-95"
                  >
                    <Download className="w-4 h-4 text-[#DCE7DC]" />
                    <span>Download Official PDF Document</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Sandbox Checkout Modal for ₹1,199 */}
      <SandboxCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        title="Maharashtra Leave & License Agreement"
        amount={1199}
        description="Official legally structured digital agreement under Section 55 of Maharashtra Rent Control Act, 1999 with Police Verification summary."
        perks={[
          'Digital agreement legally compliant under Section 55',
          'Itemized co-licensee rent, deposit, and lock-in split schedule',
          'Pune Police Intimation compliance ready format',
          'Print-ready official PDF document export',
        ]}
        onPaymentSuccess={handleCheckoutSuccess}
      />
    </AnimatePresence>
  );
};

export default LeaveLicenseGeneratorModal;
