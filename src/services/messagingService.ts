import { requestUnreadRefresh } from '../utils/unreadEvents';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { uniqueChannelName } from '../lib/realtime';
import type { Database } from '../types/database.types';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { getCachedOrFetch, invalidateCache } from '../utils/queryCache';

type MessageRow = Database['public']['Tables']['messages']['Row'];
type MessageInsert = Database['public']['Tables']['messages']['Insert'];

export interface ConversationSummary {
  id: string;
  partnerProfile: {
    id: string;
    name: string;
    imageUrl: string | null;
    photos?: string[];
    city: string;
    locality: string;
    profession?: string | null;
    verified_institution?: string | null;
  };
  lastMessageText: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
}

export const messagingService = {
  /**
   * Fetch active conversations for current user from Supabase.
   * Real database queries only — zero fake threads.
   * Cached with stale-while-revalidate for instant (<100ms) inbox switching.
   * Concurrent partner fetching for zero waterfall delay.
   */
  async getConversations(currentUserId: string): Promise<ConversationSummary[]> {
    if (!isSupabaseConfigured || !currentUserId) return [];

    return getCachedOrFetch(`conversations:${currentUserId}`, async () => {
      try {
        // 1. Fetch conversation memberships for current user
        const { data: memberRows, error } = await supabase
          .from('conversation_members')
          .select(`
            conversation_id,
            last_read_at,
            conversations (
              id,
              last_message_text,
              last_message_at
            )
          `)
          .eq('profile_id', currentUserId);

        if (error || !memberRows) return [];

        const summaries: ConversationSummary[] = [];

        // Concurrently fetch partner profiles & unread counts
        await Promise.all(
          memberRows.map(async row => {
            const conv = row.conversations as unknown as {
              id: string;
              last_message_text: string | null;
              last_message_at: string | null;
            } | null;
            if (!conv) return;

            // Fetch partner member's profile
            const { data: partnerMember } = await supabase
              .from('conversation_members')
              .select('profile_id, profiles:public_profiles(id, name, image_url, photos, city, locality, profession, verified_institution)')
              .eq('conversation_id', row.conversation_id)
              .neq('profile_id', currentUserId)
              .maybeSingle();

            if (partnerMember && partnerMember.profiles) {
              const profile = partnerMember.profiles as unknown as {
                id: string;
                name: string;
                image_url: string | null;
                photos?: string[];
                city: string;
                locality: string;
                profession?: string | null;
                verified_institution?: string | null;
              };

              // Count unread messages with slim 'id' selection
              let unreadCount = 0;
              if (row.last_read_at) {
                const { count } = await supabase
                  .from('messages')
                  .select('id', { count: 'exact', head: true })
                  .eq('conversation_id', row.conversation_id)
                  .gt('created_at', row.last_read_at)
                  .neq('sender_id', currentUserId);
                unreadCount = count || 0;
              }

              const primaryImage =
                (profile.photos && profile.photos.length > 0 && profile.photos[0]) ||
                profile.image_url;

              summaries.push({
                id: row.conversation_id,
                partnerProfile: {
                  id: profile.id,
                  name: profile.name,
                  imageUrl: primaryImage,
                  photos: profile.photos,
                  city: profile.city,
                  locality: profile.locality,
                  profession: profile.profession,
                  verified_institution: profile.verified_institution,
                },
                lastMessageText: conv.last_message_text,
                lastMessageAt: conv.last_message_at,
                unreadCount,
              });
            }
          })
        );

        // Sort by latest message descending
        summaries.sort((a, b) => {
          const tA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
          const tB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
          return tB - tA;
        });

        return summaries;
      } catch (err) {
        console.error('Error fetching conversations:', err);
        return [];
      }
    }, 15000);
  },

  /**
   * Finds an existing conversation between two residents or creates a new one.
   */
  async getOrCreateConversation(currentUserId: string, partnerId: string): Promise<string | null> {
    if (!isSupabaseConfigured || !currentUserId || !partnerId) return null;

    try {
      // 1. Check if an active conversation between these two already exists
      const { data: myMemberships } = await supabase
        .from('conversation_members')
        .select('conversation_id')
        .eq('profile_id', currentUserId);

      if (myMemberships && myMemberships.length > 0) {
        const myConvIds = myMemberships.map(m => m.conversation_id);
        const { data: commonMembership } = await supabase
          .from('conversation_members')
          .select('conversation_id')
          .eq('profile_id', partnerId)
          .in('conversation_id', myConvIds)
          .maybeSingle();

        if (commonMembership) {
          return commonMembership.conversation_id;
        }
      }

      // 2. Otherwise create a new conversation
      const { data: newConv, error: convError } = await supabase
        .from('conversations')
        .insert({
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (convError || !newConv) {
        console.error('Failed to create conversation:', convError?.message);
        return null;
      }

      // 3. Add both members
      const { error: membersError } = await supabase
        .from('conversation_members')
        .insert([
          { conversation_id: newConv.id, profile_id: currentUserId },
          { conversation_id: newConv.id, profile_id: partnerId },
        ]);

      if (membersError) {
        console.error('Failed to add conversation members:', membersError.message);
        return null;
      }

      return newConv.id;
    } catch (err) {
      console.error('Error in getOrCreateConversation:', err);
      return null;
    }
  },

  /**
   * Fetch paginated message history from Supabase
   */
  async getMessages(conversationId: string, limit = 50): Promise<MessageRow[]> {
    if (!isSupabaseConfigured || !conversationId) return [];

    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(limit);

    if (error) {
      console.error('Error fetching messages:', error.message);
      return [];
    }
    return data || [];
  },

  /**
   * Send a new message to Supabase
   */
  async sendMessage(message: MessageInsert): Promise<MessageRow | null> {
    if (!isSupabaseConfigured) return null;

    const { data, error } = await supabase
      .from('messages')
      .insert(message)
      .select()
      .single();

    if (error) {
      console.error('Error sending message:', error.message);
      return null;
    }

    // Update conversation last_message
    await supabase
      .from('conversations')
      .update({
        last_message_text: message.content,
        last_message_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', message.conversation_id);

    invalidateCache('conversations:');
    return data;
  },

  /**
   * Mark conversation messages as read
   */
  async markAsRead(conversationId: string, profileId: string): Promise<void> {
    if (!isSupabaseConfigured || !conversationId || !profileId) return;

    await supabase
      .from('conversation_members')
      .update({ last_read_at: new Date().toISOString() })
      .eq('conversation_id', conversationId)
      .eq('profile_id', profileId);

    invalidateCache('conversations:');
    // Badge also updates via realtime on conversation_members; this covers realtime being off.
    requestUnreadRefresh();
  },

  /**
   * Subscribe to Supabase Realtime channel for live incoming messages.
   */
  subscribeToMessages(
    conversationId: string,
    onMessageReceived: (message: MessageRow) => void
  ): RealtimeChannel | null {
    if (!isSupabaseConfigured || !conversationId) return null;

    const channel = supabase
      .channel(uniqueChannelName(`chat:${conversationId}`))
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        payload => {
          onMessageReceived(payload.new as MessageRow);
        }
      )
      .subscribe();

    return channel;
  },
};

export default messagingService;
