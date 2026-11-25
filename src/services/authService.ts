import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

export interface AuthResponse<T = unknown> {
  data: T | null;
  error: string | null;
}

export const authService = {
  /**
   * Free-tier email and password signup
   */
  async signUp(
    email: string,
    password: string,
    name: string,
    city = 'Pune',
    locality = 'Baner'
  ): Promise<AuthResponse<{ user: User | null; session: Session | null }>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error: 'Supabase credentials are not configured in environment variables.',
      };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            city,
            locality,
          },
        },
      });

      if (error) {
        return { data: null, error: error.message };
      }

      // Initialize profile record stub for new user
      if (data.user) {
        const { error: profileError } = await supabase.from('profiles').upsert(
          {
            id: data.user.id,
            email: data.user.email,
            name,
            city: city || 'Pune',
            locality: locality || 'Baner',
            budget: 20000,
            onboarding_completed: false,
          },
          { onConflict: 'id' }
        );

        if (profileError) {
          console.error('Failed to create profile record:', profileError.message);
        }
      }

      return { data, error: null };
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to register account.',
      };
    }
  },

  /**
   * Free-tier email/password authentication
   */
  async signIn(
    email: string,
    password: string
  ): Promise<AuthResponse<{ user: User; session: Session }>> {
    if (!isSupabaseConfigured) {
      return {
        data: null,
        error: 'Supabase credentials are not configured in environment variables.',
      };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // Return clear, user-friendly error message
        let msg = error.message;
        if (error.message.includes('Invalid login credentials')) {
          msg = 'Incorrect email or password. Please verify your credentials.';
        } else if (error.message.includes('Email not confirmed')) {
          msg = 'Please confirm your email address before signing in.';
        }
        return { data: null, error: msg };
      }

      return { data: { user: data.user, session: data.session }, error: null };
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Invalid credentials.',
      };
    }
  },

  /**
   * Sign out current session
   */
  async signOut(): Promise<AuthResponse<null>> {
    if (!isSupabaseConfigured) return { data: null, error: null };

    try {
      const { error } = await supabase.auth.signOut();
      if (error) return { data: null, error: error.message };
      return { data: null, error: null };
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to sign out.',
      };
    }
  },

  /**
   * Free password recovery email
   */
  async resetPassword(email: string): Promise<AuthResponse<null>> {
    if (!isSupabaseConfigured) return { data: null, error: null };

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login#reset`,
      });
      if (error) return { data: null, error: error.message };
      return { data: null, error: null };
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to send reset email.',
      };
    }
  },

  /**
   * Update password (for password reset completion)
   */
  async updatePassword(newPassword: string): Promise<AuthResponse<null>> {
    if (!isSupabaseConfigured) return { data: null, error: null };

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) return { data: null, error: error.message };
      return { data: null, error: null };
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to update password.',
      };
    }
  },

  /**
   * Get active session
   */
  async getSession(): Promise<Session | null> {
    if (!isSupabaseConfigured) return null;
    const { data } = await supabase.auth.getSession();
    return data.session;
  },

  /**
   * Get active authenticated user
   */
  async getUser(): Promise<User | null> {
    if (!isSupabaseConfigured) return null;
    const { data } = await supabase.auth.getUser();
    return data.user;
  },
};

export default authService;
