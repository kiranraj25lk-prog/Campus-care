import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import StarRating from '../../components/StarRating';
import {
  FileText,
  Search,
  PlusCircle,
  Eye,
  Trash2,
  Building2,
  Calendar,
  MessageSquare,
  AlertCircle,
  Filter,
  X,
  EyeOff,
  UserCheck,
  Star,
  Clock,
  Send,
  ExternalLink
} from 'lucide-react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function MyComplaintsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Detail Modal State
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [enlargedImage, setEnlargedImage] = useState(null);

  // Feedback State
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const { showToast } = useToast();

  const categories = [
    'All',
    'Classroom',
    'Hostel',
    'Wi-Fi/Network',
    'Lab',
    'Canteen',
    'Electrical',
    'Plumbing',
    'Academic/Faculty',
    'Other'
  ];

  const statuses = ['All', 'Pending', 'In Progress', 'Resolved', 'Escalated'];

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (statusFilter !== 'All') queryParams.append('status', statusFilter);
      if (categoryFilter !== 'All') queryParams.append('category', categoryFilter);
      if (deptFilter !== 'All') queryParams.append('department_id', deptFilter);
      if (startDate) queryParams.append('start_date', startDate);
      if (endDate) queryParams.append('end_date', endDate);
      if (sortBy) queryParams.append('sort', sortBy);

      const data = await api.get(`/complaints?${queryParams.toString()}`);
      setComplaints(data || []);
      setCurrentPage(1); // reset to page 1 on filter
    } catch (err) {
      console.error('Error fetching complaints:', err);
      showToast('Could not fetch complaints.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const data = await api.get('/departments');
      setDepartments(data || []);
    } catch (err) {
      console.error('Error fetching departments:', err);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter, categoryFilter, deptFilter, startDate, endDate, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchComplaints();
  };

  const clearAllFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setDeptFilter('All');
    setStartDate('');
    setEndDate('');
    setSortBy('newest');
  };

  const handleOpenDetail = async (id) => {
    try {
      const full = await api.get(`/complaints/${id}`);
      setSelectedComplaint(full);
      setFeedbackRating(full.feedback_rating || 5);
      setFeedbackComment(full.feedback_comment || '');
      setDetailModalOpen(true);
    } catch (err) {
      showToast('Could not load complaint details.', 'error');
    }
  };

  const handleDeletePending = async (id) => {
    if (!window.confirm(`Are you sure you want to withdraw complaint ${id}?`)) return;
    try {
      await api.delete(`/complaints/${id}`);
      showToast(`Complaint ${id} withdrawn.`, 'info');
      setComplaints(prev => prev.filter(c => c.id !== id));
      if (selectedComplaint?.id === id) {
        setDetailModalOpen(false);
      }
    } catch (err) {
      showToast(err.message || 'Failed to withdraw complaint.', 'error');
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    setSubmittingFeedback(true);
    try {
      const res = await api.post(`/complaints/${selectedComplaint.id}/feedback`, {
        rating: feedbackRating,
        comment: feedbackComment
      });
      showToast(res.message || 'Feedback recorded!', 'success');
      setSelectedComplaint(prev => ({
        ...prev,
        feedback_rating: feedbackRating,
        feedback_comment: feedbackComment
      }));
      setComplaints(prev =>
        prev.map(c =>
          c.id === selectedComplaint.id
            ? { ...c, feedback_rating: feedbackRating, feedback_comment: feedbackComment }
            : c
        )
      );
    } catch (err) {
      showToast(err.message || 'Failed to submit feedback.', 'error');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Pagination slicing
  const totalPages = Math.ceil(complaints.length / pageSize) || 1;
  const paginatedComplaints = complaints.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const hasActiveFilters =
    search ||
    statusFilter !== 'All' ||
    categoryFilter !== 'All' ||
    deptFilter !== 'All' ||
    startDate ||
    endDate ||
    sortBy !== 'newest';

  return (
    <div className="min-h-screen flex bg-page dark:bg-slate-950 transition-colors">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onToggleMobileSidebar={() => setMobileOpen(true)}
          pageTitle="My Complaints"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                My Grievance History
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Review, track, and rate grievances submitted by your account
              </p>
            </div>
            <Link
              to="/student/new-complaint"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-white bg-cobalt-600 hover:bg-cobalt-700 shadow-sm transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              New Complaint
            </Link>
          </div>

          {/* Search & Comprehensive Filters Panel */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            {/* Top row: Search input & Sort */}
            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by keyword, title, or Complaint ID (e.g. C1005)..."
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cobalt-500 transition-colors"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs sm:text-sm bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                >
                  <option value="newest">Sort: Newest First</option>
                  <option value="oldest">Sort: Oldest First</option>
                </select>

                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-cobalt-600 hover:bg-cobalt-700 text-white font-medium text-xs sm:text-sm transition-colors shrink-0"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Bottom row: Status, Category, Department, Date Range filters */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              {/* Status */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                >
                  {statuses.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Category
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                >
                  {categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Department */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Department
                </label>
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                >
                  <option value="All">All Departments</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              {/* Start Date */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  From Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                />
              </div>

              {/* End Date */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  To Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Active filters applied ({complaints.length} results)
                </span>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear Filters
                </button>
              </div>
            )}
          </div>

          {/* Table Container */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-soft overflow-hidden">
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 text-sm">
                <div className="w-8 h-8 border-3 border-cobalt-600 border-t-transparent rounded-full animate-spin mb-3" />
                <span>Loading your grievances...</span>
              </div>
            ) : paginatedComplaints.length === 0 ? (
              <div className="py-20 px-4 text-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                  No Complaints Found
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-5">
                  {hasActiveFilters
                    ? 'No complaints match your active filter criteria. Try clearing some filters or searching with a different term.'
                    : 'You have not submitted any complaints yet. Use the button below to lodge your first grievance.'}
                </p>
                {hasActiveFilters ? (
                  <button
                    onClick={clearAllFilters}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    Reset Filters
                  </button>
                ) : (
                  <Link
                    to="/student/new-complaint"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-cobalt-600 hover:bg-cobalt-700 transition-colors"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Lodge First Grievance
                  </Link>
                )}
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 select-none">
                      <tr>
                        <th className="py-3 px-4">Ticket ID</th>
                        <th className="py-3 px-4">Complaint Title</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Assigned To</th>
                        <th className="py-3 px-4 text-center">Priority</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-center">Date</th>
                        <th className="py-3 px-4 text-center">Rating</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                      {paginatedComplaints.map((c) => (
                        <tr
                          key={c.id}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                          onClick={() => handleOpenDetail(c.id)}
                        >
                          <td className="py-3 px-4 font-mono font-bold text-cobalt-600 dark:text-cobalt-400">
                            {c.id}
                            {c.is_anonymous === 1 && (
                              <span className="ml-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[9px] rounded font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700" title="Submitted Anonymously">
                                <EyeOff className="w-2.5 h-2.5" />
                                Anon
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 max-w-xs">
                            <span className="font-semibold text-slate-900 dark:text-white line-clamp-1">
                              {c.title}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-medium">
                            {c.category}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                            {c.assigned_to || c.department_name || 'Admin'}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <PriorityBadge priority={c.priority} />
                          </td>
                          <td className="py-3 px-4 text-center">
                            <StatusBadge status={c.status} />
                          </td>
                          <td className="py-3 px-4 text-center text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {c.created_at}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {c.feedback_rating ? (
                              <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                                <Star className="w-3.5 h-3.5 fill-amber-400" />
                                {c.feedback_rating}.0
                              </span>
                            ) : c.status === 'Resolved' ? (
                              <span className="text-[11px] text-cobalt-600 dark:text-cobalt-400 font-semibold underline">
                                Rate
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenDetail(c.id)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-cobalt-600 dark:hover:text-cobalt-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                title="View details"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              {c.status === 'Pending' && (
                                <button
                                  onClick={() => handleDeletePending(c.id)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                                  title="Withdraw pending complaint"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls */}
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={complaints.length}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                />
              </>
            )}
          </div>
        </main>
      </div>

      {/* Complaint Detail & Rating Modal */}
      {selectedComplaint && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={`Ticket ${selectedComplaint.id} Details`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-6 text-xs text-slate-700 dark:text-slate-300">
            {/* Header Card */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono font-bold text-sm text-cobalt-600 dark:text-cobalt-400">
                    {selectedComplaint.id}
                  </span>
                  <StatusBadge status={selectedComplaint.status} />
                  <PriorityBadge priority={selectedComplaint.priority} />
                  {selectedComplaint.is_anonymous === 1 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                      <EyeOff className="w-3 h-3" /> Anonymous
                    </span>
                  )}
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  {selectedComplaint.title}
                </h4>
              </div>
              <div className="text-right text-[11px] text-slate-500 dark:text-slate-400">
                <span>Logged on: {selectedComplaint.created_at}</span>
                {selectedComplaint.updated_at && selectedComplaint.updated_at !== selectedComplaint.created_at && (
                  <span className="block text-[10px] text-slate-400">Updated: {selectedComplaint.updated_at}</span>
                )}
              </div>
            </div>

            {/* Department & Assigned Authority */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Assigned Authority
                </span>
                <span className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-cobalt-600 dark:text-cobalt-400" />
                  {selectedComplaint.assigned_to || 'Administrative Officer'}
                </span>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Responsible Department
                </span>
                <span className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-cobalt-600 dark:text-cobalt-400" />
                  {selectedComplaint.department_name || 'General Administration'}
                </span>
              </div>
            </div>

            {/* Description */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1.5">
                Description & Impact
              </span>
              <p className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
                {selectedComplaint.description}
              </p>
            </div>

            {/* Image Attachments (Up to 3 thumbnails) */}
            {selectedComplaint.attachments && selectedComplaint.attachments.length > 0 && (
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                  Photographic Evidence ({selectedComplaint.attachments.length} attachment{selectedComplaint.attachments.length > 1 ? 's' : ''})
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {selectedComplaint.attachments.map((att, idx) => (
                    <div
                      key={att.id || idx}
                      onClick={() => setEnlargedImage(att.file_path)}
                      className="group relative cursor-pointer rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-100 dark:bg-slate-800 aspect-video flex items-center justify-center hover:opacity-90 transition-opacity"
                    >
                      <img
                        src={att.file_path}
                        alt={`Attachment ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1">
                        <ExternalLink className="w-4 h-4" /> View Full
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Official Admin Remarks */}
            {selectedComplaint.admin_remarks && (
              <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 flex items-center gap-1.5 mb-1">
                  <MessageSquare className="w-4 h-4" />
                  Official Administrative Remarks
                </span>
                <p className="text-xs text-amber-900 dark:text-amber-200">
                  {selectedComplaint.admin_remarks}
                </p>
              </div>
            )}

            {/* Timeline Audit History */}
            {selectedComplaint.history && selectedComplaint.history.length > 0 && (
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2.5">
                  Resolution History Timeline
                </span>
                <div className="space-y-2 border-l-2 border-slate-200 dark:border-slate-800 ml-2 pl-4">
                  {selectedComplaint.history.map((h) => (
                    <div key={h.id} className="relative pb-2">
                      <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-cobalt-600 ring-4 ring-white dark:ring-slate-900" />
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {h.action}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {h.created_at}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px] mt-0.5">
                        {h.remarks}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Student Feedback Section (When Resolved) */}
            {selectedComplaint.status === 'Resolved' && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-900 dark:text-white block mb-2">
                  Resolution Feedback & Student Rating
                </span>

                {selectedComplaint.feedback_rating ? (
                  <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="font-semibold text-emerald-900 dark:text-emerald-200">
                        Your Rating:
                      </span>
                      <StarRating rating={selectedComplaint.feedback_rating} readOnly size="sm" />
                    </div>
                    {selectedComplaint.feedback_comment && (
                      <p className="text-xs text-emerald-800 dark:text-emerald-300 italic">
                        "{selectedComplaint.feedback_comment}"
                      </p>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleFeedbackSubmit} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3">
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Your complaint has been marked as Resolved. How satisfied are you with the redressal?
                    </p>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Select Rating (1 to 5 Stars):
                      </label>
                      <StarRating rating={feedbackRating} onChange={setFeedbackRating} size="lg" />
                    </div>
                    <div>
                      <textarea
                        rows={2}
                        value={feedbackComment}
                        onChange={(e) => setFeedbackComment(e.target.value)}
                        placeholder="Write a brief comment regarding the solution provided (optional)..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submittingFeedback}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-cobalt-600 hover:bg-cobalt-700 transition-colors disabled:opacity-60"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {submittingFeedback ? 'Submitting...' : 'Submit Rating'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Full-size Image Preview Lightbox */}
      {enlargedImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setEnlargedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-xl shadow-2xl">
            <img
              src={enlargedImage}
              alt="Enlarged attachment"
              className="max-w-full max-h-[85vh] object-contain rounded-xl"
            />
            <button
              onClick={() => setEnlargedImage(null)}
              className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
