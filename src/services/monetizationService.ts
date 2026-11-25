import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type {
  UserPassRow,
  UserPassInsert,
  LeaseDocumentRow,
  LeaseDocumentInsert,
} from '../types/database.types';

// In-memory short-term cache for rapid UI toggling
const passCache = new Map<string, { pass: UserPassRow | null; expires: number }>();

export const monetizationService = {
  /**
   * Fetch active 21-Day Urgency Pass for a specific user
   */
  async getActiveUrgencyPass(userId: string): Promise<UserPassRow | null> {
    if (!isSupabaseConfigured || !userId) return null;

    const cached = passCache.get(userId);
    if (cached && Date.now() < cached.expires) {
      return cached.pass;
    }

    try {
      const nowIso = new Date().toISOString();
      const { data, error } = await supabase
        .from('user_passes')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'active')
        .gt('expires_at', nowIso)
        .order('expires_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('Error fetching active user pass:', error.message);
        return null;
      }

      const pass = data as UserPassRow | null;
      passCache.set(userId, { pass, expires: Date.now() + 15000 });
      return pass;
    } catch (err) {
      console.error('Error in getActiveUrgencyPass:', err);
      return null;
    }
  },

  /**
   * Fast boolean check for whether a user has an active Urgency Pass
   */
  async hasActiveUrgencyPass(userId: string): Promise<boolean> {
    if (!isSupabaseConfigured || !userId) return false;

    try {
      // 1. Try RPC helper first
      const { data, error } = await supabase.rpc('has_active_urgency_pass' as any, {
        p_user_id: userId,
      });

      if (!error && typeof data === 'boolean') {
        return data;
      }

      // 2. Fallback to direct query
      const pass = await this.getActiveUrgencyPass(userId);
      return Boolean(pass);
    } catch {
      return false;
    }
  },

  /**
   * Activate 21-Day Urgency Pass in local sandbox mode (Simulate ₹499 payment)
   */
  async activateUrgencyPassSandbox(
    userId: string
  ): Promise<{ success: boolean; pass?: UserPassRow; error?: string }> {
    if (!isSupabaseConfigured || !userId) {
      return { success: false, error: 'Database is not configured or user is unauthenticated.' };
    }

    try {
      const startsAt = new Date();
      const expiresAt = new Date(startsAt.getTime() + 21 * 24 * 60 * 60 * 1000);

      const newPassData: UserPassInsert = {
        user_id: userId,
        plan_code: 'urgency_21d',
        amount_paid: 499,
        starts_at: startsAt.toISOString(),
        expires_at: expiresAt.toISOString(),
        status: 'active',
        created_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('user_passes')
        .insert(newPassData)
        .select()
        .single();

      if (error) {
        console.error('Error activating user pass in sandbox:', error.message);
        return { success: false, error: error.message };
      }

      const pass = data as UserPassRow;
      passCache.delete(userId);
      return { success: true, pass };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to activate pass.';
      return { success: false, error: msg };
    }
  },

  /**
   * Fetch generated lease documents for a squad or agreement
   */
  async getLeaseDocuments(options: {
    squadId?: string;
    agreementId?: string;
    creatorId?: string;
  }): Promise<LeaseDocumentRow[]> {
    if (!isSupabaseConfigured) return [];

    try {
      let query = supabase.from('lease_documents').select('*');

      if (options.squadId) {
        query = query.eq('squad_id', options.squadId);
      } else if (options.agreementId) {
        query = query.eq('agreement_id', options.agreementId);
      } else if (options.creatorId) {
        query = query.eq('creator_id', options.creatorId);
      }

      const { data, error } = await query.order('generated_at', { ascending: false });
      if (error) {
        console.error('Error fetching lease documents:', error.message);
        return [];
      }

      return (data || []) as LeaseDocumentRow[];
    } catch (err) {
      console.error('Error in getLeaseDocuments:', err);
      return [];
    }
  },

  /**
   * Create Maharashtra Leave & License document in local sandbox mode (Simulate ₹1,199 payment)
   */
  async createLeaseDocumentSandbox(params: {
    agreementId?: string | null;
    squadId?: string | null;
    creatorId: string;
    propertyAddress: string;
    landlordName?: string | null;
    monthlyRent: number;
    securityDeposit: number;
    lockInMonths?: number;
    noticePeriodDays?: number;
  }): Promise<{ success: boolean; document?: LeaseDocumentRow; error?: string }> {
    if (!isSupabaseConfigured || !params.creatorId) {
      return { success: false, error: 'Database is not configured or user is unauthenticated.' };
    }

    try {
      const insertData: LeaseDocumentInsert = {
        agreement_id: params.agreementId || null,
        squad_id: params.squadId || null,
        creator_id: params.creatorId,
        property_address: params.propertyAddress,
        landlord_name: params.landlordName || null,
        monthly_rent: params.monthlyRent,
        security_deposit: params.securityDeposit,
        lock_in_months: params.lockInMonths || 6,
        notice_period_days: params.noticePeriodDays || 30,
        payment_status: 'paid',
        amount_paid: 1199,
        generated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('lease_documents')
        .insert(insertData)
        .select()
        .single();

      if (error) {
        console.error('Error creating lease document in sandbox:', error.message);
        return { success: false, error: error.message };
      }

      return { success: true, document: data as LeaseDocumentRow };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create lease document.';
      return { success: false, error: msg };
    }
  },
};

export default monetizationService;
