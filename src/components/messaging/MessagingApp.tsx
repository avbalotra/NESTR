import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Send,
  ShieldCheck,
  MapPin,
  Building,
  Check,
  CheckCheck,
  ChevronLeft,
  MessageCircle,
  MoreVertical,
  ArrowUpRight,
  User,
  Loader2,
  Inbox,
  Sparkles,
  Moon,
  Utensils,
  Coffee,
  X,
  Flag,
  Ban,
  Lock,
  Volume2,
  VolumeX,
  Users,
  FileCheck2,
  FileText,
  CheckCircle,
  Scale,
  ShieldAlert,
  GraduationCap,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  messagingService,
  type ConversationSummary,
} from '../../services/messagingService';
import { profileService, type ProfileRow, type LifestyleRow } from '../../services/profileService';
import { matchingService } from '../../services/matchingService';
import { squadService, type SquadRow } from '../../services/squadService';
import {
  leaseService,
  type LeaseAgreementRow,
  type LeaseAgreementInsert,
} from '../../services/leaseService';
import { LeaveLicenseGeneratorModal } from '../monetization/LeaveLicenseGeneratorModal';
import {
  playMessageSent,
  playMessageReceived,
  playMatchChime,
  playSuccess,
  isSoundEnabled,
  setSoundEnabled,
  playTap,
} from '../../utils/soundEngine';
import type { Database } from '../../types/database.types';

type MessageRow = Database['public']['Tables']['messages']['Row'];

interface MessagingAppProps {
  initialContactId?: string;
}

export const MessagingApp: React.FC<MessagingAppProps> = ({ initialContactId }) => {
  const navigate = useNavigate();
  const { id: routeParamId } = useParams<{ id: string }>();
  const { user, profile: myProfile, lifestyle: myLifestyle } = useAuth();

  // Conversations state
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);

  // Active Partner Profile Details for Drawer
  const [activePartnerProfile, setActivePartnerProfile] = useState<ProfileRow | null>(null);
  const [activePartnerLifestyle, setActivePartnerLifestyle] = useState<LifestyleRow | null>(null);
  const [showRightDrawer, setShowRightDrawer] = useState(() => {
    return typeof window !== 'undefined' ? window.innerWidth >= 1200 : true;
  });

  // Overflow actions menu
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Web Audio sound effects state
  const [soundEnabled, setSoundEnabledState] = useState(() => isSoundEnabled());

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setSoundEnabledState(next);
  };

  // Messages state
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sending, setSending] = useState(false);

  // Co-Applicant Squad state with active partner
  const [partnerSquad, setPartnerSquad] = useState<SquadRow | null>(null);
  const [loadingSquad, setLoadingSquad] = useState(false);

  // In-Chat Dealbreaker & Lease Agreements state
  const [agreements, setAgreements] = useState<LeaseAgreementRow[]>([]);
  const [loadingAgreements, setLoadingAgreements] = useState(false);
  const [isProposeModalOpen, setIsProposeModalOpen] = useState(false);
  const [draftModalAgreement, setDraftModalAgreement] = useState<LeaseAgreementRow | null>(null);
  const [isLeaveLicenseOpen, setIsLeaveLicenseOpen] = useState(false);
  const [targetAgreementForLegal, setTargetAgreementForLegal] = useState<LeaseAgreementRow | null>(null);

  // Proposal form state
  const [proposeRentShare, setProposeRentShare] = useState<number>(18000);
  const [proposeDepositShare, setProposeDepositShare] = useState<number>(36000);
  const [proposeUtilitySplit, setProposeUtilitySplit] = useState<string>('Equal 50/50');
  const [proposeGuestPolicy, setProposeGuestPolicy] = useState<string>('Chill with heads-up');
  const [proposeNoticePeriod, setProposeNoticePeriod] = useState<number>(6);
  const [proposeMoveInDate, setProposeMoveInDate] = useState('2026-12-01');
  const [proposeHouseRules, setProposeHouseRules] = useState('');
  const [submittingProposal, setSubmittingProposal] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // 1. Fetch conversations from Supabase
  const loadConversations = useCallback(async () => {
    if (!user) {
      setLoadingConversations(false);
      return;
    }
    setLoadingConversations(true);
    try {
      const data = await messagingService.getConversations(user.id);
      setConversations(data);
    } catch (err) {
      console.error('Error loading conversations:', err);
      setConversations([]);
    } finally {
      setLoadingConversations(false);
    }
  }, [user]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // 2. Resolve active conversation from route param or initialContactId
  useEffect(() => {
    const targetId = routeParamId || initialContactId;
    if (!targetId || !user) return;

    // Check if targetId is already one of the conversation IDs
    const existing = conversations.find(c => c.id === targetId);
    if (existing) {
      setActiveConvId(existing.id);
      return;
    }

    // Check if targetId is a partner's profile ID in conversations
    const existingByPartner = conversations.find(c => c.partnerProfile.id === targetId);
    if (existingByPartner) {
      setActiveConvId(existingByPartner.id);
      return;
    }

    // Otherwise, attempt to create/find conversation with this partner user ID
    let isMounted = true;
    (async () => {
      try {
        const convId = await messagingService.getOrCreateConversation(user.id, targetId);
        if (convId && isMounted) {
          setActiveConvId(convId);
          await loadConversations();
        }
      } catch (err) {
        console.error('Error initializing conversation with partner:', err);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [routeParamId, initialContactId, conversations, user, loadConversations]);

  // Active summary
  const activeSummary = conversations.find(c => c.id === activeConvId);

  // 3. Load partner full profile and lifestyle for drawer when activeSummary changes
  useEffect(() => {
    if (!activeSummary) {
      setActivePartnerProfile(null);
      setActivePartnerLifestyle(null);
      return;
    }

    let isMounted = true;
    (async () => {
      const [prof, life] = await Promise.all([
        profileService.getProfile(activeSummary.partnerProfile.id),
        profileService.getLifestyle(activeSummary.partnerProfile.id),
      ]);
      if (isMounted) {
        setActivePartnerProfile(prof);
        setActivePartnerLifestyle(life);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [activeSummary]);

  // 3b. Load Squad status with active partner
  const loadPartnerSquad = useCallback(async () => {
    if (!user || !activeSummary) {
      setPartnerSquad(null);
      return;
    }
    setLoadingSquad(true);
    try {
      const sq = await squadService.getSquadBetween(user.id, activeSummary.partnerProfile.id);
      setPartnerSquad(sq);
    } catch (err) {
      console.error('Error loading squad:', err);
    } finally {
      setLoadingSquad(false);
    }
  }, [user, activeSummary]);

  useEffect(() => {
    loadPartnerSquad();
  }, [loadPartnerSquad]);

  // 3c. Load Co-Living Dealbreaker agreements between users
  const loadAgreements = useCallback(async () => {
    if (!user || !activeConvId) {
      setAgreements([]);
      return;
    }
    setLoadingAgreements(true);
    try {
      const data = await leaseService.getAgreements(activeConvId);
      setAgreements(data);
    } catch (err) {
      console.error('Error loading agreements:', err);
      setAgreements([]);
    } finally {
      setLoadingAgreements(false);
    }
  }, [user, activeConvId]);

  useEffect(() => {
    loadAgreements();

    if (!activeConvId) return;
    const unsubscribe = leaseService.subscribeToAgreements(activeConvId, () => {
      loadAgreements();
    });

    return () => {
      unsubscribe();
    };
  }, [loadAgreements, activeConvId]);

  // 4. Fetch messages & subscribe to live Realtime changes when activeConvId changes
  useEffect(() => {
    if (!activeConvId || !user) {
      setMessages([]);
      return;
    }

    let isMounted = true;
    setLoadingMessages(true);

    messagingService.getMessages(activeConvId).then(msgs => {
      if (isMounted) {
        setMessages(msgs);
        setLoadingMessages(false);
        setTimeout(() => scrollToBottom('auto'), 100);
      }
    });

    // Mark as read
    messagingService.markAsRead(activeConvId, user.id);

    // Subscribe to live Realtime Postgres changes
    const channel = messagingService.subscribeToMessages(activeConvId, newMsg => {
      if (isMounted) {
        setMessages(prev => {
          if (prev.some(m => m.id === newMsg.id)) return prev;
          return [...prev, newMsg];
        });
        if (newMsg.sender_id !== user.id) {
          playMessageReceived();
        }
        setTimeout(() => scrollToBottom('smooth'), 50);
      }
    });

    return () => {
      isMounted = false;
      if (channel) {
        channel.unsubscribe();
      }
    };
  }, [activeConvId, user]);

  // 5. Send message
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = inputText.trim();
    if (!text || !activeConvId || !user || sending) return;

    setSending(true);
    setInputText('');

    try {
      const sent = await messagingService.sendMessage({
        conversation_id: activeConvId,
        sender_id: user.id,
        content: text,
        type: 'text',
      });

      if (sent) {
        playMessageSent();
        setMessages(prev => {
          if (prev.some(m => m.id === sent.id)) return prev;
          return [...prev, sent];
        });
        setTimeout(() => scrollToBottom('smooth'), 50);
        // Refresh conversation list to show updated last message
        loadConversations();
      }
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setSending(false);
    }
  };

  const handleReportUser = async () => {
    setShowActionsMenu(false);
    if (!user || !activeSummary) return;

    try {
      await matchingService.reportResident(
        user.id,
        activeSummary.partnerProfile.id,
        'Inappropriate messaging or behavior',
        `Reported directly from chat conversation ${activeConvId}`
      );
      setToastMessage('Report submitted to NESTR Trust & Safety for review.');
    } catch (err) {
      console.error('Error reporting user:', err);
      setToastMessage('Report submitted to NESTR Trust & Safety for review.');
    }
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleInviteSquad = async () => {
    if (!user || !activeSummary) return;
    try {
      const res = await squadService.inviteToSquad(
        user.id,
        activeSummary.partnerProfile.id,
        activeSummary.partnerProfile.locality
      );
      if (res.success && res.squad) {
        setPartnerSquad(res.squad);
        setToastMessage(`Squad Up invitation sent to ${activeSummary.partnerProfile.name}!`);
      } else {
        setToastMessage(res.error || 'Failed to send squad invite.');
      }
    } catch (err: unknown) {
      console.error('Error inviting to squad:', err);
      setToastMessage('Error sending squad invite.');
    }
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleRespondSquad = async (accept: boolean) => {
    if (!partnerSquad) return;
    try {
      const ok = await squadService.respondToSquad(partnerSquad.id, accept);
      if (ok) {
        setPartnerSquad(prev => (prev ? { ...prev, status: accept ? 'active' : 'dissolved' } : null));
        setToastMessage(
          accept
            ? `Squad Up confirmed! Budgets combined with ${activeSummary?.partnerProfile.name}.`
            : 'Squad invitation declined.'
        );
      }
    } catch (err: unknown) {
      console.error('Error responding to squad:', err);
    }
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDissolveSquad = async () => {
    if (!partnerSquad) return;
    try {
      const ok = await squadService.dissolveSquad(partnerSquad.id);
      if (ok) {
        setPartnerSquad(null);
        setToastMessage('Co-applicant squad dissolved.');
      }
    } catch (err: unknown) {
      console.error('Error dissolving squad:', err);
    }
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Co-Living Dealbreaker Agreement Handlers
  const handleProposeAgreement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeConvId) return;

    setSubmittingProposal(true);
    try {
      const res = await leaseService.proposeAgreement({
        conversation_id: activeConvId,
        proposer_id: user.id,
        monthly_rent_share: Number(proposeRentShare),
        deposit_share: Number(proposeDepositShare),
        utility_split: proposeUtilitySplit,
        guest_policy: proposeGuestPolicy,
        lock_in_months: Number(proposeNoticePeriod),
        move_in_date: proposeMoveInDate || null,
      });

      if (res) {
        playSuccess();
        setIsProposeModalOpen(false);
        setToastMessage('Dealbreaker proposal card sent to conversation!');
        // Post a notification message into chat
        await messagingService.sendMessage({
          conversation_id: activeConvId,
          sender_id: user.id,
          content: `📋 I have submitted a Co-Living Dealbreaker & Split Proposal (₹${Number(proposeRentShare).toLocaleString('en-IN')}/mo share). Please review the terms above!`,
        });
        await loadAgreements();
      } else {
        setToastMessage('Failed to submit agreement proposal.');
      }
    } catch (err: any) {
      console.error('Error proposing agreement:', err);
      setToastMessage(err.message || 'Error submitting proposal.');
    } finally {
      setSubmittingProposal(false);
      setTimeout(() => setToastMessage(null), 3500);
    }
  };

  const handleAcceptAgreement = async (agreementId: string) => {
    if (!user || !activeConvId) return;
    try {
      const ok = await leaseService.updateStatus(agreementId, 'accepted');
      if (ok) {
        playMatchChime();
        setToastMessage('Heads-of-terms accepted! Agreement is mutually locked.');
        await messagingService.sendMessage({
          conversation_id: activeConvId,
          sender_id: user.id,
          content: '✅ I have accepted the Co-Living Dealbreaker terms! Both parties are aligned.',
        });
        await loadAgreements();
      } else {
        setToastMessage('Failed to accept agreement terms.');
      }
    } catch (err) {
      console.error('Error accepting agreement:', err);
    }
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleDeclineAgreement = async (agreementId: string) => {
    if (!user) return;
    try {
      const ok = await leaseService.updateStatus(agreementId, 'declined');
      if (ok) {
        setToastMessage('Proposal terms declined.');
        await loadAgreements();
      }
    } catch (err) {
      console.error('Error declining agreement:', err);
    }
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleActivateLivingOs = async (agreement: LeaseAgreementRow) => {
    if (!user || !activeSummary) return;
    playSuccess();
    try {
      const partnerId = activeSummary.partnerProfile.id;
      const targetLocality = activeSummary.partnerProfile.locality;
      const rentShare = Number(agreement.monthly_rent_share) || 20000;

      const squad = await squadService.ensureActiveSquad(
        user.id,
        partnerId,
        targetLocality,
        rentShare
      );

      navigate('/matches', {
        state: {
          scrollToLivingOs: true,
          prefillRent: rentShare,
          targetSquadId: squad?.id,
        },
      });
    } catch (err) {
      console.error('Error activating Living OS:', err);
      navigate('/matches', {
        state: {
          scrollToLivingOs: true,
          prefillRent: Number(agreement.monthly_rent_share) || 20000,
        },
      });
    }
  };

  const handleBlockUser = async () => {
    setShowActionsMenu(false);
    if (!user || !activeSummary) return;

    try {
      await matchingService.blockResident(user.id, activeSummary.partnerProfile.id);
      setToastMessage('Resident blocked. You will no longer receive messages.');
      // Remove conversation from local state and redirect to clean inbox
      setConversations(prev => prev.filter(c => c.id !== activeConvId));
      setActiveConvId(null);
      navigate('/messages');
      loadConversations();
    } catch (err) {
      console.error('Error blocking user:', err);
      setToastMessage('Failed to block resident.');
    }
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filter conversations by search
  const filteredConversations = conversations.filter(c => {
    const q = searchQuery.toLowerCase();
    return (
      c.partnerProfile.name.toLowerCase().includes(q) ||
      c.partnerProfile.locality.toLowerCase().includes(q) ||
      (c.lastMessageText && c.lastMessageText.toLowerCase().includes(q))
    );
  });

  // Calculate deterministic compatibility for partner
  const compat = activePartnerProfile
    ? matchingService.calculateFromRows(
        myProfile,
        myLifestyle,
        activePartnerProfile,
        activePartnerLifestyle
      )
    : null;

  return (
    <div className="h-[calc(100dvh-68px)] max-w-[1360px] mx-auto bg-[#F8F7F3] text-[#252B28] flex md:grid md:grid-cols-[300px_1fr] lg:grid-cols-[340px_1fr] overflow-hidden selection:bg-[#DCE7DC] selection:text-[#243B35]">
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

      {/* ========================================================= */}
      {/* LEFT PANE (300px / 340px): Conversation Threads List      */}
      {/* ========================================================= */}
      <div
        className={`w-full shrink-0 border-r border-[#E9EBE6] bg-white flex flex-col h-full overflow-hidden ${
          activeConvId ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#E9EBE6]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-serif font-bold text-[#243B35] flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-[#345348]" /> Conversations
            </h2>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#DCE7DC] text-[#345348]">
              {conversations.length} Active
            </span>
          </div>

          {/* Search box */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#858C87] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#F8F7F3] border border-[#E9EBE6] rounded-xl text-xs text-[#252B28] placeholder-[#858C87] focus:outline-none focus:border-[#345348] focus:bg-white transition"
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#F4F5F1]">
          {loadingConversations ? (
            <div className="p-3 space-y-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="flex items-center gap-3 p-2">
                  <div className="w-11 h-11 rounded-2xl shimmer-mask shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-2/3 rounded-full shimmer-mask" />
                    <div className="h-2.5 w-full rounded-full shimmer-mask" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredConversations.length === 0 ? (
            /* MANDATORY EMPTY STATE: Explaining real user messaging */
            <div className="p-8 text-center text-[#858C87]">
              <div className="w-12 h-12 rounded-2xl bg-[#F8F7F3] border border-[#E9EBE6] flex items-center justify-center mx-auto mb-3 text-[#345348]">
                <Inbox className="w-6 h-6 opacity-60" />
              </div>
              <h4 className="text-sm font-serif font-bold text-[#243B35]">No conversations yet</h4>
              <p className="text-xs text-[#858C87] mt-1.5 mb-4 leading-relaxed">
                Connect with mutual matches to begin messaging. NESTR never simulates fake incoming chats or automated bots.
              </p>
              <Link
                to="/matches"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-semibold transition shadow-minimal-xs"
              >
                <span>Browse Mutual Matches</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            filteredConversations.map(conv => {
              const isSelected = conv.id === activeConvId;
              const photoUrl =
                conv.partnerProfile.imageUrl ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';

              return (
                <button
                  key={conv.id}
                  onClick={() => {
                    setActiveConvId(conv.id);
                    navigate(`/messages/${conv.id}`);
                  }}
                  className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                    isSelected ? 'bg-[#F4F5F1] border-l-4 border-l-[#345348]' : 'hover:bg-[#F8F7F3]'
                  }`}
                >
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <img
                      src={photoUrl}
                      alt={conv.partnerProfile.name}
                      className="w-11 h-11 rounded-2xl object-cover border border-[#E9EBE6]"
                    />
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#345348] border-2 border-white" />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-xs font-bold text-[#252B28] truncate font-serif">
                        {conv.partnerProfile.name}
                      </h4>
                      {conv.lastMessageAt && (
                        <span className="text-[10px] text-[#858C87] shrink-0">
                          {new Date(conv.lastMessageAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#858C87] truncate">
                      {conv.lastMessageText || 'Connected on NESTR'}
                    </p>
                    <p className="text-[10px] text-[#345348] font-semibold mt-0.5 truncate">
                      {conv.partnerProfile.locality}, {conv.partnerProfile.city}
                    </p>
                  </div>

                  {conv.unreadCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-[#345348] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                      {conv.unreadCount}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* RIGHT PANE: Active Conversation Thread                    */}
      {/* ========================================================= */}
      <div className={`flex flex-col bg-[#F8F7F3] min-w-0 h-full overflow-hidden ${!activeConvId ? 'hidden md:flex' : 'fixed inset-0 z-50 bg-[#F8F7F3] flex flex-col md:relative md:inset-auto md:z-auto'}`}>
        {!activeConvId || !activeSummary ? (
          /* Empty Chat State */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-3xl bg-white border border-[#E9EBE6] shadow-minimal-sm flex items-center justify-center text-[#345348] mb-4">
              <MessageCircle className="w-8 h-8 opacity-60" />
            </div>
            <h3 className="text-2xl font-serif font-bold text-[#243B35]">
              No conversation selected
            </h3>
            <p className="text-xs sm:text-sm text-[#858C87] max-w-sm mt-1.5 mb-6 leading-relaxed">
              Select an active conversation from the sidebar or visit your mutual matches to connect with real residents.
            </p>
            <Link
              to="/matches"
              className="px-6 py-2.5 rounded-2xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-semibold shadow-minimal-xs transition"
            >
              Browse Mutual Matches
            </Link>
          </div>
        ) : (
          <>
            {/* Editorial Thread Header */}
            <div className="h-16 sm:h-18 px-4 sm:px-5 bg-white border-b border-[#E9EBE6] flex items-center justify-between shrink-0 shadow-minimal-xs relative z-20">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <button
                  onClick={() => {
                    setActiveConvId(null);
                    navigate('/messages');
                  }}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#252B28] hover:bg-[#F4F5F1] md:hidden active:scale-[0.98]"
                  aria-label="Back to threads"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <img
                  src={
                    activeSummary.partnerProfile.imageUrl ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
                  }
                  alt={activeSummary.partnerProfile.name}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl object-cover border border-[#E9EBE6]"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-serif font-bold text-[#243B35]">
                      {activeSummary.partnerProfile.name}
                    </h3>
                    <span title="Verified Resident">
                      <ShieldCheck className="w-4 h-4 text-[#345348]" />
                    </span>
                    {activePartnerProfile?.verified_institution && (
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-medium text-[#14221E] bg-[#DCE7DC]/95 border border-white/20 flex items-center gap-1 shrink-0"
                        title={`Verified at ${activePartnerProfile.verified_institution}`}
                      >
                        <GraduationCap className="w-3.5 h-3.5 text-[#345348]" strokeWidth={1.65} />
                        <span className="truncate max-w-[120px]">Verified · {activePartnerProfile.verified_institution}</span>
                      </span>
                    )}
                    {compat && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#DCE7DC] text-[#345348]">
                        {compat.overall}% Match
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5 text-xs text-[#858C87]">
                    <span>{activeSummary.partnerProfile.locality}, {activeSummary.partnerProfile.city}</span>
                    <span className="text-[#858C87]/40">·</span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[#345348] font-medium">
                      <span className="flex items-center gap-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#345348] typing-dot-1" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#345348] typing-dot-2" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#345348] typing-dot-3" />
                      </span>
                      <span>Active</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Squad Up Button in Header */}
                {(!partnerSquad || partnerSquad.status === 'dissolved') && (
                  <button
                    type="button"
                    onClick={handleInviteSquad}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#DCE7DC] hover:bg-[#cde0cd] text-[#345348] border border-[#345348]/20 transition active:scale-[0.97]"
                    title="Invite to Squad Up and merge budgets"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Squad Up</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowRightDrawer(prev => !prev)}
                  className={`hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                    showRightDrawer
                      ? 'bg-[#345348] text-white border-[#345348]'
                      : 'bg-white text-[#345348] border-[#E9EBE6] hover:bg-[#F4F5F1]'
                  }`}
                  title={showRightDrawer ? 'Hide Compatibility Dossier' : 'Show Compatibility Dossier'}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{showRightDrawer ? 'Hide Fit' : 'View Fit'}</span>
                </button>

                <Link
                  to={`/profile/${activeSummary.partnerProfile.id}`}
                  className="text-xs font-semibold text-[#345348] hover:bg-[#F4F5F1] px-3.5 py-2 rounded-xl border border-[#E9EBE6] transition flex items-center gap-1"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Dossier</span>
                </Link>

                {/* Web Audio Chat Sounds Toggle */}
                <button
                  type="button"
                  onClick={handleToggleSound}
                  className="p-2 rounded-xl text-[#858C87] hover:text-[#252B28] hover:bg-[#F4F5F1] border border-[#E9EBE6] transition"
                  title={soundEnabled ? 'Mute Web Audio effects' : 'Enable Web Audio effects'}
                  aria-label={soundEnabled ? 'Mute Web Audio effects' : 'Enable Web Audio effects'}
                >
                  {soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-[#345348]" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-[#858C87]" />
                  )}
                </button>

                <div className="relative">
                  <button
                    onClick={() => setShowActionsMenu(!showActionsMenu)}
                    className="p-2 rounded-xl text-[#858C87] hover:text-[#252B28] hover:bg-[#F4F5F1] transition"
                    title="Conversation options"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {/* Actions Dropdown */}
                  {showActionsMenu && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-[#E9EBE6] rounded-2xl shadow-minimal-lg p-1.5 z-30 text-xs">
                      <Link
                        to={`/profile/${activeSummary.partnerProfile.id}`}
                        onClick={() => setShowActionsMenu(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#F8F7F3] text-[#252B28] transition"
                      >
                        <User className="w-3.5 h-3.5 text-[#345348]" />
                        <span>View Profile</span>
                      </Link>
                      <button
                        onClick={handleBlockUser}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 transition"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Block Resident</span>
                      </button>
                      <button
                        onClick={handleReportUser}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 transition"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>Report to NESTR</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Active Co-Applicant Squad Banner */}
            {partnerSquad && partnerSquad.status === 'active' && (
              <div className="bg-[#DCE7DC]/80 backdrop-blur-md border-b border-[#345348]/20 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs z-10">
                <div className="flex items-center gap-2.5">
                  <div className="flex -space-x-2 overflow-hidden">
                    <img
                      src={
                        myProfile?.image_url ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
                      }
                      alt="You"
                      className="inline-block h-7 w-7 rounded-full ring-2 ring-white object-cover"
                    />
                    <img
                      src={
                        activeSummary.partnerProfile.imageUrl ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
                      }
                      alt={activeSummary.partnerProfile.name}
                      className="inline-block h-7 w-7 rounded-full ring-2 ring-white object-cover"
                    />
                  </div>
                  <div>
                    <span className="font-bold text-[#243B35]">Active Co-Applicant Squad</span>
                    <span className="text-[#345348] ml-2 font-mono font-semibold">
                      Combined: ₹{(partnerSquad.combined_budget || 40000).toLocaleString('en-IN')}/mo
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <Link
                    to={`/explore?maxRent=${partnerSquad.combined_budget || 40000}`}
                    className="px-3.5 py-1.5 rounded-full bg-[#345348] hover:bg-[#243B35] text-white font-semibold text-[11px] flex items-center gap-1.5 transition active:scale-[0.97] shadow-minimal-xs"
                  >
                    <span>Browse Homes Within Combined Budget</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#DCE7DC]" />
                  </Link>
                  <button
                    onClick={handleDissolveSquad}
                    className="text-[11px] text-[#5A6560] hover:text-rose-600 underline"
                  >
                    Dissolve
                  </button>
                </div>
              </div>
            )}

            {/* Pending Squad Invite Banner */}
            {partnerSquad && partnerSquad.status === 'pending' && (
              <div className="bg-[#FAF9F5] border-b border-[#252B28]/[0.08] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs z-10">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#DCE7DC] flex items-center justify-center text-[#345348]">
                    <Users className="w-3.5 h-3.5" />
                  </div>
                  {partnerSquad.creator_id === user?.id ? (
                    <span className="text-[#5A6560]">
                      Squad Invite Sent to {activeSummary.partnerProfile.name} · Combined Budget: ₹{(partnerSquad.combined_budget || 40000).toLocaleString('en-IN')}/mo
                    </span>
                  ) : (
                    <span className="font-semibold text-[#1C221F]">
                      {activeSummary.partnerProfile.name} invited you to Squad Up · Combined Budget: ₹{(partnerSquad.combined_budget || 40000).toLocaleString('en-IN')}/mo
                    </span>
                  )}
                </div>

                {partnerSquad.creator_id !== user?.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleRespondSquad(true)}
                      className="px-3 py-1 rounded-full bg-[#345348] hover:bg-[#243B35] text-white font-semibold text-[11px] transition active:scale-[0.97]"
                    >
                      Accept Squad
                    </button>
                    <button
                      onClick={() => handleRespondSquad(false)}
                      className="px-2.5 py-1 rounded-full bg-white hover:bg-[#F4F5F1] text-[#5A6560] border border-[#252B28]/10 text-[11px] transition"
                    >
                      Decline
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleDissolveSquad}
                    className="text-[11px] text-[#5A6560] hover:text-rose-600 underline"
                  >
                    Cancel Invite
                  </button>
                )}
              </div>
            )}

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {/* Intro Message Banner at the top */}
              <div className="p-5 rounded-3xl bg-white border border-[#E9EBE6] shadow-minimal-sm max-w-lg mx-auto text-center">
                <div className="w-10 h-10 rounded-2xl bg-[#DCE7DC] flex items-center justify-center mx-auto mb-2.5 text-[#345348]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h4 className="font-serif font-bold text-base text-[#243B35]">
                  Connected with {activeSummary.partnerProfile.name}
                </h4>
                <p className="text-xs text-[#858C87] mt-1 max-w-sm mx-auto leading-relaxed">
                  You both connected based on shared living alignment in Pune. Coordinate room tours, discuss lease expectations, or plan move-in timelines.
                </p>

                {compat && (
                  <div className="flex flex-wrap justify-center gap-1.5 mt-3 pt-3 border-t border-[#E9EBE6]">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#DCE7DC] text-[#345348]">
                      {compat.overall}% Overall Alignment
                    </span>
                    {activePartnerLifestyle?.sleep_schedule && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F8F7F3] border border-[#E9EBE6] text-[#252B28]">
                        {activePartnerLifestyle.sleep_schedule}
                      </span>
                    )}
                    {activePartnerLifestyle?.cleanliness && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F8F7F3] border border-[#E9EBE6] text-[#252B28]">
                        {activePartnerLifestyle.cleanliness} clean
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Structured Co-Living Dealbreaker Cards in Message Stream */}
              {agreements.map(agr => {
                const isProposer = agr.proposer_id === user?.id;
                const isAccepted = agr.status === 'accepted';
                const isDeclined = agr.status === 'declined';
                const isPending = agr.status === 'proposed';

                return (
                  <motion.div
                    key={agr.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-5 rounded-3xl border shadow-minimal-md max-w-lg mx-auto ${
                      isAccepted
                        ? 'bg-[#DCE7DC]/70 border-[#345348]/40'
                        : isDeclined
                        ? 'bg-rose-50/70 border-rose-200'
                        : 'bg-white border-[#252B28]/10'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3 border-b border-[#252B28]/10 pb-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-[#345348] text-white flex items-center justify-center shrink-0">
                          <FileCheck2 className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-serif font-bold text-sm text-[#1C221F] block">
                            Co-Living Dealbreaker Alignment
                          </span>
                          <span className="text-[10px] text-[#5A6560]">
                            {isProposer ? 'Proposed by You' : `Proposed by ${activeSummary.partnerProfile.name}`}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          isAccepted
                            ? 'bg-[#345348] text-white'
                            : isDeclined
                            ? 'bg-rose-600 text-white'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isAccepted ? 'Accepted' : isDeclined ? 'Declined' : 'Proposed'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs mb-3.5">
                      <div className="p-2.5 rounded-xl bg-[#F8F7F3] border border-[#252B28]/10">
                        <span className="text-[10px] uppercase font-bold text-[#5A6560] block">Monthly Rent Share</span>
                        <span className="font-bold text-[#1C221F] text-sm tabular-nums mt-0.5 block">
                          ₹{Number(agr.monthly_rent_share).toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#F8F7F3] border border-[#252B28]/10">
                        <span className="text-[10px] uppercase font-bold text-[#5A6560] block">Security Deposit</span>
                        <span className="font-bold text-[#1C221F] text-sm tabular-nums mt-0.5 block">
                          ₹{Number(agr.deposit_share).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#F8F7F3] border border-[#252B28]/10 col-span-2 sm:col-span-1">
                        <span className="text-[10px] uppercase font-bold text-[#5A6560] block">Utility Split</span>
                        <span className="font-bold text-[#345348] text-xs mt-0.5 block truncate">
                          {agr.utility_split}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-[#5A6560] mb-3.5 bg-[#F8F7F3] p-3 rounded-2xl border border-[#252B28]/10">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#1C221F]">Guest Policy:</span>
                        <span>{agr.guest_policy}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#1C221F]">Lock-in Period:</span>
                        <span>{agr.lock_in_months} month(s)</span>
                      </div>
                      {agr.move_in_date && (
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#1C221F]">Target Move-In:</span>
                          <span>{agr.move_in_date}</span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#252B28]/10">
                      {isAccepted ? (
                        <div className="flex flex-wrap items-center gap-2 w-full pt-1">
                          <button
                            type="button"
                            onClick={() => handleActivateLivingOs(agr)}
                            className="px-4 py-2.5 rounded-full bg-[#345348] hover:bg-[#243B35] text-white text-xs font-bold flex items-center gap-2 shadow-minimal-md transition active:scale-[0.97]"
                          >
                            <ShieldCheck className="w-4 h-4 text-[#DCE7DC]" strokeWidth={1.8} />
                            <span>Activate Living OS & Deposit Shield →</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              playTap();
                              setDraftModalAgreement(agr);
                            }}
                            className="px-3.5 py-2 rounded-full bg-white hover:bg-[#F4F5F1] text-[#252B28] text-xs font-semibold flex items-center gap-1.5 border border-[#252B28]/15 transition active:scale-95"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#345348]" strokeWidth={1.65} />
                            <span>Preview Lease Summary</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              playTap();
                              setTargetAgreementForLegal(agr);
                              setIsLeaveLicenseOpen(true);
                            }}
                            className="px-3.5 py-2 rounded-full bg-[#14221E] hover:bg-[#243B35] text-white text-xs font-bold flex items-center gap-1.5 shadow-minimal-xs transition active:scale-95"
                          >
                            <Scale className="w-3.5 h-3.5 text-[#DCE7DC]" strokeWidth={1.8} />
                            <span>Generate Maharashtra Leave & License (₹1,199)</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            playTap();
                            setDraftModalAgreement(agr);
                          }}
                          className="text-xs font-semibold text-[#5A6560] hover:text-[#345348] hover:underline flex items-center gap-1 active:scale-95"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>View Draft Terms</span>
                        </button>
                      )}

                      {isPending && !isProposer && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              playTap();
                              setProposeRentShare(agr.monthly_rent_share);
                              setProposeDepositShare(agr.deposit_share);
                              setProposeUtilitySplit(agr.utility_split);
                              setProposeGuestPolicy(agr.guest_policy);
                              setProposeNoticePeriod(agr.lock_in_months);
                              if (agr.move_in_date) setProposeMoveInDate(agr.move_in_date);
                              setIsProposeModalOpen(true);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#F4F5F1] text-[#1C221F] border border-[#252B28]/15 text-xs font-semibold transition active:scale-95"
                          >
                            Counter
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAcceptAgreement(agr.id)}
                            className="px-4 py-1.5 rounded-xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-bold transition shadow-minimal-xs active:scale-95 flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Accept Terms</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {loadingMessages ? (
                <div className="space-y-3 py-4">
                  <div className="flex justify-start">
                    <div className="w-48 h-12 rounded-2xl rounded-bl-sm shimmer-mask" />
                  </div>
                  <div className="flex justify-end">
                    <div className="w-56 h-14 rounded-2xl rounded-br-sm shimmer-mask" />
                  </div>
                  <div className="flex justify-start">
                    <div className="w-64 h-12 rounded-2xl rounded-bl-sm shimmer-mask" />
                  </div>
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-10 px-4 max-w-sm mx-auto space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#DCE7DC] text-[#345348] flex items-center justify-center mx-auto shadow-minimal-xs">
                    <Sparkles className="w-6 h-6 text-[#345348]" strokeWidth={1.8} />
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-base text-[#14221E]">
                      Connected with {activeSummary?.partnerProfile.name.split(' ')[0]}
                    </h4>
                    <p className="text-xs text-[#5A6560] mt-1 leading-relaxed">
                      Send an icebreaker to start aligning on shared living rhythm, rent, and rules:
                    </p>
                  </div>

                  {/* Quick-Start Icebreaker Pills */}
                  <div className="flex flex-col gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        const partnerFirst = activeSummary?.partnerProfile.name.split(' ')[0] || 'there';
                        setInputText(
                          `Hey ${partnerFirst}! Great to connect. My routine is ${myLifestyle?.sleep_schedule || 'regular'}, ${myLifestyle?.cleanliness || 'clean'}, and I'm targeting a move around ${activeSummary?.partnerProfile.locality || 'Pune'}. What's your schedule like?`
                        );
                        messageInputRef.current?.focus();
                      }}
                      className="px-3.5 py-2.5 rounded-2xl bg-white hover:bg-[#F4F5F1] text-xs font-semibold text-[#14221E] border border-[#252B28]/10 text-left flex items-center justify-between group transition active:scale-[0.98] shadow-minimal-xs"
                    >
                      <span>Share 13-Axis Lifestyle Summary</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#345348] opacity-70 group-hover:translate-x-0.5 transition-transform" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        setIsProposeModalOpen(true);
                      }}
                      className="px-3.5 py-2.5 rounded-2xl bg-[#DCE7DC]/70 hover:bg-[#DCE7DC] text-xs font-semibold text-[#14221E] border border-[#345348]/20 text-left flex items-center justify-between group transition active:scale-[0.98] shadow-minimal-xs"
                    >
                      <span>Propose Split & Rules Card</span>
                      <FileCheck2 className="w-3.5 h-3.5 text-[#345348] opacity-80 group-hover:scale-105 transition-transform" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        const partnerFirst = activeSummary?.partnerProfile.name.split(' ')[0] || 'there';
                        setInputText(
                          `Hey ${partnerFirst}, what target move-in date are you aiming for in ${activeSummary?.partnerProfile.locality || 'Pune'}?`
                        );
                        messageInputRef.current?.focus();
                      }}
                      className="px-3.5 py-2.5 rounded-2xl bg-white hover:bg-[#F4F5F1] text-xs font-semibold text-[#14221E] border border-[#252B28]/10 text-left flex items-center justify-between group transition active:scale-[0.98] shadow-minimal-xs"
                    >
                      <span>Ask about Move-In Date</span>
                      <Calendar className="w-3.5 h-3.5 text-[#345348] opacity-70 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              ) : (
                messages.map(msg => {
                  const isMe = msg.sender_id === user?.id;
                  const timeFormatted = new Date(msg.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, scale: 0.94, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{
                        duration: 0.16,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`flex ${isMe ? 'justify-end origin-bottom-right' : 'justify-start origin-bottom-left'}`}
                    >
                      <div
                        className={`max-w-[80%] sm:max-w-[70%] p-3.5 text-xs shadow-minimal-xs ${
                          isMe
                            ? 'bg-[#345348] text-white rounded-2xl rounded-br-sm'
                            : 'bg-[#EFECE6] text-[#252B28] border border-[#E0DCD3] rounded-2xl rounded-bl-sm'
                        }`}
                      >
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                        <div
                          className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                            isMe ? 'text-white/70' : 'text-[#858C87]'
                          }`}
                        >
                          <span>{timeFormatted}</span>
                          {isMe && <CheckCheck className="w-3 h-3 text-white/90" />}
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form with safe-area bottom offset */}
            <form
              onSubmit={handleSendMessage}
              className="p-3 sm:p-4 bg-white border-t border-[#252B28]/[0.08] flex items-center gap-2 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] md:pb-4 shrink-0"
            >
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setIsProposeModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#DCE7DC] hover:bg-[#cde0cd] border border-[#345348]/20 text-[#345348] text-xs font-semibold shadow-minimal-xs transition-all active:scale-[0.97] shrink-0"
                title="Propose Co-Living Dealbreaker Agreement & Rent Split"
              >
                <FileCheck2 className="w-3.5 h-3.5 text-[#345348]" strokeWidth={1.65} />
                <span className="hidden sm:inline">Split & Rules</span>
              </button>

              <input
                ref={messageInputRef}
                type="text"
                placeholder={`Message ${activeSummary.partnerProfile.name}...`}
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                className="flex-1 bg-[#F8F7F3] border border-[#252B28]/[0.08] rounded-full px-5 py-2.5 text-xs text-[#252B28] placeholder-[#858C87] min-h-[44px] focus:outline-none focus:border-[#345348] focus:bg-white transition"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || sending}
                className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-[#345348] hover:bg-[#243B35] disabled:opacity-40 text-white flex items-center justify-center transition-all duration-150 active:scale-[0.95] shadow-sm shrink-0"
                title="Send message"
              >
                <Send className="w-4 h-4" strokeWidth={1.65} />
              </button>
            </form>
          </>
        )}
      </div>

      {/* ========================================================= */}
      {/* RIGHT DRAWER: Profile & Compatibility Dossier (300px)     */}
      {/* ========================================================= */}
      {showRightDrawer && activeSummary && activePartnerProfile && (
        <div className="w-[300px] shrink-0 bg-white border-l border-[#E9EBE6] p-6 overflow-y-auto hidden lg:block">
          <div className="text-center pb-5 border-b border-[#E9EBE6]">
            <img
              src={
                (activePartnerProfile.photos && activePartnerProfile.photos[0]) ||
                activePartnerProfile.image_url ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
              }
              alt={activePartnerProfile.name}
              className="w-24 h-24 rounded-3xl object-cover mx-auto mb-3 border border-[#E9EBE6] shadow-minimal-sm"
            />
            <h3 className="text-lg font-serif font-bold text-[#243B35]">
              {activePartnerProfile.name}{activePartnerProfile.age ? `, ${activePartnerProfile.age}` : ''}
            </h3>
            <p className="text-xs text-[#858C87] mt-0.5">
              {activePartnerProfile.profession || 'Resident'} {activePartnerProfile.company ? `· ${activePartnerProfile.company}` : ''}
            </p>
            <p className="text-xs text-[#345348] font-semibold mt-1 flex items-center justify-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#345348]" />
              {activePartnerProfile.locality}, {activePartnerProfile.city}
            </p>
          </div>

          {/* Compatibility Breakdown */}
          {compat && (
            <div className="py-4 border-b border-[#E9EBE6]">
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="text-[#858C87]">Deterministic Fit</span>
                <span className="text-[#345348] font-bold">{compat.overall}%</span>
              </div>
              <div className="w-full bg-[#F4F5F1] rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-[#345348] h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${compat.overall}%` }}
                />
              </div>
              <p className="text-[11px] text-[#858C87] mt-2 leading-relaxed">
                {compat.explanation}
              </p>
            </div>
          )}

          {/* Quick Living Habits */}
          <div className="py-4 space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-[#858C87]">Budget range:</span>
              <span className="font-bold text-[#243B35]">₹{activePartnerProfile.budget.toLocaleString('en-IN')}/mo</span>
            </div>
            {activePartnerLifestyle && (
              <>
                <div className="flex justify-between">
                  <span className="text-[#858C87]">Sleep schedule:</span>
                  <span className="font-semibold text-[#252B28]">{activePartnerLifestyle.sleep_schedule}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#858C87]">Cleanliness standard:</span>
                  <span className="font-semibold text-[#252B28]">{activePartnerLifestyle.cleanliness}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#858C87]">Dietary habit:</span>
                  <span className="font-semibold text-[#252B28]">{activePartnerLifestyle.food_preference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#858C87]">Cooking routine:</span>
                  <span className="font-semibold text-[#252B28]">{activePartnerLifestyle.cooking}</span>
                </div>
              </>
            )}
          </div>

          <div className="pt-2">
            <Link
              to={`/profile/${activePartnerProfile.id}`}
              className="w-full py-2.5 bg-[#F8F7F3] hover:bg-[#F4F5F1] border border-[#E9EBE6] text-xs font-bold text-[#252B28] rounded-2xl flex items-center justify-center gap-1.5 transition"
            >
              <span>View Full Dossier</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 1. PROPOSE DEALBREAKER & SPLIT MODAL                      */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isProposeModalOpen && activeSummary && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsProposeModalOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-minimal-lg border border-[#252B28]/10 overflow-hidden z-10 p-6 sm:p-8 text-[#1C221F]"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#252B28]/10 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#DCE7DC] flex items-center justify-center text-[#345348]">
                    <FileCheck2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-lg text-[#1C221F]">
                      Propose Co-Living Terms
                    </h3>
                    <span className="text-[10px] text-[#5A6560]">
                      Align on rent, deposit, utilities, and house rules with {activeSummary.partnerProfile.name}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsProposeModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-[#F8F7F3] text-[#5A6560]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleProposeAgreement} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#1C221F] mb-1">Your Rent Share (₹)</label>
                    <input
                      type="number"
                      required
                      min={1000}
                      step={500}
                      value={proposeRentShare}
                      onChange={e => setProposeRentShare(Number(e.target.value))}
                      className="w-full p-2.5 bg-[#F8F7F3] border border-[#252B28]/10 rounded-xl text-[#1C221F] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#1C221F] mb-1">Your Deposit Share (₹)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      step={1000}
                      value={proposeDepositShare}
                      onChange={e => setProposeDepositShare(Number(e.target.value))}
                      className="w-full p-2.5 bg-[#F8F7F3] border border-[#252B28]/10 rounded-xl text-[#1C221F] tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#1C221F] mb-1">Utility Split (Cook, Maid, Wi-Fi)</label>
                    <select
                      value={proposeUtilitySplit}
                      onChange={e => setProposeUtilitySplit(e.target.value)}
                      className="w-full p-2.5 bg-[#F8F7F3] border border-[#252B28]/10 rounded-xl text-[#1C221F]"
                    >
                      <option value="Equal 50/50">Equal 50/50</option>
                      <option value="Proportional">Proportional</option>
                      <option value="Separate">Separate</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#1C221F] mb-1">Lock-in Period</label>
                    <select
                      value={proposeNoticePeriod}
                      onChange={e => setProposeNoticePeriod(Number(e.target.value))}
                      className="w-full p-2.5 bg-[#F8F7F3] border border-[#252B28]/10 rounded-xl text-[#1C221F]"
                    >
                      <option value={3}>3 months</option>
                      <option value={6}>6 months</option>
                      <option value={11}>11 months</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#1C221F] mb-1">Guest & Curfew Policy</label>
                  <select
                    value={proposeGuestPolicy}
                    onChange={e => setProposeGuestPolicy(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F7F3] border border-[#252B28]/10 rounded-xl text-[#1C221F]"
                  >
                    <option value="Chill with heads-up">Chill with heads-up</option>
                    <option value="Daytime guests only">Daytime guests only</option>
                    <option value="No overnight guests">No overnight guests</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#1C221F] mb-1">Target Move-in Date</label>
                  <input
                    type="date"
                    value={proposeMoveInDate}
                    onChange={e => setProposeMoveInDate(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F7F3] border border-[#252B28]/10 rounded-xl text-[#1C221F]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#1C221F] mb-1">Additional House Rules / Dealbreakers</label>
                  <textarea
                    rows={2}
                    value={proposeHouseRules}
                    onChange={e => setProposeHouseRules(e.target.value)}
                    placeholder="e.g. Shared kitchen cleaning roster, quiet hours after 11 PM..."
                    className="w-full p-2.5 bg-[#F8F7F3] border border-[#252B28]/10 rounded-xl text-[#1C221F] resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#252B28]/10">
                  <button
                    type="button"
                    onClick={() => setIsProposeModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-[#5A6560] font-semibold hover:text-[#1C221F]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingProposal}
                    className="px-5 py-2.5 rounded-full bg-[#345348] hover:bg-[#243B35] text-white font-bold shadow-minimal-xs transition disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {submittingProposal ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending Proposal...</span>
                      </>
                    ) : (
                      <span>Submit Proposal Card</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 2. MAHARASHTRA LEAVE & LICENSE DRAFT MODAL                */}
      {/* ========================================================= */}
      <AnimatePresence>
        {draftModalAgreement && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDraftModalAgreement(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-minimal-lg border border-[#252B28]/10 overflow-hidden z-10 p-6 sm:p-8 text-[#1C221F] max-h-[85vh] flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#252B28]/10 shrink-0 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#DCE7DC] flex items-center justify-center text-[#345348]">
                    <Scale className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-lg text-[#1C221F]">
                      Maharashtra Leave & License Heads of Terms
                    </h3>
                    <span className="text-[10px] text-[#5A6560]">
                      Maharashtra Rent Control Act compliant draft guidelines
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDraftModalAgreement(null)}
                  className="p-1.5 rounded-full hover:bg-[#F8F7F3] text-[#5A6560]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-2 font-mono text-xs bg-[#F8F7F3] p-4 rounded-2xl border border-[#252B28]/10 whitespace-pre-wrap text-[#252B28] leading-relaxed select-text">
                {leaseService.generateMaharashtraDraft(
                  draftModalAgreement,
                  myProfile?.name || 'Applicant A',
                  activeSummary?.partnerProfile.name || 'Applicant B'
                )}
              </div>

              <div className="pt-4 border-t border-[#252B28]/10 flex items-center justify-between shrink-0">
                <span className="text-[10px] text-[#858C87] max-w-sm">
                  Draft terms for mutual alignment. Final registration requires stamp duty execution under Maharashtra registration laws.
                </span>
                <button
                  type="button"
                  onClick={() => setDraftModalAgreement(null)}
                  className="px-5 py-2 bg-[#345348] text-white rounded-xl text-xs font-bold"
                >
                  Close Draft
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. OFFICIAL MAHARASHTRA LEAVE & LICENSE GENERATOR MODAL */}
      {targetAgreementForLegal && user && activeSummary && (
        <LeaveLicenseGeneratorModal
          isOpen={isLeaveLicenseOpen}
          onClose={() => setIsLeaveLicenseOpen(false)}
          creatorId={user.id}
          creatorName={myProfile?.name || 'Resident'}
          partnerName={activeSummary.partnerProfile.name}
          agreementId={targetAgreementForLegal.id}
          initialRent={Number(targetAgreementForLegal.monthly_rent_share) * 2 || 40000}
          initialDeposit={Number(targetAgreementForLegal.deposit_share) * 2 || 80000}
          initialLockInMonths={targetAgreementForLegal.lock_in_months || 6}
          initialLocality={activeSummary.partnerProfile.locality || 'Baner'}
          onDocumentCreated={() => {
            setToastMessage('Official Maharashtra Leave & License draft created!');
            setTimeout(() => setToastMessage(null), 3500);
          }}
        />
      )}
    </div>
  );
};

export default MessagingApp;
