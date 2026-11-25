import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Moon,
  Sparkles,
  Users,
  Coffee,
  HeartHandshake,
  Dog,
  Ban,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { calculateCompatibility } from '../utils/compatibility';

interface ComparisonDimension {
  id: string;
  name: string;
  icon: React.ElementType;
  userA: string;
  userB: string;
  status: 'shared' | 'compatible';
  matchPercent: number;
  insight: string;
}

export const CompatibilityDashboard: React.FC = () => {
  const [activeDimension, setActiveDimension] = useState<string>('sleep');

  const demoProfileA = {
    name: 'Resident A (Early Bird)',
    profession: 'Product Designer',
    city: 'Pune',
    locality: 'Baner',
    budget: 22000,
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    lifestyle: {
      sleepSchedule: 'Early bird',
      cleanliness: 'Neat',
      cooking: 'Regular',
      smoking: false,
      drinking: false,
      pets: false,
      guests: true,
      parties: false,
    },
  };

  const demoProfileB = {
    name: 'Resident B (Focus Routine)',
    profession: 'Software Engineer',
    city: 'Pune',
    locality: 'Baner',
    budget: 24000,
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    lifestyle: {
      sleepSchedule: 'Early bird',
      cleanliness: 'Neat',
      cooking: 'Occasional',
      smoking: false,
      drinking: false,
      pets: false,
      guests: true,
      parties: false,
    },
  };

  const compat = calculateCompatibility(demoProfileA, demoProfileB);

  const dimensions: ComparisonDimension[] = [
    {
      id: 'sleep',
      name: 'Sleep schedule',
      icon: Moon,
      userA: 'Early bird · 6:30 AM – 11:00 PM',
      userB: 'Early bird · 7:00 AM – 11:30 PM',
      status: 'shared',
      matchPercent: 98,
      insight: 'Synchronized sleep rhythms mean zero late-night disruptions or morning noise.',
    },
    {
      id: 'cleanliness',
      name: 'Cleaning habits',
      icon: Sparkles,
      userA: 'Neat · Daily counter tidy & rotation',
      userB: 'Neat · Organized & weekly deep clean',
      status: 'shared',
      matchPercent: 95,
      insight: 'Both prioritize clean shared spaces and equal responsibility for upkeep.',
    },
    {
      id: 'social',
      name: 'Social lifestyle',
      icon: Users,
      userA: 'Calm weeknights · Friends over weekends',
      userB: 'Focus hours on weekdays · Weekend dinners',
      status: 'shared',
      matchPercent: 92,
      insight: 'Work-from-home calm is preserved, with relaxed social energy on weekends.',
    },
    {
      id: 'cooking',
      name: 'Cooking habits',
      icon: Coffee,
      userA: 'Home meals · Loves morning tea & cooking',
      userB: 'Flexible cooking · Weekend brunch enthusiast',
      status: 'compatible',
      matchPercent: 90,
      insight: 'Complementary kitchen habits and flexible meal preparation schedules.',
    },
    {
      id: 'guests',
      name: 'Guest policy',
      icon: HeartHandshake,
      userA: 'Occasional friends · Prior heads-up',
      userB: 'Close friends welcome · Mutual notice',
      status: 'shared',
      matchPercent: 96,
      insight: 'Shared agreement to respect personal privacy with transparent communication.',
    },
    {
      id: 'pets',
      name: 'Pets',
      icon: Dog,
      userA: 'No pets currently · Pet-friendly',
      userB: 'No pets currently · Pet-friendly',
      status: 'shared',
      matchPercent: 100,
      insight: 'Full alignment on current pet-free setup and openness to visiting pets.',
    },
    {
      id: 'smoking',
      name: 'Smoking preferences',
      icon: Ban,
      userA: 'Strict non-smoker',
      userB: 'Strict non-smoker',
      status: 'shared',
      matchPercent: 100,
      insight: 'Clean air home guaranteed. Zero indoor smoking tolerance.',
    },
  ];

  return (
    <section className="py-20 lg:py-28 bg-[#F4F5F1] text-[#252B28] border-y border-[#E9EBE6] relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-[#DCE7DC] text-[#345348] text-xs font-semibold">
            <Zap className="w-3.5 h-3.5 text-[#345348]" strokeWidth={1.65} />
            <span>Interactive Algorithm Demonstration</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-[#1C221F] tracking-[-0.03em] leading-[1.04] text-balance">
            Your habits matter as much as your budget.
          </h2>
          <p className="text-sm sm:text-base text-[#5A6560] mt-3 leading-relaxed">
            Rent split is just math. True compatibility is waking up, sharing the kitchen, and enjoying mutual peace of mind every single day.
          </p>
        </motion.div>

        {/* Signature Comparison Container */}
        <div className="max-w-[1160px] mx-auto bg-white rounded-[28px] border border-[#1C221F]/[0.07] p-6 sm:p-8 lg:p-10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9),0_1px_2px_rgba(20,34,30,0.03),0_12px_32px_-12px_rgba(20,34,30,0.06)]">
          {/* Top Profile Pair & Match Meter */}
          <div className="bg-[#F8F7F3] rounded-[18px] p-6 sm:p-7 border border-[#1C221F]/[0.06] flex flex-col md:flex-row items-center justify-between gap-6 mb-8 text-[#1C221F]">
            {/* Flatmate A */}
            <div className="flex items-center gap-3.5 w-full md:w-auto">
              <img
                src={demoProfileA.imageUrl}
                alt={demoProfileA.name}
                className="w-14 h-14 rounded-xl object-cover border-2 border-white shadow-minimal-xs shrink-0"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-bold text-[#1C221F] font-serif">
                    {demoProfileA.name}
                  </h3>
                  <ShieldCheck className="w-4 h-4 text-[#345348]" strokeWidth={1.65} />
                </div>
                <p className="text-xs text-[#5A6560]">{demoProfileA.profession} · {demoProfileA.city}</p>
                <span className="text-[11px] font-semibold text-[#345348] tabular-nums">Budget ₹{demoProfileA.budget.toLocaleString('en-IN')}/mo</span>
              </div>
            </div>

            {/* Central Compatibility Meter */}
            <div className="flex flex-col items-center justify-center px-6 py-2.5 bg-white rounded-xl border border-[#1C221F]/[0.06] shrink-0 text-center w-full md:w-auto shadow-minimal-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A6560]">
                Deterministic Formula Score
              </span>
              <div className="flex items-baseline gap-1.5 my-0.5">
                <span className="text-2xl font-bold text-[#1C221F] font-serif tabular-nums">{compat.overall}%</span>
                <span className="text-xs font-semibold text-[#345348]">Exceptional Match</span>
              </div>
              <span className="text-[11px] text-[#5A6560]">
                7 of 7 core lifestyle pillars aligned
              </span>
            </div>

            {/* Flatmate B */}
            <div className="flex items-center justify-start md:justify-end gap-3.5 w-full md:w-auto md:text-right">
              <div className="order-2 md:order-1">
                <div className="flex items-center justify-start md:justify-end gap-1.5">
                  <h3 className="text-base font-bold text-[#252B28] font-display">
                    {demoProfileB.name}
                  </h3>
                  <ShieldCheck className="w-4 h-4 text-[#345348]" />
                </div>
                <p className="text-xs text-[#858C87]">{demoProfileB.profession} · {demoProfileB.city}</p>
                <span className="text-[11px] font-semibold text-[#345348]">Budget ₹{demoProfileB.budget.toLocaleString('en-IN')}/mo</span>
              </div>
              <img
                src={demoProfileB.imageUrl}
                alt={demoProfileB.name}
                className="w-14 h-14 rounded-xl object-cover border-2 border-white shadow-minimal-xs shrink-0 order-1 md:order-2"
              />
            </div>
          </div>

          {/* 7-Dimension Side-by-Side Comparison */}
          <div className="space-y-2.5">
            {dimensions.map(dim => {
              const isSelected = activeDimension === dim.id;
              const DimIcon = dim.icon;
              return (
                <div
                  key={dim.id}
                  onClick={() => setActiveDimension(dim.id)}
                  className={`cursor-pointer rounded-xl border p-4 transition-all duration-150 ${
                    isSelected
                      ? 'border-[#345348] bg-[#DCE7DC]/20 shadow-minimal-xs'
                      : 'border-[#E9EBE6] bg-white hover:bg-[#F8F7F3]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#F8F7F3] border border-[#E9EBE6] flex items-center justify-center text-[#345348] shrink-0">
                        <DimIcon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-[#252B28] font-display">{dim.name}</span>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <span className="text-[#858C87] text-[11px] hidden md:inline">{dim.userA}</span>
                      <span className="font-bold text-[#345348] bg-[#DCE7DC] px-2 py-0.5 rounded-md text-[11px]">
                        {dim.matchPercent}% match
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="mt-3 pt-3 border-t border-[#E9EBE6]/60 text-xs text-[#858C87] leading-relaxed">
                      {dim.insight}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CompatibilityDashboard;
