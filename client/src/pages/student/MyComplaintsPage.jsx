import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import {
  Search,
  PlusCircle,
  Eye,
  MessageSquare,
  AlertCircle,
  Filter
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import {
  COMPLAINT_CATEGORIES,
  STATUS_OPTIONS,
  formatCategoryLabel,
  formatDate,
  formatShortId,
  parseComplaintDescription
} from '../../lib/complaintHelpers';
import ProofGallery from '../../components/ProofGallery';

export default function MyComplaintsPage() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Detail Modal
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  useEffect(() => {
    async function fetchComplaints() {
      if (!user?.id) return;
      try {
        setLoading(true);
        setError('');
        const { data, error: fetchErr } = await supabase
          .from('complaints')
          .select('*')
          .eq('student_id', user.id)
          .order('created_at', { ascending: false });

        if (fetchErr) throw fetchErr;
        setComplaints(data || []);
      } catch (err) {
        console.error('Error fetching student complaints:', err);
        setError(err.message || 'Could not load your complaints.');
      } finally {
        setLoading(false);
      }
    }

    fetchComplaints();
  }, [user?.id]);

  const filteredComplaints = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = complaints.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (q) {
        const match =
          (c.title || '').toLowerCase().includes(q) ||
          (c.description || '').toLowerCase().includes(q) ||
          String(c.id).toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });

    if (sortBy === 'oldest') {
      return [...list].reverse();
    }
    return list;
  }, [complaints, search, statusFilter, categoryFilter, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, categoryFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredComplaints.length / pageSize));
  const paginatedComplaints = filteredComplaints.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const clearAllFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setSortBy('newest');
  };

  return (
    <div className="min-h-screen flex portfolite-wave-bg text-white transition-colors">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onToggleMobileSidebar={() => setMobileOpen(true)}
          pageTitle="My Complaints"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-medium text-white tracking-tight">
                Submitted Grievances
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                View your submitted complaints, status updates, and official remarks
              </p>
            </div>
            <Link
              to="/student/new-complaint"
              className="pf-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-medium shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              New Complaint
            </Link>
          </div>

          {error && (
            <div className="p-4 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-center gap-2.5 text-xs text-[var(--status-error-text)]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Filter Card */}
          <div className="pf-card p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative sm:col-span-2 lg:col-span-1">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search complaints..."
                  className="pf-input w-full pl-9 pr-4 py-2 text-xs"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pf-input px-3.5 py-2 text-xs"
              >
                <option value="all" className="bg-[var(--surface-card)] text-[var(--text-primary)]">All Statuses</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value} className="bg-[var(--surface-card)] text-[var(--text-primary)]">
                    {s.label}
                  </option>
                ))}
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="pf-input px-3.5 py-2 text-xs"
              >
                <option value="all" className="bg-[var(--surface-card)] text-[var(--text-primary)]">All Categories</option>
                {COMPLAINT_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value} className="bg-[var(--surface-card)] text-[var(--text-primary)]">
                    {c.label}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="pf-input px-3.5 py-2 text-xs"
              >
                <option value="newest" className="bg-[var(--surface-card)] text-[var(--text-primary)]">Newest First</option>
                <option value="oldest" className="bg-[var(--surface-card)] text-[var(--text-primary)]">Oldest First</option>
              </select>
            </div>

            {(search || statusFilter !== 'all' || categoryFilter !== 'all') && (
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs">
                <span className="text-[var(--text-muted)] flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5" />
                  Showing {filteredComplaints.length} of {complaints.length} complaints
                </span>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-white hover:underline"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {/* Complaints Table */}
          <div className="pf-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.03] text-[var(--text-secondary)] font-medium uppercase tracking-wider border-b border-[var(--border-subtle)] select-none">
                  <tr>
                    <th className="py-3.5 px-4">ID</th>
                    <th className="py-3.5 px-4">Title</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">Submitted</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-xs text-[var(--text-muted)]">
                        Loading your complaints...
                      </td>
                    </tr>
                  ) : paginatedComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-xs text-[var(--text-muted)]">
                        {complaints.length === 0
                          ? 'No complaints submitted yet.'
                          : 'No complaints match your filters.'}
                      </td>
                    </tr>
                  ) : (
                    paginatedComplaints.map((c) => (
                      <tr
                        key={c.id}
                        className="hover:bg-white/[0.04] transition-colors cursor-pointer"
                        onClick={() => {
                          setSelectedComplaint(c);
                          setDetailModalOpen(true);
                        }}
                      >
                        <td className="py-3.5 px-4 font-mono font-semibold text-white whitespace-nowrap">
                          #{formatShortId(c.id)}
                        </td>
                        <td className="py-3.5 px-4 max-w-xs">
                          <span className="font-medium text-white line-clamp-1">
                            {c.title}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {formatCategoryLabel(c.category)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <StatusBadge status={c.status} />
                        </td>
                        <td className="py-3.5 px-4 text-right text-[var(--text-muted)] whitespace-nowrap">
                          {formatDate(c.created_at)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedComplaint(c);
                              setDetailModalOpen(true);
                            }}
                            className="pf-btn-ghost inline-flex items-center gap-1 px-3 py-1 text-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredComplaints.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
            />
          </div>
        </main>
      </div>

      {/* Complaint Detail Modal */}
      {selectedComplaint && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={`Complaint #${formatShortId(selectedComplaint.id)}`}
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
