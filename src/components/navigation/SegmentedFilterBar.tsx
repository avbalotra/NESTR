import React, { useState, useRef, useEffect } from 'react';
import { Search, MapPin, Wallet, Calendar, Sparkles, ChevronDown } from 'lucide-react';

interface SegmentedFilterBarProps {
  selectedLocality: string;
  onLocalityChange: (locality: string) => void;
  maxBudget: number;
  onBudgetChange: (budget: number) => void;
  moveInTimeline?: string;
  onMoveInChange?: (val: string) => void;
  lifestyleFilter?: string;
  onLifestyleChange?: (val: string) => void;
  onSearch?: () => void;
  mode?: 'flatmates' | 'homes';
  className?: string;
}

const PUNE_LOCALITIES = [
  'All Localities',
  'Baner',
  'Koregaon Park',
  'Viman Nagar',
  'Kharadi',
  'Kothrud',
  'Wakad',
  'Hinjewadi',
  'Aundh',
  'Magarpatta',
];

const BUDGET_PRESETS = [
  { label: 'Under ₹15k', val: 15000 },
  { label: 'Under ₹22k', val: 22000 },
  { label: 'Under ₹30k', val: 30000 },
  { label: 'Under ₹45k', val: 45000 },
];

const TIMELINE_PRESETS = [
  'Anytime',
  'Immediate (This week)',
  'Within 2 weeks',
  'Next month',
];

const LIFESTYLE_PRESETS = [
  'All Routines',
  'Early Bird',
  'Night Owl',
  'Vegetarian Only',
  'Pet Friendly',
];

export const SegmentedFilterBar: React.FC<SegmentedFilterBarProps> = ({
  selectedLocality,
  onLocalityChange,
  maxBudget,
  onBudgetChange,
  moveInTimeline = 'Anytime',
  onMoveInChange,
  lifestyleFilter = 'All Routines',
  onLifestyleChange,
  onSearch,
  mode = 'flatmates',
  className = '',
}) => {
  const [activeDropdown, setActiveDropdown] = useState<'area' | 'budget' | 'timeline' | 'lifestyle' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close popup dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className={`relative max-w-4xl mx-auto w-full ${className}`}>
      {/* ========================================================= */}
      {/* AIRBNB-STYLE SEGMENTED PILL CONTAINER                     */}
      {/* ========================================================= */}
      <div className="bg-white rounded-full border border-[#E9EBE6] shadow-minimal-md p-1.5 sm:p-2 flex items-center justify-between transition-all hover:border-[#345348]/30">
        {/* Segment 1: Area in Pune */}
        <button
          type="button"
          onClick={() => setActiveDropdown(activeDropdown === 'area' ? null : 'area')}
          className={`flex-1 text-left px-4 py-2 rounded-full transition text-xs flex flex-col ${
            activeDropdown === 'area' ? 'bg-[#F4F5F1]' : 'hover:bg-[#F8F7F3]'
          }`}
        >
          <span className="text-[10px] uppercase font-bold text-[#858C87] tracking-wider flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[#345348]" /> Area in Pune
          </span>
          <span className="font-semibold text-[#252B28] truncate mt-0.5">
            {selectedLocality === 'All Localities' ? 'Koregaon Park, Baner...' : selectedLocality}
          </span>
        </button>

        <div className="h-7 w-[1px] bg-[#E9EBE6] shrink-0" />

        {/* Segment 2: Monthly Budget */}
        <button
          type="button"
          onClick={() => setActiveDropdown(activeDropdown === 'budget' ? null : 'budget')}
          className={`flex-1 text-left px-4 py-2 rounded-full transition text-xs flex flex-col ${
            activeDropdown === 'budget' ? 'bg-[#F4F5F1]' : 'hover:bg-[#F8F7F3]'
          }`}
        >
          <span className="text-[10px] uppercase font-bold text-[#858C87] tracking-wider flex items-center gap-1">
            <Wallet className="w-3 h-3 text-[#345348]" /> Monthly Budget
          </span>
          <span className="font-semibold text-[#252B28] truncate mt-0.5">
            Up to ₹{maxBudget.toLocaleString('en-IN')}/mo
          </span>
        </button>

        <div className="h-7 w-[1px] bg-[#E9EBE6] shrink-0 hidden md:block" />

        {/* Segment 3: Move-in Timeline */}
        <button
          type="button"
          onClick={() => setActiveDropdown(activeDropdown === 'timeline' ? null : 'timeline')}
          className={`hidden md:flex flex-1 text-left px-4 py-2 rounded-full transition text-xs flex-col ${
            activeDropdown === 'timeline' ? 'bg-[#F4F5F1]' : 'hover:bg-[#F8F7F3]'
          }`}
        >
          <span className="text-[10px] uppercase font-bold text-[#858C87] tracking-wider flex items-center gap-1">
            <Calendar className="w-3 h-3 text-[#345348]" /> Move-in
          </span>
          <span className="font-semibold text-[#252B28] truncate mt-0.5">
            {moveInTimeline}
          </span>
        </button>

        <div className="h-7 w-[1px] bg-[#E9EBE6] shrink-0 hidden lg:block" />

        {/* Segment 4: Lifestyle Habits */}
        <button
          type="button"
          onClick={() => setActiveDropdown(activeDropdown === 'lifestyle' ? null : 'lifestyle')}
          className={`hidden lg:flex flex-1 text-left px-4 py-2 rounded-full transition text-xs flex-col ${
            activeDropdown === 'lifestyle' ? 'bg-[#F4F5F1]' : 'hover:bg-[#F8F7F3]'
          }`}
        >
          <span className="text-[10px] uppercase font-bold text-[#858C87] tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#345348]" /> Lifestyle
          </span>
          <span className="font-semibold text-[#252B28] truncate mt-0.5">
            {lifestyleFilter}
          </span>
        </button>

        {/* Circular Search Trigger */}
        <button
          type="button"
          onClick={() => {
            setActiveDropdown(null);
            onSearch?.();
          }}
          className="ml-2 w-11 h-11 rounded-full bg-[#345348] hover:bg-[#243B35] text-white flex items-center justify-center shrink-0 shadow-minimal-sm transition-transform active:scale-95"
          aria-label="Search"
        >
          <Search className="w-4 h-4 text-white" />
        </button>
      </div>

      {/* ========================================================= */}
      {/* INTERACTIVE POPUP PANELS FOR ACTIVE SEGMENT               */}
      {/* ========================================================= */}

      {/* Area Dropdown */}
      {activeDropdown === 'area' && (
        <div className="absolute left-0 right-0 sm:right-auto mt-3 w-full sm:w-80 max-w-[calc(100vw-32px)] bg-white rounded-3xl p-4 border border-[#E9EBE6] shadow-minimal-lg z-50 animate-in fade-in">
          <p className="text-[11px] font-bold uppercase text-[#858C87] tracking-wider mb-2.5 px-1">
            Select Neighborhood in Pune
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {PUNE_LOCALITIES.map(loc => (
              <button
                key={loc}
                type="button"
                onClick={() => {
                  onLocalityChange(loc);
                  setActiveDropdown(null);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-semibold text-left transition min-h-[44px] flex items-center active:scale-[0.98] ${
                  selectedLocality === loc
                    ? 'bg-[#345348] text-white'
                    : 'text-[#252B28] hover:bg-[#F4F5F1]'
                }`}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Budget Dropdown */}
      {activeDropdown === 'budget' && (
        <div className="absolute left-0 sm:left-1/4 sm:-translate-x-1/4 mt-3 w-full sm:w-80 max-w-[calc(100vw-32px)] bg-white rounded-3xl p-5 border border-[#E9EBE6] shadow-minimal-lg z-50 animate-in fade-in">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[11px] font-bold uppercase text-[#858C87] tracking-wider">
              Maximum Rent Budget
            </span>
            <span className="text-sm font-black text-[#345348] font-sans">
              ₹{maxBudget.toLocaleString('en-IN')}/mo
            </span>
          </div>

          <input
            type="range"
            min="10000"
            max="50000"
            step="1000"
            value={maxBudget}
            onChange={e => onBudgetChange(Number(e.target.value))}
            className="w-full accent-[#345348] cursor-pointer mb-4"
          />

          <div className="grid grid-cols-2 gap-1.5">
            {BUDGET_PRESETS.map(preset => (
              <button
                key={preset.val}
                type="button"
                onClick={() => {
                  onBudgetChange(preset.val);
                  setActiveDropdown(null);
                }}
                className={`py-2 px-2.5 rounded-xl text-xs font-semibold transition border min-h-[44px] flex items-center justify-center active:scale-[0.98] ${
                  maxBudget === preset.val
                    ? 'bg-[#345348] text-white border-[#345348]'
                    : 'bg-[#F8F7F3] text-[#252B28] border-[#E9EBE6] hover:bg-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Timeline Dropdown */}
      {activeDropdown === 'timeline' && (
        <div className="absolute left-1/2 -translate-x-1/2 mt-3 w-64 bg-white rounded-3xl p-4 border border-[#E9EBE6] shadow-minimal-lg z-50 animate-in fade-in">
          <p className="text-[11px] font-bold uppercase text-[#858C87] tracking-wider mb-2.5 px-1">
            Target Move-in Schedule
          </p>
          <div className="flex flex-col gap-1">
            {TIMELINE_PRESETS.map(preset => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  onMoveInChange?.(preset);
                  setActiveDropdown(null);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-semibold text-left transition ${
                  moveInTimeline === preset
                    ? 'bg-[#345348] text-white'
                    : 'text-[#252B28] hover:bg-[#F4F5F1]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Lifestyle Dropdown */}
      {activeDropdown === 'lifestyle' && (
        <div className="absolute right-0 mt-3 w-64 bg-white rounded-3xl p-4 border border-[#E9EBE6] shadow-minimal-lg z-50 animate-in fade-in">
          <p className="text-[11px] font-bold uppercase text-[#858C87] tracking-wider mb-2.5 px-1">
            Key Lifestyle Pillar
          </p>
          <div className="flex flex-col gap-1">
            {LIFESTYLE_PRESETS.map(preset => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  onLifestyleChange?.(preset);
                  setActiveDropdown(null);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-semibold text-left transition ${
                  lifestyleFilter === preset
                    ? 'bg-[#345348] text-white'
                    : 'text-[#252B28] hover:bg-[#F4F5F1]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SegmentedFilterBar;

