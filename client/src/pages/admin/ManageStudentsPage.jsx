import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import {
  UserPlus,
  Upload,
  Download,
  KeyRound,
  UserCheck,
  UserX,
  ShieldPlus,
  AlertCircle
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

const API_BASE = import.meta.env.VITE_API_URL || '';

const BRANCHES = [
  'Computer Science & Engineering',
  'Electronics & Communication',
  'Information Science & Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical & Electronics',
  'Artificial Intelligence & Data Science'
];

const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

export default function ManageStudentsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Single student form
  const [form, setForm] = useState({
    name: '',
    usn: '',
    email: '',
    branch: BRANCHES[0],
    semester: '5',
    temporaryPassword: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // CSV bulk import
  const [csvResults, setCsvResults] = useState([]);
  const [bulkBusy, setBulkBusy] = useState(false);

  // Create another admin
  const [adminForm, setAdminForm] = useState({ name: '', email: '', password: '' });
  const [adminBusy, setAdminBusy] = useState(false);

  const { showToast } = useToast();

  const getToken = async () => {
    const { data } = await supabase.auth.getSession();
    return data?.session?.access_token || '';
  };

  const loadStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/api/admin/students`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load students.');
      setStudents(data.students || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const downloadPasswordsCsv = (rows) => {
    const header = 'name,usn,email,branch,semester,temporary_password';
    const lines = rows.map(
      (r) =>
        `"${(r.name || '').replace(/"/g, '""')}","${r.usn}","${r.email}","${r.branch || ''}","${r.semester || ''}","${r.temporaryPassword}"`
    );
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CampusCare_Student_Passwords_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateSingle = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/api/admin/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.errors?.[0]?.error || data.error || 'Failed to create student.');
      }
      setCsvResults(data.created || []);
      setForm({ name: '', usn: '', email: '', branch: BRANCHES[0], semester: '5', temporaryPassword: '' });
      showToast(`Student ${data.created[0]?.usn} created!`, 'success');
      await loadStudents();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBulkBusy(true);
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) throw new Error('CSV must include header row and at least 1 student.');

      const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
      const rows = lines.slice(1).map((line) => {
        const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        const obj = {};
        headers.forEach((h, i) => {
          obj[h] = cols[i] || '';
        });
        return obj;
      });

      const token = await getToken();
      const res = await fetch(`${API_BASE}/api/admin/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ students: rows })
      });
      const data = await res.json();
      if (data.created?.length) {
        setCsvResults(data.created);
        downloadPasswordsCsv(data.created);
      }
      showToast(
        `Imported ${data.created?.length || 0} student(s). ${data.errors?.length ? `${data.errors.length} failed.` : ''}`,
        data.created?.length ? 'success' : 'error'
      );
      await loadStudents();
    } catch (err) {
      showToast(err.message || 'CSV import failed.', 'error');
    } finally {
      setBulkBusy(false);
    }
  };

  const handleResetPassword = async (student) => {
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/api/admin/students/${student.id}/reset-password`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reset failed.');
      setCsvResults([
        {
          name: student.full_name,
          usn: student.usn,
          email: student.email,
          branch: student.branch,
          semester: student.semester,
          temporaryPassword: data.temporaryPassword
        }
      ]);
      showToast(`Temporary password reset for ${student.usn}: ${data.temporaryPassword}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleActive = async (student) => {
    try {
      const token = await getToken();
      const nextActive = student.is_active === false;
      const res = await fetch(`${API_BASE}/api/admin/students/${student.id}/toggle-active`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ is_active: nextActive })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status.');
      showToast(`${student.usn} ${nextActive ? 'activated' : 'deactivated'}.`, 'success');
      await loadStudents();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setAdminBusy(true);
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/api/admin/admins`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(adminForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create admin.');
      setAdminForm({ name: '', email: '', password: '' });
      showToast(`Admin ${data.email} created.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAdminBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex portfolite-wave-bg text-white">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onToggleMobileSidebar={() => setMobileOpen(true)} pageTitle="Manage Students" />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto space-y-6">
          {error && (
            <div className="p-4 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-center gap-2 text-xs text-[var(--status-error-text)]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Add Single Student + Bulk CSV */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form onSubmit={handleCreateSingle} className="pf-card p-6 space-y-4">
              <h2 className="text-sm font-medium text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4" /> Add Student Account
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  required
                  className="pf-input px-3.5 py-2"
                />
                <input
                  type="text"
                  placeholder="USN (e.g. 4YG24CS086)"
                  value={form.usn}
                  onChange={(e) => setForm((p) => ({ ...p, usn: e.target.value.toUpperCase() }))}
                  required
                  className="pf-input px-3.5 py-2 font-mono uppercase"
                />
                <input
                  type="email"
                  placeholder="Student Email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  required
                  className="pf-input px-3.5 py-2"
                />
                <input
                  type="text"
                  placeholder="Temp Password (optional)"
                  value={form.temporaryPassword}
                  onChange={(e) => setForm((p) => ({ ...p, temporaryPassword: e.target.value }))}
                  className="pf-input px-3.5 py-2"
                />
                <select
                  value={form.branch}
                  onChange={(e) => setForm((p) => ({ ...p, branch: e.target.value }))}
                  className="pf-input px-3.5 py-2"
                >
                  {BRANCHES.map((b) => (
                    <option key={b} value={b} className="bg-[var(--surface-card)]">{b}</option>
                  ))}
                </select>
                <select
                  value={form.semester}
                  onChange={(e) => setForm((p) => ({ ...p, semester: e.target.value }))}
                  className="pf-input px-3.5 py-2"
                >
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s} className="bg-[var(--surface-card)]">Semester {s}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="pf-btn-primary px-5 py-2 text-xs font-medium disabled:opacity-50"
              >
                {submitting ? 'Creating...' : 'Create Student'}
              </button>
            </form>

            <div className="pf-card p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <h2 className="text-sm font-medium text-white flex items-center gap-2">
                  <Upload className="w-4 h-4" /> Bulk Import Students (CSV)
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Upload a CSV with columns: <code className="text-white">name,usn,email,branch,semester</code>. Random temporary passwords are generated automatically.
                </p>
                <label className="mt-3 flex items-center justify-center gap-2 px-4 py-5 rounded-2xl border border-dashed border-[var(--border-subtle)] bg-white/[0.03] hover:bg-white/[0.06] cursor-pointer text-xs">
                  <Upload className="w-4 h-4" />
                  <span>{bulkBusy ? 'Importing...' : 'Choose CSV File'}</span>
                  <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} disabled={bulkBusy} className="hidden" />
                </label>
              </div>

              {csvResults.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-[var(--status-success-bg)] border border-[var(--status-success-border)] flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--status-success-text)]">
                    {csvResults.length} temporary password(s) ready
                  </span>
                  <button
                    type="button"
                    onClick={() => downloadPasswordsCsv(csvResults)}
                    className="pf-btn-ghost inline-flex items-center gap-1 px-3 py-1 text-[11px]"
                  >
                    <Download className="w-3.5 h-3.5" /> Download CSV
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Student List */}
          <div className="pf-card overflow-hidden">
            <div className="p-5 border-b border-[var(--border-subtle)]">
              <h3 className="text-sm font-medium text-white">Registered Students ({students.length})</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.03] text-[var(--text-secondary)] uppercase border-b border-[var(--border-subtle)]">
                  <tr>
                    <th className="py-3 px-4">USN</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Branch / Sem</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {loading ? (
                    <tr><td colSpan={5} className="py-8 text-center">Loading students...</td></tr>
                  ) : students.length === 0 ? (
                    <tr><td colSpan={5} className="py-8 text-center">No students found.</td></tr>
                  ) : (
                    students.map((s) => (
                      <tr key={s.id} className="hover:bg-white/[0.04]">
                        <td className="py-3 px-4 font-mono text-white font-semibold">{s.usn || '—'}</td>
                        <td className="py-3 px-4 text-white">{s.full_name}</td>
                        <td className="py-3 px-4">{s.branch || '—'} {s.semester ? `(Sem ${s.semester})` : ''}</td>
                        <td className="py-3 px-4">
                          <span className={`pf-badge px-2 py-0.5 text-[10px] ${s.is_active === false ? 'text-rose-300 border-rose-500/40' : 'text-emerald-300 border-emerald-500/40'}`}>
                            {s.is_active === false ? 'Deactivated' : 'Active'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleResetPassword(s)}
                            className="pf-btn-ghost inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
                          >
                            <KeyRound className="w-3 h-3" /> Reset Password
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(s)}
                            className="pf-btn-ghost inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
                          >
                            {s.is_active === false ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                            {s.is_active === false ? 'Activate' : 'Deactivate'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Create Another Admin (Admin-only) */}
          <form onSubmit={handleCreateAdmin} className="pf-card p-6 space-y-4">
            <h2 className="text-sm font-medium text-white flex items-center gap-2">
              <ShieldPlus className="w-4 h-4 text-amber-300" /> Create Administrator Account
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <input
                type="text"
                placeholder="Admin Name"
                value={adminForm.name}
                onChange={(e) => setAdminForm((p) => ({ ...p, name: e.target.value }))}
                required
                className="pf-input px-3.5 py-2"
              />
              <input
                type="email"
                placeholder="Admin Gmail (@gmail.com)"
                value={adminForm.email}
                onChange={(e) => setAdminForm((p) => ({ ...p, email: e.target.value }))}
                required
                className="pf-input px-3.5 py-2"
              />
              <input
                type="password"
                placeholder="Password (min 6 chars)"
                value={adminForm.password}
                onChange={(e) => setAdminForm((p) => ({ ...p, password: e.target.value }))}
                required
                className="pf-input px-3.5 py-2"
              />
            </div>
            <button
              type="submit"
              disabled={adminBusy}
              className="pf-btn-primary px-5 py-2 text-xs font-medium disabled:opacity-50"
            >
              {adminBusy ? 'Creating Admin...' : 'Create Admin'}
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
