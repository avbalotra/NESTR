import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  X,
  Bookmark,
  ArrowUpRight,
  Sparkles,
  Moon,
  MapPin,
  SlidersHorizontal,
  Check,
  RotateCcw,
  Grid3X3,
  Layers,
  Search,
  Loader2,
  ShieldCheck,
  Utensils,
  Coffee,
  Building,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Send,
  Home,
  Briefcase,
  Calendar,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileService, type ProfileRow, type LifestyleRow } from '../services/profileService';
import { matchingService, type CompatibilityReport } from '../services/matchingService';
import FlatmateCard from '../components/FlatmateCard';
import { ResidentDossierCard } from '../components/discovery/ResidentDossierCard';
import { FloatingPillSearch } from '../components/navigation/FloatingPillSearch';
import { triggerInAppPillToast } from '../components/NotificationCenter';
import { playNotificationChime, playMatchChime, playTap, playBookmark } from '../utils/soundEngine';
import { MICRO_CORRIDORS } from '../data/corridors';
import { monetizationService } from '../services/monetizationService';
import { UrgencyPassBanner } from '../components/monetization/UrgencyPassBanner';
import IdentityVerificationModal from '../components/IdentityVerificationModal';
import TrustBadgeStrip from '../components/TrustBadgeStrip';
import type { UserPassRow } from '../types/database.types';

interface MutualMatchOverlayData {
  partnerId: string;
  partnerName: string;
  partnerPhoto: string;
  partnerLocality: string;
  myPhoto: string;
}

interface EnrichedDiscoverProfile {
  profile: ProfileRow;
  lifestyle: LifestyleRow | null;
  compatibility: CompatibilityReport;
}

export const DiscoverPage: React.FC = () => {
  const { user, profile: myProfile, lifestyle: myLifestyle, refreshProfile } = useAuth();
  const [isKycModalOpen, setIsKycModalOpen] = useState(false);

  // Mode: 'deck' (Bespoke Editorial Story) or 'grid' (Rapid scan)
  const [viewMode, setViewMode] = useState<'deck' | 'grid'>('deck');

  // Filters State
  const [selectedLocality, setSelectedLocality] = useState('All Pune Areas');
  const [selectedCorridor, setSelectedCorridor] = useState<string>('all');
  const [maxBudget, setMaxBudget] = useState<number>(35000);
  const [lifestyleFilter, setLifestyleFilter] = useState('All Routines');
  const [lifestyleCategory, setLifestyleCategory] = useState('all');

  // Data State
  const [loading, setLoading] = useState(true);
  const [rawProfiles, setRawProfiles] = useState<EnrichedDiscoverProfile[]>([]);
  const [deckIndex, setDeckIndex] = useState(0);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mutualMatch, setMutualMatch] = useState<MutualMatchOverlayData | null>(null);
  const [cardExitDirection, setCardExitDirection] = useState<'left' | 'right' | null>(null);
  const [activeUserPass, setActiveUserPass] = useState<UserPassRow | null>(null);

  // Fetch user's active urgency pass
  useEffect(() => {
    if (user?.id) {
      monetizationService.getActiveUrgencyPass(user.id).then(pass => {
        setActiveUserPass(pass);
      });
    }
  }, [user?.id]);

  // Intro / Reply to prompt modal state
  const [introModalOpen, setIntroModalOpen] = useState(false);
  const [selectedPromptText, setSelectedPromptText] = useState<string>('');
  const [introMessage, setIntroMessage] = useState('');
  const [sendingIntro, setSendingIntro] = useState(false);

  const storyColumnRef = useRef<HTMLDivElement>(null);
  const avatarRailRef = useRef<HTMLDivElement>(null);

  // Fetch real profiles from live Supabase database
  const loadProfiles = useCallback(async () => {
    setLoading(true);
    try {
      const [fetchedProfiles, reviewedIds] = await Promise.all([
        profileService.getDiscoverProfiles('Pune', 0, 50),
        user ? matchingService.getPassedOrLikedUserIds(user.id) : Promise.resolve([]),
      ]);

      const reviewedSet = new Set(reviewedIds);

      // Exclude self and already reviewed residents
      const eligibleProfiles = fetchedProfiles.filter(p => {
        if (user && p.id === user.id) return false;
        if (reviewedSet.has(p.id)) return false;
        return true;
      });

      // Enrich with lifestyle preferences and deterministic compatibility concurrently
      const enriched: EnrichedDiscoverProfile[] = await Promise.all(
        eligibleProfiles.map(async p => {
          const lifestyle = await profileService.getLifestyle(p.id);
          const compatibility = matchingService.calculateFromRows(
            myProfile,
            myLifestyle,
            p,
            lifestyle
          );
          return { profile: p, lifestyle, compatibility };
        })
      );

      setRawProfiles(enriched);
      setDeckIndex(0);
    } catch (err) {
      console.error('Error loading discover profiles:', err);
      setRawProfiles([]);
    } finally {
      setLoading(false);
    }
  }, [user, myProfile, myLifestyle]);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  // Live real-time flatmate counts per Pune corridor
  const corridorCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    MICRO_CORRIDORS.forEach(corridor => {
      if (corridor.id === 'all') {
        counts[corridor.id] = rawProfiles.length;
      } else {
        counts[corridor.id] = rawProfiles.filter(item =>
          corridor.localities.some(loc =>
            item.profile.locality?.toLowerCase().includes(loc.toLowerCase())
          )
        ).length;
      }
    });
    return counts;
  }, [rawProfiles]);

  // Apply filters on genuine loaded profiles
  const filteredProfiles = rawProfiles.filter(({ profile: p, lifestyle: l }) => {
    // 0. Zero-Fake Marketplace Gate: Unverified seeker profiles or profiles with < 6 photos visible only to owner with Pending badge
    const photoCount = (p.photo_urls && p.photo_urls.length > 0)
      ? p.photo_urls.filter(Boolean).length
      : (p.photos && p.photos.length > 0 ? p.photos.filter(Boolean).length : 0);
    const isVerifiedResident = p.identity_verified === true || p.is_verified === true;
    const isOwner = Boolean(user?.id && p.id === user.id);
    if ((!isVerifiedResident || photoCount < 6) && !isOwner) {
      return false;
    }

    // 1. Micro-corridor filter
    if (selectedCorridor !== 'all') {
      const corridor = MICRO_CORRIDORS.find(c => c.id === selectedCorridor);
      if (corridor && corridor.localities.length > 0) {
        const matchesCorridor = corridor.localities.some(loc =>
          p.locality?.toLowerCase().includes(loc.toLowerCase())
        );
        if (!matchesCorridor) return false;
      }
    }

    const isAllLoc = selectedLocality === 'All Localities' || selectedLocality === 'All Pune Areas';
    if (!isAllLoc && !p.locality.toLowerCase().includes(selectedLocality.toLowerCase())) {
      return false;
    }
    if (p.budget > maxBudget) return false;

    if (lifestyleCategory === 'verified' && !p.is_verified) {
      return false;
    }
    if (lifestyleCategory === 'early-bird' && l?.sleep_schedule && !l.sleep_schedule.toLowerCase().includes('early')) {
      return false;
    }
    if (lifestyleCategory === 'veg' && l?.food_preference && !l.food_preference.toLowerCase().includes('veg')) {
      return false;
    }
    if (lifestyleCategory === 'non-smoker' && l?.smoking) {
      return false;
    }
    if (lifestyleCategory === 'pet-friendly' && l && !l.pets) {
      return false;
    }

    if (lifestyleFilter === 'Early Bird' && l?.sleep_schedule && !l.sleep_schedule.toLowerCase().includes('early')) {
      return false;
    }
    if (lifestyleFilter === 'Night Owl' && l?.sleep_schedule && !l.sleep_schedule.toLowerCase().includes('night')) {
      return false;
    }
    if (lifestyleFilter === 'Vegetarian Only' && l?.food_preference && !l.food_preference.toLowerCase().includes('veg')) {
      return false;
    }
    if (lifestyleFilter === 'Pet Friendly' && l && !l.pets) {
      return false;
    }

    return true;
  });

  const currentDeckItem = filteredProfiles[deckIndex];

  // Helper to scroll story to top when switching resident
  const scrollToStoryTop = () => {
    if (storyColumnRef.current) {
      storyColumnRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 220, behavior: 'smooth' });
    }
  };

  const handleSelectResident = (index: number) => {
    setViewMode('deck');
    setDeckIndex(index);
    scrollToStoryTop();
  };

  const handleNextProfile = () => {
    if (deckIndex < filteredProfiles.length - 1) {
      setDeckIndex(prev => prev + 1);
      scrollToStoryTop();
    } else {
      setDeckIndex(filteredProfiles.length);
    }
  };

  const handlePrevProfile = () => {
    if (deckIndex > 0) {
      setDeckIndex(prev => prev - 1);
      scrollToStoryTop();
    }
  };

  const handleLike = (targetId: string, name: string, score: number, customIntro?: string) => {
    if (!user) {
      setToastMessage('Please sign in to connect with Pune residents.');
      setTimeout(() => setToastMessage(null), 2500);
      return;
    }

    // Play tactile sound chime
    playNotificationChime();

    // 1. Capture current target profile details before optimistic removal
    const targetItem = rawProfiles.find(item => item.profile.id === targetId);

    // 2. Animate card smoothly off-screen right
    setCardExitDirection('right');
    setIntroModalOpen(false);
    setIntroMessage('');

    setTimeout(() => {
      setRawProfiles(prev => prev.filter(item => item.profile.id !== targetId));
      setCardExitDirection(null);
      scrollToStoryTop();
    }, 180);

    if (customIntro) {
      setToastMessage(`Intro sent to ${name}!`);
    } else {
      setToastMessage(`Connected with ${name}.`);
    }

    // 3. Background mutation & mutual match celebration
    matchingService
      .likeUser(user.id, targetId, score)
      .then(result => {
        if (result.isMutual) {
          playMatchChime();
          const targetP = targetItem?.profile;
          const partnerPhoto =
            targetP?.photos?.[0] ||
            targetP?.image_url ||
            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
          const myPhoto =
            myProfile?.photos?.[0] ||
            myProfile?.image_url ||
            'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80';

          setMutualMatch({
            partnerId: targetId,
            partnerName: name,
            partnerPhoto,
            partnerLocality: targetP?.locality || 'Pune',
            myPhoto,
          });

          triggerInAppPillToast({
            id: `mutual-${targetId}-${Date.now()}`,
            user_id: user.id,
            type: 'match',
            title: `Mutual Match with ${name}!`,
            body: `You both liked each other's living rhythm in Pune. Tap to start chatting.`,
            link: '/matches',
            is_read: false,
            created_at: new Date().toISOString(),
          });
        }
      })
      .catch(err => {
        console.error('Error connecting with resident:', err);
      });

    setTimeout(() => setToastMessage(null), 3500);
  };

  const handlePass = (targetId: string) => {
    playTap();
    setCardExitDirection('left');
    setTimeout(() => {
      setRawProfiles(prev => prev.filter(item => item.profile.id !== targetId));
      setCardExitDirection(null);
      scrollToStoryTop();
    }, 180);

    // 2. Background mutation
    if (user) {
      matchingService.passUser(user.id, targetId).catch(err => {
        console.error('Error recording pass:', err);
      });
    }
  };

  const toggleSave = (id: string) => {
    const isSaved = savedIds.includes(id);
    playBookmark(!isSaved);
    setSavedIds(prev => (isSaved ? prev.filter(i => i !== id) : [...prev, id]));
    setToastMessage(isSaved ? 'Removed from shortlist' : 'Saved to shortlist');
    setTimeout(() => setToastMessage(null), 2000);
  };

  const openIntroForPrompt = (promptText: string) => {
    setSelectedPromptText(promptText);
    setIntroModalOpen(true);
  };

  const resetFilters = () => {
    setSelectedLocality('All Pune Areas');
    setMaxBudget(35000);
    setLifestyleFilter('All Routines');
    setLifestyleCategory('all');
    setDeckIndex(0);
  };

  // Generate explainable compatibility tags
  const getCompatibilityTags = (item: EnrichedDiscoverProfile) => {
    const tags: string[] = [];
    const { profile: p, lifestyle: l, compatibility: compat } = item;

    if (compat.breakdown.budget >= 80) {
      tags.push(`Budget fit ${compat.breakdown.budget}%`);
    }

    if (l?.sleep_schedule) {
      if (myLifestyle?.sleep_schedule && myLifestyle.sleep_schedule === l.sleep_schedule) {
        tags.push(`Both ${l.sleep_schedule.toLowerCase()}s`);
      } else {
        tags.push(l.sleep_schedule);
      }
    }

    if (l?.cleanliness) {
      tags.push(`${l.cleanliness} clean routine`);
    }

    if (l && !l.smoking) {
      tags.push('Non-smoking home');
    }

    if (l && l.pets) {
      tags.push('Pet friendly');
    } else if (l && !l.pets) {
      tags.push('No pets preferred');
    }

    if (l?.food_preference) {
      tags.push(l.food_preference);
    }

    if (p.locality) {
      tags.push(`Target: ${p.locality}`);
    }

    return tags.slice(0, 5);
  };

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#F8F7F3] text-[#252B28] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 relative selection:bg-[#DCE7DC] selection:text-[#243B35] overflow-x-hidden">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#243B35] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-minimal-lg flex items-center gap-2 border border-white/10"
          >
            <Check className="w-4 h-4 text-[#DCE7DC]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto">
        {/* Top Header & Floating Pill Search */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="inline-flex items-center gap-2 mb-2 px-3 py-1 rounded-full bg-[#DCE7DC] text-[#345348] text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#345348]" />
            <span>Pune Flatmate Discovery · Personality & Lifestyle First</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#243B35] tracking-[-0.03em] leading-[1.04] text-balance font-normal">
            Find Your Next Flatmate
          </h1>
          <p className="text-xs sm:text-sm text-[#858C87] mt-2 max-w-xl text-balance">
            Real working professionals and postgraduate students in Pune. Transparent living habits and explainable compatibility.
          </p>

          {/* Pending Verification Pill (Amber-sand progress indicator) */}
          {user && (!myProfile?.identity_verified || !myProfile?.is_verified) && (
            <div className="mt-3">
              <TrustBadgeStrip
                isOwnerPending={true}
                kycProgressText={`Complete KYC to Unlock Live Feed · ${(myProfile?.photos && myProfile.photos.filter(Boolean).length >= 6) ? '2/3' : '1/3'} Done`}
                onOpenVerification={() => setIsKycModalOpen(true)}
              />
            </div>
          )}

          {/* Airbnb-grade Floating Search Pill */}
          <div className="w-full max-w-4xl mt-6">
            <FloatingPillSearch
              selectedLocality={selectedLocality}
              onLocalityChange={loc => {
                setSelectedLocality(loc);
                setDeckIndex(0);
              }}
              maxBudget={maxBudget}
              onBudgetChange={b => {
                setMaxBudget(b);
                setDeckIndex(0);
              }}
              lifestyleCategory={lifestyleCategory}
              onLifestyleCategoryChange={cat => {
                setLifestyleCategory(cat);
                setDeckIndex(0);
              }}
              totalResults={filteredProfiles.length}
              mode="flatmates"
            />
          </div>

          {/* Micro-Corridors Filter Strip (Pune Prime Corridors with Live Resident Counts) */}
          <div className="w-full max-w-4xl mt-3 flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto no-scrollbar flex-nowrap pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
            {MICRO_CORRIDORS.map(corridor => {
              const isActive = selectedCorridor === corridor.id;
              const count = corridorCounts[corridor.id] ?? 0;
              return (
                <button
                  key={corridor.id}
                  type="button"
                  onClick={() => {
                    playTap();
                    setSelectedCorridor(corridor.id);
                    setDeckIndex(0);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 active:scale-[0.97] flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#345348] text-white shadow-minimal-xs border border-[#345348]'
                      : 'bg-white border border-[#252B28]/10 text-[#5A6560] hover:border-[#345348]/40 hover:text-[#1C221F]'
                  }`}
                >
                  <MapPin className={`w-3 h-3 ${isActive ? 'text-[#DCE7DC]' : 'text-[#345348]'}`} />
                  <span>{corridor.label}</span>
                  <span
                    className={`text-[10px] tabular-nums font-mono px-1.5 py-0.2 rounded-full ${
                      isActive ? 'bg-white/20 text-[#DCE7DC]' : 'bg-[#252B28]/5 text-[#5A6560]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* View Toggle Bar */}
          <div className="w-full flex items-center justify-end gap-3 mt-5 pt-3 border-t border-[#E9EBE6]/80">
            <div className="flex items-center bg-white p-1 rounded-2xl border border-[#E9EBE6] shadow-minimal-xs">
              <button
                onClick={() => setViewMode('deck')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition min-h-[36px] ${
                  viewMode === 'deck'
                    ? 'bg-[#345348] text-white shadow-minimal-xs'
                    : 'text-[#858C87] hover:text-[#252B28]'
                }`}
                title="Bespoke Editorial Story"
              >
                <Layers className="w-3.5 h-3.5" /> Personality Story
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition min-h-[36px] ${
                  viewMode === 'grid'
                    ? 'bg-[#345348] text-white shadow-minimal-xs'
                    : 'text-[#858C87] hover:text-[#252B28]'
                }`}
                title="Fast scanning grid"
              >
                <Grid3X3 className="w-3.5 h-3.5" /> Grid View
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 21-DAY URGENCY PASS UPGRADE BANNER                                        */}
        {/* ========================================================================= */}
        {user && (
          <div className="mb-6">
            <UrgencyPassBanner
              userId={user.id}
              activePass={activeUserPass}
              onPassActivated={pass => setActiveUserPass(pass)}
              locality={myProfile?.locality || selectedLocality || 'Pune'}
            />
          </div>
        )}

        {/* ========================================================================= */}
        {/* 1. TOP "ACTIVE IN PUNE" AVATAR RAIL                                      */}
        {/* ========================================================================= */}
        {!loading && filteredProfiles.length > 0 && (
          <div className="mb-8 bg-white/80 backdrop-blur-sm rounded-3xl p-4 sm:p-5 border border-[#E9EBE6] shadow-minimal-sm">
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#345348] animate-pulse" />
                <h3 className="text-xs font-bold text-[#243B35] tracking-wide uppercase">
                  Verified Residents in Pune
                </h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#DCE7DC] text-[#345348]">
                {filteredProfiles.length} active in Pune
              </span>
            </div>

            {/* Horizontal Scrollable Avatar Rail */}
            <div
              ref={avatarRailRef}
              className="flex items-center gap-4 overflow-x-auto scrollbar-none py-1.5 px-1 snap-x"
            >
              {filteredProfiles.map(({ profile: p }, idx) => {
                const isSelected = viewMode === 'deck' && idx === deckIndex;
                const photoSrc =
                  p.photos && p.photos.length > 0
                    ? p.photos[0]
                    : p.image_url ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80';
                const firstName = p.name.split(' ')[0] || p.name;

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectResident(idx)}
                    className="flex flex-col items-center shrink-0 group focus:outline-none snap-start transition-transform"
                    aria-label={`Select ${p.name}`}
                  >
                    <div className="relative">
                      <img
                        src={photoSrc}
                        alt={p.name}
                        className={`w-14 h-14 rounded-full object-cover transition-all duration-200 ${
                          isSelected
                            ? 'ring-2 ring-[#345348] ring-offset-2 scale-105 shadow-minimal-sm'
                            : 'ring-2 ring-[#345348]/20 group-hover:ring-[#345348]/60 opacity-80 group-hover:opacity-100'
                        }`}
                      />
                      {/* Crisp #345348 / Sage Verified Dot */}
                      <span
                        className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-[#345348] border-2 border-white flex items-center justify-center text-white shadow-minimal-xs"
                        title="Verified Resident"
                      >
                        <ShieldCheck className="w-2.5 h-2.5 text-[#DCE7DC]" />
                      </span>
                    </div>

                    <span
                      className={`text-[11px] mt-1.5 truncate max-w-[64px] text-center transition-colors ${
                        isSelected
                          ? 'font-bold text-[#345348]'
                          : 'font-medium text-[#252B28]/80 group-hover:text-[#252B28]'
                      }`}
                    >
                      {firstName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MAIN CONTENT SECTION                                                      */}
        {/* ========================================================================= */}
        {loading ? (
          /* Warm Stone Shimmer Skeletons matching exact card aspect ratio (aspect-[3/4]) */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div
                key={i}
                className="aspect-[3/4] rounded-[28px] shimmer-mask border border-[#252B28]/[0.08]"
              />
            ))}
          </div>
        ) : filteredProfiles.length === 0 || (viewMode === 'deck' && !currentDeckItem) ? (
          /* REFINED EDITORIAL EMPTY STATE (Zero fake profiles) */
          <div className="text-center py-16 px-8 bg-white rounded-3xl border border-[#E9EBE6]/80 max-w-xl mx-auto shadow-minimal-md">
            <div className="w-14 h-14 rounded-2xl bg-[#DCE7DC] flex items-center justify-center mx-auto mb-4 text-[#345348]">
              <ShieldCheck className="w-7 h-7 text-[#345348]" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F5F1] text-[#345348] text-xs font-semibold mb-3 border border-[#E9EBE6]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#345348]" />
              <span>Real Residents Only · Zero Simulated Profiles</span>
            </div>
            <h3 className="text-2xl font-serif text-[#243B35]">
              {filteredProfiles.length === 0
                ? `No flatmate profiles match this filter in Pune`
                : `You've reviewed all profiles for this filter`}
            </h3>
            <p className="text-xs sm:text-sm text-[#858C87] mt-2 mb-4 leading-relaxed max-w-md mx-auto">
              Tru-Nest operates strictly with authentic registered humans. We never simulate dummy profiles to appear busy. Try expanding your search to neighboring Pune micro-corridors or verify your campus/work badge.
            </p>

            {/* Quick Micro-Corridor Switch Pills */}
            <div className="mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5A6560] block mb-2">
                Expand to High-Demand Pune Corridors:
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {[
                  { name: 'Baner · Balewadi', loc: 'Baner' },
                  { name: 'Hinjawadi · Wakad', loc: 'Hinjawadi' },
                  { name: 'Kharadi · EON IT Park', loc: 'Kharadi' },
                  { name: 'Lohegaon · Viman Nagar', loc: 'Viman Nagar' },
                ].map(c => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      playTap();
                      setSelectedLocality(c.loc);
                    }}
                    className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F4F5F1] hover:bg-[#EAEBE6] text-[#243B35] border border-[#252B28]/10 transition active:scale-95"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-2xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-bold transition shadow-minimal-xs flex items-center gap-2 active:scale-[0.97]"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset all filters
              </button>
              <Link
                to="/my-profile"
                className="px-5 py-2.5 rounded-2xl bg-[#DCE7DC] hover:bg-[#CFDEC7] text-[#14221E] text-xs font-bold transition flex items-center gap-2 active:scale-[0.97]"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#345348]" /> Verify Campus/Work Badge →
              </Link>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          /* RAPID SCANNING GRID VIEW */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProfiles.map(({ profile: p, lifestyle: l }, i) => (
              <FlatmateCard
                key={p.id}
                profile={{
                  id: p.id,
                  name: p.name,
                  age: p.age,
                  city: p.city,
                  locality: p.locality,
                  budget: p.budget,
                  profession: p.profession,
                  company: p.company,
                  photos: p.photos || [],
                  image_url: p.image_url,
                  about: p.about,
                  interests: p.interests || [],
                  lifestyle: l || undefined,
                  is_verified: p.is_verified,
                  move_in_date: p.move_in_date,
                  three_words: (p as any).three_words,
                  verified_institution: (p as any).verified_institution,
                }}
                index={i}
                onLike={(id, name) => handleLike(id, name, 85)}
                onPass={id => handlePass(id)}
                onReplyPrompt={text => openIntroForPrompt(text)}
              />
            ))}
          </div>
        ) : (
          /* ========================================================================= */
          /* 2. SIGNATURE SPATIAL BESPOKE STORY LAYOUT (Centerpiece Dossier Card)      */
          /* ========================================================================= */
          (() => {
            const { profile: p, lifestyle: l, compatibility: compat } = currentDeckItem;
            const photos =
              p.photos && p.photos.length > 0
                ? p.photos
                : [
                    p.image_url ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
                  ];

            return (
              <div className="space-y-12">
                <div className="flex flex-col lg:flex-row gap-8 items-start">
                  {/* LEFT COLUMN: SIGNATURE FULL-BLEED FROSTED-GLASS DOSSIER CARD */}
                  <div className="w-full lg:w-[440px] shrink-0 lg:sticky lg:top-24">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, scale: 0.98, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{
                          opacity: 0,
                          x: cardExitDirection === 'right' ? 240 : cardExitDirection === 'left' ? -240 : 0,
                          rotate: cardExitDirection === 'right' ? 6 : cardExitDirection === 'left' ? -6 : 0,
                          scale: 0.94,
                        }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <ResidentDossierCard
                          profile={p}
                          lifestyle={l}
                          compatibility={compat}
                          onLike={(id, name) => handleLike(id, name, compat.overall)}
                          onPass={id => handlePass(id)}
                          onOpenMessage={aboutBio =>
                            openIntroForPrompt(aboutBio || `Hi ${p.name}! Loved your profile.`)
                          }
                          showPassButton={true}
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* RIGHT COLUMN: DEEP EDITORIAL STORY & LIVING RHYTHMS */}
                  <div ref={storyColumnRef} className="flex-1 w-full space-y-6">
                    {/* Editorial Personality Prompt Card 1 */}
                    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E9EBE6] shadow-minimal-sm relative group">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#345348] flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-[#345348]" /> My Living Rhythm & Daily Routine
                        </span>
                        <button
                          onClick={() => openIntroForPrompt(p.about || 'Looking for an aligned, respectful home in Pune.')}
                          className="text-xs font-bold text-[#345348] hover:text-[#243B35] bg-[#DCE7DC] hover:bg-[#c9ddc9] px-3.5 py-1.5 rounded-full transition flex items-center gap-1.5"
                        >
                          <Heart className="w-3.5 h-3.5" />
                          <span>Reply to this</span>
                        </button>
                      </div>

                      <p className="font-serif italic text-lg sm:text-xl text-[#243B35] leading-relaxed">
                        &ldquo;{p.about || 'Looking for a clean, respectful home where we balance work, study, and shared calm downtime.'}&rdquo;
                      </p>
                    </div>

                    {/* Photos 2 & 3: Clean Rounded Frames (from 6-photo studio) */}
                    {photos.length > 1 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-[#F4F5F1] border border-[#E9EBE6] shadow-minimal-xs">
                          <img
                            src={photos[1]}
                            alt={`${p.name} face slot 2`}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-semibold text-white">
                            Portrait · Slot 2
                          </div>
                        </div>

                        {photos[2] ? (
                          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-[#F4F5F1] border border-[#E9EBE6] shadow-minimal-xs">
                            <img
                              src={photos[2]}
                              alt={`${p.name} face slot 3`}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-semibold text-white">
                              Portrait · Slot 3
                            </div>
                          </div>
                        ) : (
                          <div className="p-6 rounded-3xl bg-white border border-[#E9EBE6] flex flex-col justify-center">
                            <span className="text-[11px] font-bold text-[#858C87] uppercase tracking-wider mb-1">
                              Target Move-in
                            </span>
                            <span className="text-lg font-serif text-[#243B35]">
                              {p.move_in_date || 'Flexible / Immediate'}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Lifestyle Vitals Grid */}
                    <div className="p-6 rounded-3xl bg-white border border-[#E9EBE6] shadow-minimal-sm">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#345348] mb-4 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#345348]" /> Verified Living Habits & Standards
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#252B28]">
                        <div className="p-3.5 bg-[#F8F7F3] rounded-2xl border border-[#E9EBE6] flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#345348] shadow-minimal-xs shrink-0">
                            <Moon className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-[10px] text-[#858C87] block uppercase font-bold">Sleep Routine</span>
                            <span className="font-semibold text-[#252B28]">{l?.sleep_schedule || 'Flexible hours'}</span>
                          </div>
                        </div>

                        <div className="p-3.5 bg-[#F8F7F3] rounded-2xl border border-[#E9EBE6] flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#345348] shadow-minimal-xs shrink-0">
                            <Sparkles className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-[10px] text-[#858C87] block uppercase font-bold">Cleanliness</span>
                            <span className="font-semibold text-[#252B28]">{l?.cleanliness || 'Moderate standards'}</span>
                          </div>
                        </div>

                        <div className="p-3.5 bg-[#F8F7F3] rounded-2xl border border-[#E9EBE6] flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#345348] shadow-minimal-xs shrink-0">
                            <Utensils className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-[10px] text-[#858C87] block uppercase font-bold">Dietary Habit</span>
                            <span className="font-semibold text-[#252B28]">{l?.food_preference || 'Flexible diet'}</span>
                          </div>
                        </div>

                        <div className="p-3.5 bg-[#F8F7F3] rounded-2xl border border-[#E9EBE6] flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#345348] shadow-minimal-xs shrink-0">
                            <Coffee className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-[10px] text-[#858C87] block uppercase font-bold">Cooking Habit</span>
                            <span className="font-semibold text-[#252B28]">{l?.cooking || 'Home cooking'}</span>
                          </div>
                        </div>

                        <div className="p-3.5 bg-[#F8F7F3] rounded-2xl border border-[#E9EBE6] flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#345348] shadow-minimal-xs shrink-0">
                            <Building className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-[10px] text-[#858C87] block uppercase font-bold">Work Rhythm</span>
                            <span className="font-semibold text-[#252B28]">
                              {p.company ? `Office / Hybrid (${p.company})` : 'Hybrid professional'}
                            </span>
                          </div>
                        </div>

                        <div className="p-3.5 bg-[#F8F7F3] rounded-2xl border border-[#E9EBE6] flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#345348] shadow-minimal-xs shrink-0">
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-[10px] text-[#858C87] block uppercase font-bold">Smoking / Pets</span>
                            <span className="font-semibold text-[#252B28]">
                              {l?.smoking ? 'Smoker' : 'Non-smoker'} · {l?.pets ? 'Pet friendly' : 'No pets'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Interests chips */}
                      {p.interests && p.interests.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-[#E9EBE6]">
                          <span className="text-[10px] text-[#858C87] uppercase font-bold block mb-2">Interests & Hobbies</span>
                          <div className="flex flex-wrap gap-1.5">
                            {p.interests.map(interest => (
                              <span
                                key={interest}
                                className="text-xs font-semibold bg-[#F8F7F3] text-[#252B28] border border-[#E9EBE6] px-3 py-1 rounded-full"
                              >
                                {interest}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Photos 4, 5, 6: Lifestyle & Context Photos */}
                    {photos.length > 3 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {photos.slice(3, 6).map((url, idx) => (
                          <div
                            key={idx}
                            className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#F4F5F1] border border-[#E9EBE6] shadow-minimal-xs"
                          >
                            <img
                              src={url}
                              alt={`${p.name} lifestyle slot ${idx + 4}`}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute bottom-2 left-2 bg-black/70 px-2 py-0.5 rounded-full text-[9px] font-semibold text-white">
                              Lifestyle · Slot {idx + 4}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Secondary Personality Prompt Card */}
                    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E9EBE6] shadow-minimal-sm">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#345348] flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#345348]" /> The Non-Negotiable House Rule
                        </span>
                        <button
                          onClick={() => openIntroForPrompt(`Respecting quiet hours after 11 PM and clean shared kitchen counters.`)}
                          className="text-xs font-bold text-[#345348] hover:text-[#243B35] bg-[#DCE7DC] hover:bg-[#c9ddc9] px-3.5 py-1.5 rounded-full transition flex items-center gap-1.5"
                        >
                          <Heart className="w-3.5 h-3.5" />
                          <span>Reply to this</span>
                        </button>
                      </div>

                      <p className="font-serif italic text-lg sm:text-xl text-[#243B35] leading-relaxed">
                        &ldquo;Clear communication, keeping shared areas neat, and treating everyone&apos;s personal time with warmth and respect.&rdquo;
                      </p>
                    </div>

                    {/* End of profile action bar (Desktop) */}
                    <div className="pt-4 flex items-center justify-between">
                      <button
                        onClick={handlePrevProfile}
                        disabled={deckIndex === 0}
                        className="px-4 py-2.5 rounded-2xl border border-[#E9EBE6] bg-white text-xs font-bold text-[#858C87] hover:text-[#252B28] disabled:opacity-40 transition flex items-center gap-1.5 min-h-[44px] active:scale-[0.98]"
                      >
                        <ChevronLeft className="w-4 h-4" /> Previous resident
                      </button>
                      <button
                        onClick={handleNextProfile}
                        disabled={deckIndex >= filteredProfiles.length - 1}
                        className="px-5 py-2.5 rounded-2xl bg-[#345348] hover:bg-[#243B35] text-xs font-bold text-white shadow-minimal-xs transition flex items-center gap-1.5 min-h-[44px] active:scale-[0.98]"
                      >
                        <span>Next resident</span> <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* ========================================================================= */}
                {/* 3. HORIZONTAL FEATURED CARDS STRIP ("Top Matches in Pune")                */}
                {/* ========================================================================= */}
                <div className="pt-8 border-t border-[#E9EBE6]/80">
                  <div className="flex items-end justify-between mb-4">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-serif text-[#243B35]">
                        Top Matches in Pune
                      </h3>
                      <p className="text-xs text-[#858C87] mt-0.5">
                        Profiles aligned with your rent budget and living rhythm
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#345348] hidden sm:inline">
                      Swipe to explore →
                    </span>
                  </div>

                  {/* Snap-Scrolling Carousel */}
                  <div className="flex gap-4 overflow-x-auto scrollbar-none py-2 px-1 snap-x snap-mandatory">
                    {filteredProfiles.map(({ profile: featuredP, compatibility: featuredC }, idx) => {
                      const photoUrl =
                        featuredP.photos && featuredP.photos.length > 0
                          ? featuredP.photos[0]
                          : featuredP.image_url ||
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80';
                      const isSelected = idx === deckIndex && viewMode === 'deck';

                      return (
                        <div
                          key={featuredP.id}
                          onClick={() => handleSelectResident(idx)}
                          className={`aspect-[3/4] w-[260px] sm:w-[280px] shrink-0 rounded-[26px] overflow-hidden relative shadow-minimal-md border bg-[#14221E] group cursor-pointer snap-start transition-all duration-300 hover:shadow-minimal-hover ${
                            isSelected
                              ? 'ring-2 ring-[#345348] ring-offset-2 scale-[1.02]'
                              : 'border-[#E9EBE6] hover:border-[#345348]/40'
                          }`}
                        >
                          {/* Full-bleed Photo */}
                          <img
                            src={photoUrl}
                            alt={featuredP.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />

                          {/* Gradient scrim */}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#14221E]/95 via-[#14221E]/60 to-black/30" />

                          {/* Top Pill: Resident Avatar + Locality + Compact Connect Pill */}
                          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                            <span className="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-white text-[11px] font-semibold flex items-center border border-white/20">
                              <img
                                src={photoUrl}
                                alt=""
                                className="w-4 h-4 rounded-full object-cover mr-1.5 ring-1 ring-white/50"
                              />
                              <span>{featuredP.locality}</span>
                            </span>

                            <button
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                handleLike(featuredP.id, featuredP.name, featuredC.overall);
                              }}
                              className="px-3 py-1 rounded-full bg-[#DCE7DC] hover:bg-white text-[#14221E] text-xs font-bold transition active:scale-95 shadow-minimal-xs flex items-center gap-1"
                              title={`Connect with ${featuredP.name}`}
                            >
                              <Heart className="w-3 h-3 fill-[#14221E]" />
                              <span>Connect</span>
                            </button>
                          </div>

                          {/* Bottom Content: Bold Instrument Serif Headline + Sage Compatibility Pill */}
                          <div className="absolute bottom-4 left-4 right-4 text-white">
                            <h4 className="font-serif text-xl sm:text-2xl text-[#F8F7F3] leading-tight truncate">
                              {featuredP.profession || 'Quiet Flatmate'} · ₹{Math.round(featuredP.budget / 1000)}k
                            </h4>

                            <p className="text-xs text-[#F8F7F3]/85 font-medium mt-0.5 truncate">
                              {featuredP.name}{featuredP.age ? `, ${featuredP.age}` : ''}
                            </p>

                            <div className="flex items-center gap-2 mt-2">
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#DCE7DC] text-[#14221E]">
                                {featuredC.overall}% Compatibility
                              </span>
                              <span className="text-[11px] text-[#F8F7F3]/80 font-medium">
                                {featuredP.move_in_date ? featuredP.move_in_date.slice(0, 7) : 'Immediate'}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()
        )}
      </div>

      {/* Intro Modal (Hinge-Style Reply to Prompt) - Responsive Bottom Sheet on Mobile */}
      <AnimatePresence>
        {introModalOpen && currentDeckItem && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-t-[28px] sm:rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-[#E9EBE6] shadow-minimal-lg text-[#252B28] relative max-h-[90dvh] overflow-y-auto pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]"
            >
              <button
                onClick={() => setIntroModalOpen(false)}
                className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-[#F4F5F1] text-[#858C87] hover:text-[#252B28] transition"
                aria-label="Close message composer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 rounded-full bg-[#345348]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#345348]">
                  Send Introduction
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-serif text-[#243B35]">
                Say hello to {currentDeckItem.profile.name}
              </h3>
              <p className="text-xs text-[#858C87] mt-1 mb-4">
                {currentDeckItem.profile.locality}, Pune · {currentDeckItem.compatibility.overall}% compatibility match
              </p>

              {/* Quoted prompt card */}
              {selectedPromptText && (
                <div className="p-4 rounded-2xl bg-[#F8F7F3] border border-[#E9EBE6] mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#858C87] block mb-1">
                    Replying to prompt
                  </span>
                  <p className="font-serif italic text-xs sm:text-sm text-[#243B35]">
                    &ldquo;{selectedPromptText}&rdquo;
                  </p>
                </div>
              )}

              {/* Message textarea */}
              <div className="mb-4">
                <label className="block text-xs font-bold text-[#252B28] mb-1.5">
                  Your message
                </label>
                <textarea
                  rows={4}
                  value={introMessage}
                  onChange={e => setIntroMessage(e.target.value)}
                  placeholder={`Hi ${currentDeckItem.profile.name}, loved your profile! I'm also looking for a place in ${currentDeckItem.profile.locality}...`}
                  className="w-full p-3.5 bg-[#F8F7F3] border border-[#E9EBE6] rounded-2xl text-xs text-[#252B28] focus:outline-none focus:border-[#345348] focus:bg-white transition resize-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIntroModalOpen(false)}
                  className="px-4 py-2.5 rounded-2xl text-xs font-semibold text-[#858C87] hover:text-[#252B28] transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={sendingIntro}
                  onClick={() =>
                    handleLike(
                      currentDeckItem.profile.id,
                      currentDeckItem.profile.name,
                      currentDeckItem.compatibility.overall,
                      introMessage.trim() || undefined
                    )
                  }
                  className="px-6 py-2.5 rounded-2xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-bold shadow-minimal-md flex items-center gap-2 transition disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send & Connect</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 3. CALM FROSTED-GLASS "IT'S A RHYTHM MATCH" CELEBRATION   */}
      {/* ========================================================= */}
      <AnimatePresence>
        {mutualMatch && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14221E]/60 backdrop-blur-xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="w-full max-w-md bg-[#F8F7F3] rounded-[32px] p-7 sm:p-8 border border-[#1C221F]/[0.08] shadow-[0_24px_64px_-16px_rgba(20,34,30,0.35)] text-center relative overflow-hidden"
            >
              {/* Subtle decorative glow */}
              <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-[#DCE7DC]/60 to-transparent pointer-events-none" />

              {/* Close button */}
              <button
                onClick={() => setMutualMatch(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[#5A6560] hover:text-[#1C221F] border border-[#1C221F]/[0.08] flex items-center justify-center transition"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" strokeWidth={1.65} />
              </button>

              {/* Paired Overlapping Avatars */}
              <div className="relative flex items-center justify-center -space-x-5 my-4">
                <div className="relative w-20 h-20 rounded-full ring-4 ring-[#F8F7F3] overflow-hidden shadow-minimal-md bg-[#EFECE6]">
                  <img src={mutualMatch.myPhoto} alt="You" className="w-full h-full object-cover" />
                </div>
                <div className="relative w-20 h-20 rounded-full ring-4 ring-[#F8F7F3] overflow-hidden shadow-minimal-md bg-[#EFECE6]">
                  <img src={mutualMatch.partnerPhoto} alt={mutualMatch.partnerName} className="w-full h-full object-cover" />
                </div>
                <div className="absolute -bottom-1 z-10 bg-[#345348] text-white p-2 rounded-full ring-2 ring-[#F8F7F3] shadow-xs">
                  <Heart className="w-4 h-4 fill-white" strokeWidth={1.65} />
                </div>
              </div>

              {/* Editorial Text */}
              <div className="mt-5 mb-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCE7DC] text-[#345348] text-xs font-semibold mb-2.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#345348]" strokeWidth={1.65} />
                  <span>Mutual Connection Confirmed</span>
                </div>
                <h3 className="text-3xl font-serif text-[#1C221F] tracking-[-0.03em] leading-[1.04]">
                  It&rsquo;s a Rhythm Match
                </h3>
                <p className="text-xs sm:text-sm text-[#5A6560] mt-2 leading-relaxed max-w-sm mx-auto">
                  You and <strong className="text-[#1C221F] font-semibold">{mutualMatch.partnerName}</strong> both appreciate each other&rsquo;s living rhythm and habits in {mutualMatch.partnerLocality}.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5">
                <Link
                  to={`/messages?user=${mutualMatch.partnerId}`}
                  onClick={() => setMutualMatch(null)}
                  className="w-full py-3.5 rounded-2xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-minimal-xs active:scale-[0.97]"
                >
                  <MessageSquare className="w-4 h-4 text-[#DCE7DC]" strokeWidth={1.65} />
                  <span>Start Conversation</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMutualMatch(null)}
                  className="w-full py-2.5 text-xs font-semibold text-[#5A6560] hover:text-[#1C221F] transition"
                >
                  Keep Exploring Residents
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* KYC Biometric Verification Modal */}
      {user && (
        <IdentityVerificationModal
          isOpen={isKycModalOpen}
          onClose={() => setIsKycModalOpen(false)}
          userId={user.id}
          onVerificationSubmitted={() => refreshProfile?.()}
        />
      )}
    </div>
  );
};

export default DiscoverPage;
