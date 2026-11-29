import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { authService } from '../services/authService';
import { invalidateCache } from '../utils/queryCache';
import {
  profileService,
  type ProfileRow,
  type ProfileUpdate,
  type LifestyleRow,
  type LifestyleUpdate,
} from '../services/profileService';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: ProfileRow | null;
  lifestyle: LifestyleRow | null;
  loading: boolean;
  isConfigured: boolean;
  isOnboarded: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (updates: ProfileUpdate) => Promise<boolean>;
  updateLifestyle: (updates: LifestyleUpdate) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  profile: null,
  lifestyle: null,
  loading: true,
  isConfigured: false,
  isOnboarded: false,
  signOut: async () => {},
  refreshProfile: async () => {},
  updateProfile: async () => false,
  updateLifestyle: async () => false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [lifestyle, setLifestyle] = useState<LifestyleRow | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUserData = async (userId: string, currentUser?: User | null) => {
    if (!isSupabaseConfigured) return;
    try {
      let [fetchedProfile, fetchedLifestyle] = await Promise.all([
        profileService.getOwnProfile(userId),
        profileService.getLifestyle(userId),
      ]);

      // Resilient initialization: if user is authenticated but profile row is missing
      if (!fetchedProfile && currentUser) {
        const metadata = currentUser.user_metadata || {};
        await supabase.from('profiles').insert({
          id: userId,
          email: currentUser.email,
          name: metadata.name || 'Resident',
          city: metadata.city || 'Pune',
          locality: metadata.locality || 'Baner',
          budget: 20000,
          onboarding_completed: false,
        });
        invalidateCache(`profile:${userId}`); // drop the cached null
        fetchedProfile = await profileService.getOwnProfile(userId);
      }

      setProfile(fetchedProfile);
      setLifestyle(fetchedLifestyle);
    } catch (err) {
      console.error('Error loading resident profile:', err);
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    // 1. Check existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!isMounted) return;
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserData(session.user.id, session.user).finally(() => {
          if (isMounted) setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    // 2. Subscribe to auth state updates
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!isMounted) return;
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        await loadUserData(session.user.id, session.user);
      } else {
        setProfile(null);
        setLifestyle(null);
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await authService.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setLifestyle(null);
  };

  const refreshProfile = async () => {
    if (user) {
      await loadUserData(user.id, user);
    }
  };

  const updateProfile = async (updates: ProfileUpdate): Promise<boolean> => {
    if (!user) return false;
    const ok = await profileService.updateProfile(user.id, updates);
    if (ok) {
      await refreshProfile();
    }
    return ok;
  };

  const updateLifestyle = async (updates: LifestyleUpdate): Promise<boolean> => {
    if (!user) return false;
    const ok = await profileService.updateLifestyle(user.id, updates);
    if (ok) {
      await refreshProfile();
    }
    return ok;
  };

  const isOnboarded = Boolean(profile?.onboarding_completed);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        lifestyle,
        loading,
        isConfigured: isSupabaseConfigured,
        isOnboarded,
        signOut,
        refreshProfile,
        updateProfile,
        updateLifestyle,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export default AuthContext;
