import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import StarRating from '../../components/StarRating';
import AdminKanbanBoard from '../../components/AdminKanbanBoard';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import {
  Search,
  Filter,
  Download,
  FileSpreadsheet,
  Save,
  AlertCircle,
  Edit3,
  Clock,
  Sparkles,
  LayoutGrid,
  List,
  Bookmark,
  Trash2
} from 'lucide-react';
import { isComplaintOverdueByDays } from '../../config/overdueConfig';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  COMPLAINT_CATEGORIES,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  computeDeadline,
  fetchAllComplaintsWithProfiles,
  formatCategoryLabel,
  formatDate,
  formatShortId,
  formatStatusLabel,
  formatTokenNumber,
  parseComplaintDescription,
  updateComplaintWithFallback
} from '../../lib/complaintHelpers';
import { analyzeComplaintText } from '../../lib/aiEngine';
import { triggerEmailNotification } from '../../lib/notifications';
import ProofGallery from '../../components/ProofGallery';
import { useToast } from '../../context/ToastContext';

export default function AllComplaintsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & View Mode
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'board'
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [savedViews, setSavedViews] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('campuscare_admin_saved_views') || '[]');
    } catch {
      return [];
    }
  });
  const [presetName, setPresetName] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Detail & Update Modal
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [editStatus, setEditStatus] = useState('pending');
  const [editPriority, setEditPriority] = useState('Medium');
  const [editDeadline, setEditDeadline] = useState('');
  const [editRemarks, setEditRemarks] = useState('');
  const [saving, setSaving] = useState(false);

  const { showToast } = useToast();

  const loadComplaints = async () => {
    try {
      setLoading(true);
      setError('');
      const rows = await fetchAllComplaintsWithProfiles();
      setComplaints(rows);
    } catch (err) {
      console.error('Failed to load complaints:', err);
      setError(err.message || 'Could not fetch complaints from Supabase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  useEffect(() => {
    const directId = searchParams.get('id');
    if (directId && complaints.length > 0) {
      const match = complaints.find((c) => String(c.id) === String(directId));
      if (match) {
        openComplaintModal(match);
        setSearchParams({});
      }
    }
  }, [searchParams, complaints]);

  const openComplaintModal = (complaint) => {
    setSelectedComplaint(complaint);
    setEditStatus(complaint.status || 'pending');
    setEditPriority(complaint.priority || 'Medium');
    const dl = complaint.deadline_at || computeDeadline(complaint.priority || 'Medium', complaint.created_at);
    setEditDeadline(dl ? new Date(dl).toISOString().slice(0, 16) : '');
    setEditRemarks(complaint.admin_remarks || '');
    setDetailModalOpen(true);
  };

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    setSaving(true);
    try {
      const updatedAt = new Date().toISOString();
      const deadlineIso = editDeadline ? new Date(editDeadline).toISOString() : computeDeadline(editPriority, selectedComplaint.created_at);

      await updateComplaintWithFallback(selectedComplaint.id, {
        status: editStatus,
        priority: editPriority,
        deadline_at: deadlineIso,
        admin_remarks: editRemarks,
        updated_at: updatedAt
      });

      if (selectedComplaint.status !== editStatus) {
        triggerEmailNotification({
          type: 'status_change',
          to: selectedComplaint.student_email,
          studentName: selectedComplaint.student_name || 'Student',
          complaintId: selectedComplaint.id,
          title: selectedComplaint.title,
          oldStatus: selectedComplaint.status,
          newStatus: editStatus,
          adminRemarks: editRemarks
        });
      }

      showToast(`Complaint #${formatShortId(selectedComplaint.id)} updated.`, 'success');
      setDetailModalOpen(false);
      await loadComplaints();
    } catch (err) {
      showToast(err.message || 'Failed to update complaint.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const filteredComplaints = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = complaints.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (severityFilter !== 'all' && (c.priority || 'Medium') !== severityFilter) return false;
      if (overdueOnly && !isComplaintOverdueByDays(c)) return false;
      if (dateFrom && new Date(c.created_at) < new Date(dateFrom)) return false;
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        if (new Date(c.created_at) > end) return false;
      }
      if (q) {
        const match =
          (c.title || '').toLowerCase().includes(q) ||
          (c.description || '').toLowerCase().includes(q) ||
          (c.student_name || '').toLowerCase().includes(q) ||
          formatTokenNumber(c).toLowerCase().includes(q) ||
          String(c.id).toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });

    if (sortBy === 'oldest') {
      return [...list].reverse();
    }
    return list;
  }, [complaints, search, statusFilter, categoryFilter, severityFilter, overdueOnly, dateFrom, dateTo, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, categoryFilter, severityFilter, overdueOnly, dateFrom, dateTo, sortBy, pageSize]);

  const handleSavePreset = () => {
    const name = presetName.trim();
    if (!name) return;
    const next = [
      ...savedViews.filter((v) => v.name !== name),
      { name, search, statusFilter, categoryFilter, severityFilter, overdueOnly, dateFrom, dateTo, sortBy }
    ];
    setSavedViews(next);
    setPresetName('');
    try {
      localStorage.setItem('campuscare_admin_saved_views', JSON.stringify(next));
    } catch {
      // Ignore
    }
    showToast(`Saved view "${name}".`, 'success');
  };

  const applyPreset = (v) => {
    setSearch(v.search || '');
    setStatusFilter(v.statusFilter || 'all');
    setCategoryFilter(v.categoryFilter || 'all');
    setSeverityFilter(v.severityFilter || 'all');
    setOverdueOnly(Boolean(v.overdueOnly));
    setDateFrom(v.dateFrom || '');
    setDateTo(v.dateTo || '');
    setSortBy(v.sortBy || 'newest');
  };

  const deletePreset = (name) => {
    const next = savedViews.filter((v) => v.name !== name);
    setSavedViews(next);
    try {
      localStorage.setItem('campuscare_admin_saved_views', JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleKanbanDrop = async (complaint, targetStatus) => {
    const prevList = complaints;
    setComplaints((curr) =>
      curr.map((c) => (c.id === complaint.id ? { ...c, status: targetStatus, updated_at: new Date().toISOString() } : c))
    );
    try {
      await updateComplaintWithFallback(complaint.id, {
        status: targetStatus,
        updated_at: new Date().toISOString()
      });
      showToast(`${formatTokenNumber(complaint)} moved to ${formatStatusLabel(targetStatus)}.`, 'success');
    } catch (err) {
      setComplaints(prevList);
      showToast(err.message || 'Status update failed; rolled back.', 'error');
    }
  };

  const totalPages = Math.max(1, Math.ceil(filteredComplaints.length / pageSize));
  const paginatedComplaints = filteredComplaints.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleExportExcel = () => {
    const exportData = filteredComplaints.map((c) => ({
      ID: formatShortId(c.id),
      Title: c.title,
      Category: formatCategoryLabel(c.category),
      Status: formatStatusLabel(c.status),
      Student: c.student_name || 'Student',
      Remarks: c.admin_remarks || '',
      Created: formatDate(c.created_at)
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Complaints');
    XLSX.writeFile(wb, `CampusCare_Complaints_${new Date().toISOString().slice(0, 10)}.xlsx`);
    showToast('Excel report downloaded.', 'success');
  };

  const handleExportPDF = () => {
    const doc = new jsPDF('landscape');
    const totalCount = filteredComplaints.length;
    const resolvedCount = filteredComplaints.filter((c) => c.status === 'resolved').length;
    const pendingCount = filteredComplaints.filter((c) => c.status === 'pending').length;
    const clearance = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

    doc.setFontSize(16);
    doc.text('CampusCare — Complaints Report', 14, 16);
    doc.setFontSize(9.5);
    doc.text(
      `Date Range: ${dateFrom || 'All'} to ${dateTo || 'Present'}  |  Total: ${totalCount}  |  Resolved: ${resolvedCount}  |  Pending: ${pendingCount}  |  Clearance: ${clearance}%`,
      14,
      23
    );

    const catCounts = {};
    filteredComplaints.forEach((c) => {
      const lbl = formatCategoryLabel(c.category);
      catCounts[lbl] = (catCounts[lbl] || 0) + 1;
    });

    autoTable(doc, {
      startY: 28,
      head: [['Category', 'Complaints Count']],
      body: Object.entries(catCounts),
      styles: { fontSize: 8 },
      tableWidth: 110
    });

    const rows = filteredComplaints.map((c) => [
      formatTokenNumber(c),
      (c.title || '').slice(0, 40),
      formatCategoryLabel(c.category),
      c.priority || 'Medium',
      formatStatusLabel(c.status),
      c.student_name || 'Student',
      formatDate(c.created_at)
    ]);

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 6,
      head: [['Token', 'Title', 'Category', 'Severity', 'Status', 'Student', 'Date']],
      body: rows,
      styles: { fontSize: 8 }
    });

    doc.save(`CampusCare_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
    showToast('PDF report downloaded.', 'success');
  };

  return (
    <div className="min-h-screen flex portfolite-wave-bg text-white transition-colors">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onToggleMobileSidebar={() => setMobileOpen(true)}
          pageTitle="All Complaints"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto space-y-6">
          {/* Header & Exports */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-medium text-white tracking-tight">
                All Campus Complaints
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Review student complaints, update status, and add administrative remarks
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full border border-[var(--border-subtle)] p-0.5 bg-white/[0.03]">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition ${
                    viewMode === 'list' ? 'bg-white text-black' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" /> List
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('board')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition ${
                    viewMode === 'board' ? 'bg-white text-black' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" /> Board
                </button>
              </div>
              <button
                type="button"
                onClick={handleExportExcel}
                className="pf-btn-ghost inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Excel
              </button>
              <button
                type="button"
                onClick={handleExportPDF}
                className="pf-btn-ghost inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium"
              >
                <Download className="w-4 h-4" />
                Export PDF Report
              </button>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-center gap-2.5 text-xs text-[var(--status-error-text)]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Filters */}
          <div className="pf-card p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search title, student, or ID..."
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="pf-input px-3.5 py-2 text-xs"
              >
                <option value="all" className="bg-[var(--surface-card)]">All Severities</option>
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p} className="bg-[var(--surface-card)]">{p}</option>
                ))}
              </select>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                aria-label="Date from"
                className="pf-input px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                aria-label="Date to"
                className="pf-input px-3 py-2 text-xs"
              />
              <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer px-2">
                <input
                  type="checkbox"
                  checked={overdueOnly}
                  onChange={(e) => setOverdueOnly(e.target.checked)}
                  className="rounded"
                />
                <span>Overdue only</span>
              </label>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                aria-label="Rows per page"
                className="pf-input px-3 py-2 text-xs"
              >
                <option value={10} className="bg-[var(--surface-card)]">10 / page</option>
                <option value={25} className="bg-[var(--surface-card)]">25 / page</option>
                <option value={50} className="bg-[var(--surface-card)]">50 / page</option>
              </select>
            </div>

            {/* Saved Views */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Save current view as..."
                className="pf-input px-3 py-1.5 text-xs w-44"
              />
              <button
                type="button"
                onClick={handleSavePreset}
                className="pf-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 text-[11px]"
              >
                <Bookmark className="w-3 h-3" /> Save View
              </button>
              {savedViews.map((v) => (
                <span key={v.name} className="pf-badge inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px]">
                  <button type="button" onClick={() => applyPreset(v)} className="hover:underline">
                    {v.name}
                  </button>
                  <button type="button" onClick={() => deletePreset(v.name)} aria-label={`Delete view ${v.name}`}>
                    <Trash2 className="w-3 h-3 text-rose-400" />
                  </button>
                </span>
              ))}
            </div>

            {(search || statusFilter !== 'all' || categoryFilter !== 'all' || severityFilter !== 'all' || overdueOnly || dateFrom || dateTo) && (
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs">
                <span className="text-[var(--text-muted)] flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5" />
                  Showing {filteredComplaints.length} of {complaints.length} complaints
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                    setCategoryFilter('all');
                    setSeverityFilter('all');
                    setOverdueOnly(false);
                    setDateFrom('');
                    setDateTo('');
                    setSortBy('newest');
                  }}
                  className="text-white hover:underline"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {viewMode === 'board' ? (
            <AdminKanbanBoard
              complaints={filteredComplaints}
              onStatusDrop={handleKanbanDrop}
              onOpenModal={openComplaintModal}
            />
          ) : (
          <div className="pf-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.03] text-[var(--text-secondary)] font-medium uppercase tracking-wider border-b border-[var(--border-subtle)] select-none">
                  <tr>
                    <th className="py-3.5 px-4">ID</th>
                    <th className="py-3.5 px-4">Title</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">Date</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-xs text-[var(--text-muted)]">
                        Loading complaints...
                      </td>
                    </tr>
                  ) : paginatedComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-xs text-[var(--text-muted)]">
                        No complaints found.
                      </td>
                    </tr>
                  ) : (
                    paginatedComplaints.map((c) => (
                      <tr
                        key={c.id}
                        className="hover:bg-white/[0.04] transition-colors cursor-pointer"
                        onClick={() => openComplaintModal(c)}
                      >
                        <td className="py-3.5 px-4 font-mono font-semibold text-white whitespace-nowrap">
                          {formatTokenNumber(c)}
                        </td>
                        <td className="py-3.5 px-4 max-w-xs">
                          <span className="font-medium text-white line-clamp-1">
                            {c.title}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">{formatCategoryLabel(c.category)}</td>
                        <td className="py-3.5 px-4">{c.student_name || 'Student'}</td>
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
                              openComplaintModal(c);
                            }}
                            className="pf-btn-ghost inline-flex items-center gap-1 px-3 py-1 text-xs"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Update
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
          )}
        </main>
      </div>

      {/* Update Complaint Modal */}
      {selectedComplaint && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={`Manage Complaint #${formatShortId(selectedComplaint.id)}`}
        >
          <form onSubmit={handleSaveUpdate} className="space-y-4 text-xs text-[var(--text-secondary)]">
            <div className="p-4 rounded-[20px] bg-white/[0.04] border border-[var(--border-subtle)] space-y-2">
              <div className="flex items-start justify-between gap-3">
                <h4 className="text-sm font-medium text-white">{selectedComplaint.title}</h4>
                <StatusBadge status={selectedComplaint.status} />
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Submitted by <span className="text-white font-medium">{selectedComplaint.student_name || 'Student'}</span> &bull; {formatCategoryLabel(selectedComplaint.category)} &bull; {formatDate(selectedComplaint.created_at)}
              </p>
              <p className="pt-2 border-t border-[var(--border-subtle)] text-white whitespace-pre-wrap">
                {parseComplaintDescription(selectedComplaint.description).cleanDescription}
              </p>
            </div>

            <ProofGallery description={selectedComplaint.description} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="pf-input w-full px-4 py-2.5 text-xs"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value} className="bg-[var(--surface-card)] text-[var(--text-primary)]">
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Priority Level
                </label>
                <select
                  value={editPriority}
                  onChange={(e) => {
                    const nextP = e.target.value;
                    setEditPriority(nextP);
                    setEditDeadline(new Date(computeDeadline(nextP, selectedComplaint.created_at)).toISOString().slice(0, 16));
                  }}
                  className="pf-input w-full px-4 py-2.5 text-xs"
                >
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p} value={p} className="bg-[var(--surface-card)] text-[var(--text-primary)]">
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Resolution Deadline
              </label>
              <input
                type="datetime-local"
                value={editDeadline}
                onChange={(e) => setEditDeadline(e.target.value)}
                className="pf-input w-full px-4 py-2 text-xs"
              />
              <p className="mt-1 text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                AI Suggested Priority: <strong className="text-white">{analyzeComplaintText({ title: selectedComplaint.title, description: selectedComplaint.description }).recommendedPriority}</strong>
              </p>
            </div>

            {selectedComplaint.rating && (
              <div className="p-3.5 rounded-[18px] bg-white/[0.04] border border-[var(--border-subtle)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Student Rating</span>
                  <StarRating rating={selectedComplaint.rating} readOnly size="sm" />
                </div>
                {selectedComplaint.feedback_comment && (
                  <p className="text-xs text-white italic">"{selectedComplaint.feedback_comment}"</p>
                )}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Admin Remarks
              </label>
              <textarea
                rows={3}
                value={editRemarks}
                onChange={(e) => setEditRemarks(e.target.value)}
                placeholder="Add resolution notes or official remarks..."
                className="pf-textarea w-full px-4 py-3 text-xs"
              />
            </div>

            <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setDetailModalOpen(false)}
                className="pf-btn-ghost px-4 py-2 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="pf-btn-primary inline-flex items-center gap-1.5 px-5 py-2 text-xs font-medium disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
