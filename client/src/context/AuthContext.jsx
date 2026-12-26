import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { clearAllComplaintDrafts } from '../hooks/useComplaintDraft';

const AuthContext = createContext(null);

export function normalizeRole(rawRole) {
  if (!rawRole) return null;
  const r = String(rawRole).trim().toLowerCase();
  if (r === 'admin' || r === 'staff') return 'admin';
  if (r === 'student') return 'student';
  return null;
}

function clearAllAuthAndSessionStorage() {
  try {
    ['campuscare_token', 'campuscare_user', 'token', 'user'].forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
    const sKeys = Object.keys(sessionStorage);
    for (const k of sKeys) {
      if (k.startsWith('campuscare_chat_')) sessionStorage.removeItem(k);
    }
  } catch {
    // Ignore storage access errors in restricted browsers
  }
  clearAllComplaintDrafts();
}

async function buildUserWithProfile(authUser) {
  if (!authUser) return null;

  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('id, full_name, role, created_at')
    .eq('id', authUser.id)
    .maybeSingle();

  if (profileErr) {
    console.warn('Profile lookup warning:', profileErr.message);
  }

  const fullName =
    profile?.full_name ||
    authUser.user_metadata?.full_name ||
    authUser.email ||
    'User';

  const normalizedRole = normalizeRole(profile?.role) || 'student';

  return {
    id: authUser.id,
    email: authUser.email,
    name: fullName,
    full_name: fullName,
    role: normalizedRole,
    created_at: profile?.created_at || authUser.created_at
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const signingInRef = useRef(false);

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
      if (signingInRef.current) return;
      if (session?.user) {
        setLoading(true);
        setTimeout(async () => {
          try {
            const merged = await buildUserWithProfile(session.user);
            if (active) setUser(merged);
          } catch (err) {
            console.error('Profile sync error:', err);
            if (active) setUser(null);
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

  const login = async (email, password, expectedRole = null) => {
    signingInRef.current = true;
    clearAllAuthAndSessionStorage();

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password
      });

      if (error) {
        throw new Error(error.message);
      }

      const mergedUser = await buildUserWithProfile(data.user);

      // Enforce portal role BEFORE calling setUser() so PublicAuthRoute never redirects to the wrong dashboard
      if (expectedRole === 'admin' && mergedUser.role !== 'admin') {
        await supabase.auth.signOut();
        setUser(null);
        throw new Error(
          `This account (${mergedUser.email}) has role "${mergedUser.role}" in Supabase profiles. To grant Admin access, run in Supabase SQL Editor: UPDATE public.profiles SET role = 'admin' WHERE id = '${mergedUser.id}';`
        );
      }

      if (expectedRole === 'student' && mergedUser.role === 'admin') {
        await supabase.auth.signOut();
        setUser(null);
        throw new Error('This is an Admin account. Please use the Admin Login portal below.');
      }

      setUser(mergedUser);
      return { user: mergedUser, session: data.session };
    } finally {
      signingInRef.current = false;
    }
  };

  const register = async ({ name, email, password }) => {
    clearAllAuthAndSessionStorage();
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
    clearAllAuthAndSessionStorage();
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
