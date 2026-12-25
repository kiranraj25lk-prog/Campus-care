import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { clearAllComplaintDrafts } from '../hooks/useComplaintDraft';

const AuthContext = createContext(null);

export function normalizeRole(rawRole) {
  const r = String(rawRole || 'student').trim().toLowerCase();
  return r === 'admin' || r === 'staff' ? 'admin' : 'student';
}

function clearLegacyAuthStorage() {
  try {
    ['campuscare_token', 'campuscare_user', 'token', 'user'].forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
  } catch {
    // Ignore storage access errors in restricted browsers
  }
}

async function buildUserWithProfile(authUser) {
  if (!authUser) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, role, created_at')
    .eq('id', authUser.id)
    .single();

  const fullName =
    profile?.full_name ||
    authUser.user_metadata?.full_name ||
    authUser.email ||
    'User';

  return {
    id: authUser.id,
    email: authUser.email,
    name: fullName,
    full_name: fullName,
    role: normalizeRole(profile?.role),
    created_at: profile?.created_at || authUser.created_at
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function initSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && active) {
          const merged = await buildUserWithProfile(session.user);
          if (active) setUser(merged);
        } else if (active) {
          setUser(null);
        }
      } catch (err) {
        console.error('Error restoring Supabase session:', err);
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    initSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        // Defer profile query outside the auth lock callback to prevent mobile browser deadlocks
        setTimeout(async () => {
          try {
            const merged = await buildUserWithProfile(session.user);
            if (active) setUser(merged);
          } catch (err) {
            console.error('Profile sync error:', err);
          } finally {
            if (active) setLoading(false);
          }
        }, 0);
      } else if (active) {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    clearLegacyAuthStorage();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password
    });

    if (error) {
      throw new Error(error.message);
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role, full_name, created_at')
      .eq('id', data.user.id)
      .single();

    if (profileError) {
      console.warn('Could not read profile role, defaulting to student:', profileError.message);
    }

    const fullName =
      profile?.full_name ||
      data.user.user_metadata?.full_name ||
      data.user.email;

    const mergedUser = {
      id: data.user.id,
      email: data.user.email,
      name: fullName,
      full_name: fullName,
      role: normalizeRole(profile?.role),
      created_at: profile?.created_at || data.user.created_at
    };

    setUser(mergedUser);
    return { user: mergedUser, session: data.session };
  };

  const register = async ({ name, email, password }) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: name.trim()
        }
      }
    });

    if (error) {
      throw new Error(error.message);
    }

    let mergedUser = null;
    if (data.session?.user) {
      mergedUser = await buildUserWithProfile(data.session.user);
      setUser(mergedUser);
    }

    return { user: mergedUser, session: data.session };
  };

  const logout = async () => {
    clearLegacyAuthStorage();
    clearAllComplaintDrafts();
    try {
      const keys = Object.keys(sessionStorage);
      for (const k of keys) {
        if (k.startsWith('campuscare_chat_')) sessionStorage.removeItem(k);
      }
    } catch {
      // Ignore
    }
    await supabase.auth.signOut();
    setUser(null);
  };

  const updateUser = (updated) => {
    setUser((prev) => (prev ? { ...prev, ...updated } : prev));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
