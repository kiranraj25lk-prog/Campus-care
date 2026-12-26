import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { clearAllComplaintDrafts } from '../hooks/useComplaintDraft';

const AuthContext = createContext(null);
const API_BASE = import.meta.env.VITE_API_URL || '';

export function normalizeRole(rawRole) {
  if (!rawRole) return null;
  const r = String(rawRole).trim().toLowerCase();
  if (r === 'admin' || r === 'staff') return 'admin';
  if (r === 'student') return 'student';
  return null;
}

export function clearAllAuthAndSessionStorage() {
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

  let { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('id, full_name, role, usn, branch, semester, must_change_password, is_active, created_at')
    .eq('id', authUser.id)
    .maybeSingle();

  // Fallback if optional portal-split columns haven't been migrated in Supabase yet
  if (profileErr && /column|schema cache/i.test(profileErr.message || '')) {
    const basic = await supabase
      .from('profiles')
      .select('id, full_name, role, created_at')
      .eq('id', authUser.id)
      .maybeSingle();
    profile = basic.data;
    profileErr = basic.error;
  }

  if (profileErr || !profile) {
    return null;
  }

  if (profile.is_active === false) {
    return null;
  }

  const normalizedRole = normalizeRole(profile.role);
  if (!normalizedRole) {
    return null;
  }

  const fullName =
    profile.full_name ||
    authUser.user_metadata?.full_name ||
    'User';

  return {
    id: authUser.id,
    email: authUser.email,
    name: fullName,
    full_name: fullName,
    role: normalizedRole,
    usn: profile.usn || '',
    branch: profile.branch || '',
    semester: profile.semester || '',
    must_change_password: Boolean(profile.must_change_password),
    created_at: profile.created_at || authUser.created_at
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

  const loginStudentWithUsn = async (identifier, password) => {
    signingInRef.current = true;
    clearAllAuthAndSessionStorage();
    setUser(null);

    try {
      const cleanId = String(identifier || '').trim();
      let authUser = null;
      let session = null;

      if (cleanId.includes('@')) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanId.toLowerCase(),
          password
        });
        if (error || !data?.user) {
          throw new Error(error?.message || 'Invalid email or password.');
        }
        authUser = data.user;
        session = data.session;
      } else {
        const normalizedUsn = cleanId.toUpperCase();
        const res = await fetch(`${API_BASE}/api/auth/student-login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ usn: normalizedUsn, password })
        });

        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(payload.error || 'Invalid USN or password.');
        }

        const { data: sessionData, error: setErr } = await supabase.auth.setSession({
          access_token: payload.access_token,
          refresh_token: payload.refresh_token
        });

        if (setErr || !sessionData?.user) {
          throw new Error('Invalid USN or password.');
        }
        authUser = sessionData.user;
        session = sessionData.session;
      }

      const mergedUser = await buildUserWithProfile(authUser);
      if (!mergedUser || mergedUser.role !== 'student') {
        await supabase.auth.signOut();
        setUser(null);
        throw new Error('This account is not a student account. Please use the admin login.');
      }

      setUser(mergedUser);
      return { user: mergedUser, session };
    } finally {
      signingInRef.current = false;
    }
  };

  const loginAdminWithGmail = async (email, password) => {
    signingInRef.current = true;
    clearAllAuthAndSessionStorage();
    setUser(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: String(email || '').trim().toLowerCase(),
        password
      });

      if (error || !data?.user) {
        throw new Error(error?.message || 'Invalid Gmail or password.');
      }

      const mergedUser = await buildUserWithProfile(data.user);
      if (!mergedUser || mergedUser.role !== 'admin') {
        await supabase.auth.signOut();
        setUser(null);
        throw new Error('This account does not have administrator access.');
      }

      setUser(mergedUser);
      return { user: mergedUser, session: data.session };
    } finally {
      signingInRef.current = false;
    }
  };

  const registerStudent = async ({ name, usn, email, branch, semester, password }) => {
    clearAllAuthAndSessionStorage();
    const { data, error } = await supabase.auth.signUp({
      email: String(email || '').trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: String(name || '').trim(),
          usn: String(usn || '').trim().toUpperCase(),
          branch: String(branch || '').trim(),
          semester: String(semester || '').trim()
        }
      }
    });
    if (error) throw new Error(error.message);

    let mergedUser = null;
    if (data.session?.user) {
      mergedUser = await buildUserWithProfile(data.session.user);
      setUser(mergedUser);
    }
    return { user: mergedUser, session: data.session };
  };

  const registerAdmin = async ({ name, email, division, designation, password }) => {
    signingInRef.current = true;
    clearAllAuthAndSessionStorage();
    setUser(null);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: String(email || '').trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: String(name || '').trim(),
            division: String(division || '').trim(),
            designation: String(designation || '').trim(),
            requested_role: 'admin'
          }
        }
      });
      if (error) throw new Error(error.message);

      let mergedUser = null;
      if (data.session?.user) {
        mergedUser = await buildUserWithProfile(data.session.user);
        if (mergedUser?.role === 'admin') {
          setUser(mergedUser);
        } else {
          await supabase.auth.signOut();
          setUser(null);
        }
      }
      return { user: mergedUser, session: data.session };
    } finally {
      signingInRef.current = false;
    }
  };

  const refreshProfile = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const merged = await buildUserWithProfile(session.user);
      setUser(merged);
      return merged;
    }
    return null;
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
    <AuthContext.Provider
      value={{
        user,
        loading,
        loginStudentWithUsn,
        loginAdminWithGmail,
        registerStudent,
        registerAdmin,
        refreshProfile,
        logout,
        updateUser
      }}
    >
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
