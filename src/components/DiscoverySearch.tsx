import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Home } from 'lucide-react';
import SegmentedFilterBar from './navigation/SegmentedFilterBar';

export const DiscoverySearch: React.FC = () => {
  const navigate = useNavigate();
  const [selectedLocality, setSelectedLocality] = useState('All Localities');
  const [maxBudget, setMaxBudget] = useState(25000);
  const [moveInTimeline, setMoveInTimeline] = useState('Immediate (This week)');
  const [lifestyle, setLifestyle] = useState('All Routines');
  const [searchIntent, setSearchIntent] = useState<'flatmate' | 'home'>('flatmate');

  const handleSearch = () => {
    const locQuery = selectedLocality === 'All Localities' ? '' : selectedLocality;
    if (searchIntent === 'home') {
      navigate(`/explore?locality=${encodeURIComponent(locQuery)}&maxRent=${maxBudget}`);
    } else {
      navigate(`/discover?locality=${encodeURIComponent(locQuery)}&maxRent=${maxBudget}`);
    }
  };

  return (
    <section className="relative z-30 px-4 sm:px-8 lg:px-12 -mt-7 sm:-mt-8">
      <div className="max-w-[1080px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center gap-3"
        >
          {/* Subtle Intent Segment Selector */}
          <div className="inline-flex items-center bg-white p-1 rounded-full border border-[#E9EBE6] shadow-minimal-xs text-xs font-bold text-[#858C87]">
            <button
              type="button"
              onClick={() => setSearchIntent('flatmate')}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full transition ${
                searchIntent === 'flatmate'
                  ? 'bg-[#345348] text-white shadow-minimal-xs'
                  : 'hover:text-[#252B28]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Search Flatmates</span>
            </button>
            <button
              type="button"
              onClick={() => setSearchIntent('home')}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full transition ${
                searchIntent === 'home'
                  ? 'bg-[#345348] text-white shadow-minimal-xs'
                  : 'hover:text-[#252B28]'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Search Homes</span>
            </button>
          </div>

          {/* Airbnb-style Segmented Filter Bar */}
          <SegmentedFilterBar
            selectedLocality={selectedLocality}
            onLocalityChange={setSelectedLocality}
            maxBudget={maxBudget}
            onBudgetChange={setMaxBudget}
            moveInTimeline={moveInTimeline}
            onMoveInChange={setMoveInTimeline}
            lifestyleFilter={lifestyle}
            onLifestyleChange={setLifestyle}
            onSearch={handleSearch}
            mode={searchIntent === 'home' ? 'homes' : 'flatmates'}
          />
        </motion.div>
      </div>
    </section>
  );
};

export default DiscoverySearch;
