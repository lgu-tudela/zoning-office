import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { fetchStaffProfile, signInStaff, signOutStaff } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setUser(null);
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        const staffProfile = await fetchStaffProfile(session.user.id);
        if (staffProfile && staffProfile.is_active) {
          setUser(session.user);
          setProfile(staffProfile);
        } else {
          await supabase.auth.signOut();
          setUser(null);
          setProfile(null);
        }
      } else {
        setUser(null);
        setProfile(null);
      }
    } catch (err) {
      console.error('Session initialization error:', err);
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
    if (!isSupabaseConfigured || !supabase) return undefined;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setUser(null);
        setProfile(null);
        setLoading(false);
      } else {
        loadSession();
      }
    });

    return () => subscription.unsubscribe();
  }, [loadSession]);

  const signIn = async (email, password) => {
    const res = await signInStaff(email, password);
    setUser(res.user);
    setProfile(res.profile);
    return res;
  };

  const signOut = async () => {
    await signOutStaff();
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated: Boolean(user && profile),
        isAdmin: profile?.role === 'Administrator',
        signIn,
        signOut,
        refreshProfile: loadSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
