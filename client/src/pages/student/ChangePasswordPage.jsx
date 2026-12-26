import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Navbar from '../../components/Navbar';

export default function ChangePasswordPage() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const { user, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (user?.usn && newPassword.toUpperCase() === user.usn.toUpperCase()) {
      setError('Password cannot be the same as your USN.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      const { error: authErr } = await supabase.auth.updateUser({ password: newPassword });
      if (authErr) throw authErr;

      const { error: rpcErr } = await supabase.rpc('complete_password_change');
      if (rpcErr) throw rpcErr;

      await refreshProfile();
      showToast('Password updated! Welcome to CampusCare.', 'success');
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to update password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen portfolite-wave-bg flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-12 flex items-center justify-center">
        <div className="w-full pf-card pf-fade-up p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-11 h-11 mx-auto rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
              <KeyRound className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-medium text-white">Change Your Password</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              For security, please set a new personal password before accessing your Student Dashboard.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2 text-xs text-[var(--status-error-text)]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
                className="pf-input w-full px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                required
                className="pf-input w-full px-4 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="pf-btn-primary w-full py-3 text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{saving ? 'Updating...' : 'Save New Password'}</span>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
