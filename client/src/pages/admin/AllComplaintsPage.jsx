import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  Filter,
  UserCheck,
  Eye,
  CheckCircle2,
  Clock,
  RefreshCw,
  Building2,
  User,
  Mail,
  Calendar,
  MessageSquare,
  AlertTriangle,
  Save,
  Check,
  Trash2,
  Download,
  FileSpreadsheet,
  FileDown,
  EyeOff,
  Flame,
  Star,
  ExternalLink,
  X
} from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function AllComplaintsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Manage Modal State
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [enlargedImage, setEnlargedImage] = useState(null);

  // Edit State inside modal
  const [editStatus, setEditStatus] = useState('Pending');
  const [editDeptId, setEditDeptId] = useState('');
  const [editAssignedTo, setEditAssignedTo] = useState('');
  const [editRemarks, setEditRemarks] = useState('');
  const [saving, setSaving] = useState(false);

  // Quick Assign form state
  const [assignComplaintId, setAssignComplaintId] = useState('');
  const [quickDeptId, setQuickDeptId] = useState('');
  const [quickAssignedTo, setQuickAssignedTo] = useState('');
  const [quickRemarks, setQuickRemarks] = useState('');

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
      if (priorityFilter !== 'All') queryParams.append('priority', priorityFilter);
      if (deptFilter !== 'All') queryParams.append('department_id', deptFilter);
      if (startDate) queryParams.append('start_date', startDate);
      if (endDate) queryParams.append('end_date', endDate);
      if (sortBy) queryParams.append('sort', sortBy);

      const data = await api.get(`/complaints?${queryParams.toString()}`);
      setComplaints(data || []);
      setCurrentPage(1);
    } catch (err) {
      console.error('Failed to load complaints:', err);
      showToast('Failed to load complaints.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const depts = await api.get('/departments');
      setDepartments(depts || []);
    } catch (err) {
      console.error('Failed to load departments:', err);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter, categoryFilter, priorityFilter, deptFilter, startDate, endDate, sortBy]);

  // Handle URL params for direct opening (e.g. ?id=C1002 or ?action=assign)
  useEffect(() => {
    const directId = searchParams.get('id');
    const action = searchParams.get('action');

    if (directId) {
      handleOpenManage(directId);
    } else if (action === 'assign') {
      setAssignModalOpen(true);
    }
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchComplaints();
  };

  const clearAllFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setPriorityFilter('All');
    setDeptFilter('All');
    setStartDate('');
    setEndDate('');
    setSortBy('newest');
  };

  const handleOpenManage = async (id) => {
    try {
      const full = await api.get(`/complaints/${id}`);
      setSelectedComplaint(full);
      setEditStatus(full.status);
      setEditDeptId(full.department_id || '');
      setEditAssignedTo(full.assigned_to || '');
      setEditRemarks(full.admin_remarks || '');
      setModalOpen(true);
    } catch (err) {
      showToast('Could not load complaint details.', 'error');
    }
  };

  const handleSaveManage = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    setSaving(true);
    try {
      // 1. Update status and remarks
      await api.put(`/complaints/${selectedComplaint.id}/status`, {
        status: editStatus,
        admin_remarks: editRemarks
      });

      // 2. Update reassignment if department changed
      if (editDeptId && Number(editDeptId) !== selectedComplaint.department_id) {
        await api.put(`/complaints/${selectedComplaint.id}/assign`, {
          department_id: Number(editDeptId),
          assigned_to: editAssignedTo,
          admin_remarks: editRemarks,
          status: editStatus
        });
      }

      showToast(`Complaint ${selectedComplaint.id} updated successfully.`, 'success');
      setModalOpen(false);
      fetchComplaints();
    } catch (err) {
      showToast(err.message || 'Failed to update complaint.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickAssign = async (e) => {
    e.preventDefault();
    if (!assignComplaintId.trim() || !quickDeptId) {
      showToast('Please specify a complaint ID and department.', 'error');
      return;
    }

    try {
      await api.put(`/complaints/${assignComplaintId.trim().toUpperCase()}/assign`, {
        department_id: Number(quickDeptId),
        assigned_to: quickAssignedTo,
        admin_remarks: quickRemarks
      });
      showToast(`Assigned ${assignComplaintId} successfully.`, 'success');
      setAssignModalOpen(false);
      setAssignComplaintId('');
      setQuickDeptId('');
      setQuickAssignedTo('');
      setQuickRemarks('');
      fetchComplaints();
    } catch (err) {
      showToast(err.message || 'Failed to assign complaint.', 'error');
    }
  };

  const handleDeleteComplaint = async (id) => {
    if (!window.confirm(`Are you sure you want to delete complaint ${id}? This action is irreversible.`)) return;
    try {
      await api.delete(`/complaints/${id}`);
      showToast(`Complaint ${id} removed.`, 'info');
      setComplaints(prev => prev.filter(c => c.id !== id));
      if (selectedComplaint?.id === id) {
        setModalOpen(false);
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete complaint.', 'error');
    }
  };

  const handleTriggerEscalationCheck = async () => {
    try {
      const res = await api.post('/complaints/check-escalations', {});
      showToast(
        `SLA audit complete: ${res.result?.escalatedCount || 0} complaint(s) escalated.`,
        'info'
      );
      fetchComplaints();
    } catch (err) {
      showToast('Failed to execute escalation audit.', 'error');
    }
  };

  // EXPORT TO EXCEL (.xlsx)
  const exportToExcel = () => {
    try {
      const dataToExport = complaints.map(c => ({
        'Ticket ID': c.id,
        'Title': c.title,
        'Category': c.category,
        'Priority': c.priority,
        'Status': c.status,
        'Assigned Authority': c.assigned_to || 'N/A',
        'Department': c.department_name || 'N/A',
        'Date Lodged': c.created_at,
        'Last Updated': c.updated_at || c.created_at,
        'Student Name': c.is_anonymous ? 'Anonymous Student' : c.student_name,
        'Student Email': c.is_anonymous ? 'Protected (Anonymous)' : c.student_email,
        'Student Branch': c.is_anonymous ? 'Confidential' : c.student_branch,
        'Admin Remarks': c.admin_remarks || 'None',
        'Feedback Rating': c.feedback_rating ? `${c.feedback_rating}/5` : 'Unrated',
        'Feedback Comment': c.feedback_comment || 'None'
      }));

      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Complaints');

      // Set column widths
      worksheet['!cols'] = [
        { wch: 10 }, { wch: 30 }, { wch: 15 }, { wch: 10 }, { wch: 12 },
        { wch: 20 }, { wch: 25 }, { wch: 12 }, { wch: 12 }, { wch: 20 },
        { wch: 25 }, { wch: 20 }, { wch: 30 }, { wch: 12 }, { wch: 30 }
      ];

      XLSX.writeFile(workbook, `campuscare_complaints_${Date.now()}.xlsx`);
      showToast('Excel report (.xlsx) downloaded successfully!', 'success');
    } catch (err) {
      console.error('Export Excel error:', err);
      showToast('Failed to export Excel report.', 'error');
    }
  };

  // EXPORT TO PDF
  const exportToPDF = () => {
    try {
      const doc = new jsPDF('landscape');

      // Title & Header
      doc.setFontSize(16);
      doc.setTextColor(11, 31, 58); // navy
      doc.text('CampusCare — College Grievance Redressal Audit Report', 14, 15);

      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(`Generated on: ${new Date().toLocaleString()} | Total Tickets in Report: ${complaints.length}`, 14, 22);

      const tableRows = complaints.map(c => [
        c.id,
        c.title.length > 30 ? c.title.substring(0, 30) + '...' : c.title,
        c.category,
        c.priority,
        c.status,
        c.assigned_to || c.department_name || 'Admin',
        c.created_at,
        c.is_anonymous ? 'Anonymous' : c.student_name,
        c.feedback_rating ? `${c.feedback_rating}★` : '—'
      ]);

      autoTable(doc, {
        head: [['ID', 'Title', 'Category', 'Priority', 'Status', 'Assigned To', 'Date', 'Student', 'Rating']],
        body: tableRows,
        startY: 26,
        theme: 'striped',
        styles: { fontSize: 8, cellPadding: 2.5 },
        headStyles: { fillColor: [29, 99, 233], textColor: [255, 255, 255], fontStyle: 'bold' }
      });

      doc.save(`campuscare_complaints_${Date.now()}.pdf`);
      showToast('PDF report downloaded successfully!', 'success');
    } catch (err) {
      console.error('Export PDF error:', err);
      showToast('Failed to export PDF report.', 'error');
    }
  };

  // Pagination slicing
  const totalPages = Math.ceil(complaints.length / pageSize) || 1;
  const paginatedComplaints = complaints.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const hasActiveFilters =
    search ||
    statusFilter !== 'All' ||
    categoryFilter !== 'All' ||
    priorityFilter !== 'All' ||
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
          pageTitle="Complaints Management Desk"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Header Row & Quick Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-soft">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                Institutional Grievance Repository
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Monitor tickets, reassign departments, provide audit remarks, and export records
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleTriggerEscalationCheck}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800 hover:bg-orange-100 transition-colors"
                title="Audit unresolved tickets and escalate older complaints"
              >
                <Flame className="w-3.5 h-3.5" />
                SLA Audit
              </button>

              <button
                onClick={exportToExcel}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Excel (.xlsx)
              </button>

              <button
                onClick={exportToPDF}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 transition-colors"
              >
                <FileDown className="w-3.5 h-3.5" />
                PDF Report
              </button>

              <button
                onClick={() => setAssignModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-cobalt-600 hover:bg-cobalt-700 shadow-sm transition-colors"
              >
                <UserCheck className="w-4 h-4" />
                Quick Assign
              </button>
            </div>
          </div>

          {/* Search & Comprehensive Filters Panel */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by ID (C1005), student name, title, category, authority, or keywords..."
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
                  Filter
                </button>
              </div>
            </form>

            {/* Filter Dropdowns Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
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

              {/* Priority */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Priority
                </label>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                >
                  <option value="All">All Priorities</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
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
                  Filtered to <strong>{complaints.length}</strong> complaints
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
                <span>Loading complaints repository...</span>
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
                  No grievances match your search and filter parameters. Try clearing some criteria.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 select-none">
                      <tr>
                        <th className="py-3 px-4">Ticket</th>
                        <th className="py-3 px-4">Title</th>
                        <th className="py-3 px-4">Complainant</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Assigned Authority</th>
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
                          onClick={() => handleOpenManage(c.id)}
                        >
                          <td className="py-3 px-4 font-mono font-bold text-cobalt-600 dark:text-cobalt-400 whitespace-nowrap">
                            {c.id}
                          </td>
                          <td className="py-3 px-4 max-w-xs">
                            <span className="font-semibold text-slate-900 dark:text-white line-clamp-1">
                              {c.title}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {c.is_anonymous === 1 ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[11px]">
                                <EyeOff className="w-3 h-3 text-slate-400" />
                                Anonymous Student
                              </span>
                            ) : (
                              <div>
                                <span className="font-medium text-slate-900 dark:text-white block">
                                  {c.student_name || 'Student'}
                                </span>
                                <span className="text-[10px] text-slate-400 block truncate max-w-[140px]">
                                  {c.student_email}
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 font-medium">
                            {c.category}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                            <span className="font-medium text-slate-900 dark:text-slate-200 block">
                              {c.assigned_to || 'Admin'}
                            </span>
                            <span className="text-[10px] text-slate-400 block">
                              {c.department_name || 'General'}
                            </span>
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
                              <span className="inline-flex items-center gap-0.5 font-bold text-amber-500">
                                <Star className="w-3 h-3 fill-amber-400" />
                                {c.feedback_rating}.0
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenManage(c.id)}
                                className="px-2.5 py-1 rounded-md text-xs font-semibold text-cobalt-600 dark:text-cobalt-400 bg-cobalt-50 dark:bg-cobalt-950/50 hover:bg-cobalt-100 transition-colors"
                              >
                                Manage
                              </button>
                              <button
                                onClick={() => handleDeleteComplaint(c.id)}
                                className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                                title="Delete ticket"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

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

      {/* Comprehensive Manage Complaint Modal */}
      {selectedComplaint && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={`Manage Ticket: ${selectedComplaint.id}`}
          maxWidth="max-w-3xl"
        >
          <form onSubmit={handleSaveManage} className="space-y-6 text-xs text-slate-700 dark:text-slate-300">
            {/* Header info */}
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
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Category: <strong>{selectedComplaint.category}</strong> • Submitted: {selectedComplaint.created_at}
                </p>
              </div>

              {/* Student info box */}
              <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 min-w-[200px]">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Complainant Identity
                </span>
                {selectedComplaint.is_anonymous === 1 ? (
                  <span className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                    <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                    Anonymous Student
                  </span>
                ) : (
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block">
                      {selectedComplaint.student_name}
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      {selectedComplaint.student_email}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      {selectedComplaint.student_branch} • {selectedComplaint.student_semester}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Problem narrative */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1.5">
                Grievance Description
              </span>
              <p className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
                {selectedComplaint.description}
              </p>
            </div>

            {/* Attachments preview */}
            {selectedComplaint.attachments && selectedComplaint.attachments.length > 0 && (
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                  Uploaded Evidence ({selectedComplaint.attachments.length} images)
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

            {/* Status and Department Reassignment Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              {/* Status Selector */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Update Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Escalated">Escalated</option>
                </select>
              </div>

              {/* Department Reassign */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Department
                </label>
                <select
                  value={editDeptId}
                  onChange={(e) => setEditDeptId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                >
                  <option value="">Select Department...</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Authority Reassign */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Designated Authority
                </label>
                <input
                  type="text"
                  value={editAssignedTo}
                  onChange={(e) => setEditAssignedTo(e.target.value)}
                  placeholder="e.g. Warden, Lab In-charge"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                />
              </div>
            </div>

            {/* Official Administrative Remarks */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Official Administrative Remarks (Visible to Student)
              </label>
              <textarea
                rows={3}
                value={editRemarks}
                onChange={(e) => setEditRemarks(e.target.value)}
                placeholder="Enter technician dispatch notes, investigation findings, or resolution explanation..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cobalt-500"
              />
            </div>

            {/* Feedback Rating View if Available */}
            {selectedComplaint.feedback_rating && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-emerald-900 dark:text-emerald-200">
                    Student Resolution Feedback:
                  </span>
                  <StarRating rating={selectedComplaint.feedback_rating} readOnly size="sm" />
                </div>
                {selectedComplaint.feedback_comment && (
                  <p className="text-xs text-emerald-800 dark:text-emerald-300 italic">
                    "{selectedComplaint.feedback_comment}"
                  </p>
                )}
              </div>
            )}

            {/* Timeline History */}
            {selectedComplaint.history && selectedComplaint.history.length > 0 && (
              <div className="pt-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                  Lifecycle Audit History
                </span>
                <div className="space-y-2 border-l-2 border-slate-200 dark:border-slate-800 ml-2 pl-4 max-h-40 overflow-y-auto">
                  {selectedComplaint.history.map((h) => (
                    <div key={h.id} className="relative pb-1">
                      <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-cobalt-600 ring-4 ring-white dark:ring-slate-900" />
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {h.action} <span className="text-[10px] font-normal text-slate-400">by {h.actor_name}</span>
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

            {/* Modal Actions */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleDeleteComplaint(selectedComplaint.id)}
                className="px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                Delete Ticket
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-bold text-white bg-cobalt-600 hover:bg-cobalt-700 transition-colors disabled:opacity-60 shadow-sm"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Quick Assign Modal */}
      <Modal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title="Quick Department Reassignment"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleQuickAssign} className="space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Complaint Ticket ID <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={assignComplaintId}
              onChange={(e) => setAssignComplaintId(e.target.value)}
              placeholder="e.g. C1005"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white uppercase font-mono focus:outline-none focus:ring-2 focus:ring-cobalt-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Assign to Department <span className="text-rose-500">*</span>
            </label>
            <select
              value={quickDeptId}
              onChange={(e) => setQuickDeptId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cobalt-500"
            >
              <option value="">Select Department...</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.head_name || 'Designated Lead'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Designated Authority Title
            </label>
            <input
              type="text"
              value={quickAssignedTo}
              onChange={(e) => setQuickAssignedTo(e.target.value)}
              placeholder="e.g. Warden, Lab In-charge, Maintenance Lead"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cobalt-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Assignment Notes / Instructions
            </label>
            <textarea
              rows={2}
              value={quickRemarks}
              onChange={(e) => setQuickRemarks(e.target.value)}
              placeholder="Instructions for the department team..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cobalt-500"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setAssignModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-cobalt-600 hover:bg-cobalt-700 shadow-sm"
            >
              Reassign Ticket
            </button>
          </div>
        </form>
      </Modal>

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
