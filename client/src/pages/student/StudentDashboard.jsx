import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import Modal from '../../components/Modal';
import {
  FileText,
  Clock,
  RefreshCw,
  CheckCircle2,
  PlusCircle,
  ArrowRight,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import {
  enrichComplaintRow,
  formatCategoryLabel,
  formatDate,
  formatTokenNumber,
  parseComplaintDescription
} from '../../lib/complaintHelpers';
import ProofGallery from '../../components/ProofGallery';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ total: 0, pending: 0, in_progress: 0, resolved: 0 });
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchDashboardData = React.useCallback(async () => {
    if (!user?.id) return;
    try {
      setError('');
      const { data, error: fetchErr } = await supabase
        .from('complaints')
        .select('*')
        .eq('student_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchErr) throw fetchErr;

      const rows = (data || []).map(enrichComplaintRow);
      setStats({
        total: rows.length,
        pending: rows.filter((c) => (c.status || '').toLowerCase() === 'pending').length,
        in_progress: rows.filter((c) => (c.status || '').toLowerCase() === 'in_progress').length,
        resolved: rows.filter((c) => (c.status || '').toLowerCase() === 'resolved').length
      });
      setRecentComplaints(rows.slice(0, 5));
    } catch (err) {
      console.error('Error loading student dashboard:', err);
      setError(err.message || 'Failed to load your complaints.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    fetchDashboardData();

    const channel = supabase
      .channel(`student-complaints-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'complaints',
          filter: `student_id=eq.${user.id}`
        },
        () => {
          fetchDashboardData();
        }
      )
      .subscribe();

    const handleFocus = () => fetchDashboardData();
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
      supabase.removeChannel(channel);
    };
  }, [user?.id, fetchDashboardData]);

  const handleOpenDetail = (complaint) => {
    setSelectedComplaint(complaint);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen flex portfolite-wave-bg text-white transition-colors">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onToggleMobileSidebar={() => setMobileOpen(true)}
          pageTitle="Student Dashboard"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto space-y-6">
          <div className="flex justify-end">
            <Link
              to="/student/new-complaint"
              className="pf-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-medium shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              Submit New Complaint
            </Link>
          </div>

          {error && (
            <div className="p-4 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-center gap-2.5 text-xs text-[var(--status-error-text)]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 4 Summary Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard title="Total" value={stats.total} icon={FileText} subtext="Grievances lodged" />
            <StatCard title="Pending" value={stats.pending} icon={Clock} subtext="Awaiting review" />
            <StatCard title="In Progress" value={stats.in_progress} icon={RefreshCw} subtext="Being addressed" />
            <StatCard title="Resolved" value={stats.resolved} icon={CheckCircle2} subtext="Closed tickets" />
          </div>

          {/* Recent Grievance Activity */}
          <div className="pf-card pf-fade-up overflow-hidden">
            <div className="p-5 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-white">
                  My Recent Grievances
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Latest status updates for tickets you filed
                </p>
              </div>
              <Link
                to="/student/complaints"
                className="pf-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.03] text-[var(--text-secondary)] font-medium uppercase tracking-wider border-b border-[var(--border-subtle)] select-none">
                  <tr>
                    <th className="py-3 px-4">Token No.</th>
                    <th className="py-3 px-4">Title</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-center">Priority</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-xs text-[var(--text-muted)]">
                        Loading your recent complaints...
                      </td>
                    </tr>
                  ) : recentComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-xs text-[var(--text-muted)]">
                        You have not submitted any complaints yet.
                      </td>
                    </tr>
                  ) : (
                    recentComplaints.map((c) => (
                      <tr
                        key={c.id}
                        className="hover:bg-white/[0.04] transition-colors cursor-pointer"
                        onClick={() => handleOpenDetail(c)}
                      >
                        <td className="py-3 px-4 font-mono font-semibold text-white whitespace-nowrap">
                          {formatTokenNumber(c)}
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <span className="font-medium text-white line-clamp-1">
                            {c.title}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {formatCategoryLabel(c.category)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <PriorityBadge priority={c.priority} />
                        </td>
                        <td className="py-3 px-4 text-center">
                          <StatusBadge status={c.status} />
                        </td>
                        <td className="py-3 px-4 text-right text-[var(--text-muted)] whitespace-nowrap">
                          {formatDate(c.created_at)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Complaint Detail Modal */}
      {selectedComplaint && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={`Token ${formatTokenNumber(selectedComplaint)}`}
        >
          <div className="space-y-4 text-xs text-[var(--text-secondary)]">
            <div className="p-4 rounded-[20px] bg-white/[0.04] border border-[var(--border-subtle)] flex items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-medium text-white mb-1.5">
                  {selectedComplaint.title}
                </h4>
                <div className="flex items-center gap-2">
                  <StatusBadge status={selectedComplaint.status} />
                  <span className="pf-badge px-2.5 py-0.5 text-[11px]">
                    {formatCategoryLabel(selectedComplaint.category)}
                  </span>
                </div>
              </div>
              <span className="text-[var(--text-muted)] shrink-0">
                {formatDate(selectedComplaint.created_at)}
              </span>
            </div>

            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)] block mb-1.5">
                Description
              </span>
              <p className="p-4 rounded-[20px] bg-white/[0.04] border border-[var(--border-subtle)] whitespace-pre-wrap text-white">
                {parseComplaintDescription(selectedComplaint.description).cleanDescription}
              </p>
            </div>

            <ProofGallery description={selectedComplaint.description} />

            {selectedComplaint.admin_remarks && (
              <div className="p-4 rounded-[20px] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)]">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--status-warning-text)] flex items-center gap-1.5 mb-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Admin Remarks
                </span>
                <p className="text-white">
                  {selectedComplaint.admin_remarks}
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
