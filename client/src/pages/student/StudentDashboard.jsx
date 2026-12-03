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
  Eye,
  ArrowRight,
  Flame,
  Building2,
  MessageSquare,
  EyeOff,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, pending: 0, in_progress: 0, resolved: 0, escalated: 0 });
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const data = await api.get('/stats/overview');
      setStats(data.stats || { total: 0, pending: 0, in_progress: 0, resolved: 0, escalated: 0 });
      setRecentComplaints(data.recentComplaints || []);
    } catch (err) {
      console.error('Error fetching student dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleOpenDetail = async (complaintId) => {
    try {
      const full = await api.get(`/complaints/${complaintId}`);
      setSelectedComplaint(full);
      setModalOpen(true);
    } catch (err) {
      console.error('Failed to load complaint details:', err);
    }
  };

  return (
    <div className="min-h-screen flex liquid-bg text-slate-100 transition-colors">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onToggleMobileSidebar={() => setMobileOpen(true)}
          pageTitle="Student Dashboard"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Welcome Card */}
          <div className="liquid-glass-card rounded-[28px] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Welcome back, {user?.name || 'Student'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300/80 mt-1">
                Track status updates on your reported campus concerns or lodge a new grievance.
              </p>
            </div>
            <Link
              to="/student/new-complaint"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-violet-400 via-violet-500 to-purple-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_0_24px_rgba(139,92,246,0.55)] hover:shadow-[0_0_32px_rgba(167,139,250,0.85)] transition-all shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              Submit New Complaint
            </Link>
          </div>

          {/* 5 Summary Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            <StatCard
              title="Total"
              value={stats.total}
              icon={FileText}
              color="blue"
              subtext="Grievances lodged"
            />
            <StatCard
              title="Pending"
              value={stats.pending}
              icon={Clock}
              color="rose"
              subtext="Under initial review"
            />
            <StatCard
              title="In Progress"
              value={stats.in_progress}
              icon={RefreshCw}
              color="amber"
              subtext="Assigned to lead"
            />
            <StatCard
              title="Resolved"
              value={stats.resolved}
              icon={CheckCircle2}
              color="emerald"
              subtext="Addressed & closed"
            />
            <StatCard
              title="Escalated"
              value={stats.escalated}
              icon={Flame}
              color="orange"
              subtext="High-priority SLA"
            />
          </div>

          {/* Recent Grievance Activity */}
          <div className="liquid-glass-card rounded-[28px] overflow-hidden">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">
                  My Recent Grievances
                </h3>
                <p className="text-xs text-slate-300/75 mt-0.5">
                  Latest status updates and feedback for tickets you filed
                </p>
              </div>
              <Link
                to="/student/complaints"
                className="liquid-glass-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-violet-200"
              >
                View all my tickets <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.04] text-slate-300 font-bold uppercase tracking-wider border-b border-white/10 select-none">
                  <tr>
                    <th className="py-3 px-4">Ticket</th>
                    <th className="py-3 px-4">Title</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Assigned To</th>
                    <th className="py-3 px-4 text-center">Priority</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-slate-200">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-xs text-slate-400">
                        Loading your recent tickets...
                      </td>
                    </tr>
                  ) : recentComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-xs text-slate-400">
                        You have not submitted any complaints yet.
                      </td>
                    </tr>
                  ) : (
                    recentComplaints.map((c) => (
                      <tr
                        key={c.id}
                        className="hover:bg-white/[0.05] transition-colors cursor-pointer"
                        onClick={() => handleOpenDetail(c.id)}
                      >
                        <td className="py-3 px-4 font-mono font-bold text-violet-300 whitespace-nowrap">
                          {c.id}
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <span className="font-semibold text-white line-clamp-1">
                            {c.title}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-300">
                          {c.category}
                        </td>
                        <td className="py-3 px-4 text-slate-300/80">
                          {c.assigned_to || c.department_name || 'Admin'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <PriorityBadge priority={c.priority} />
                        </td>
                        <td className="py-3 px-4 text-center">
                          <StatusBadge status={c.status} />
                        </td>
                        <td className="py-3 px-4 text-right text-slate-400 whitespace-nowrap">
                          {c.date}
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
          title={`Ticket ${selectedComplaint.id}`}
        >
          <div className="space-y-4 text-xs text-slate-200">
            <div className="p-3.5 rounded-2xl liquid-glass-input flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white mb-1">
                  {selectedComplaint.title}
                </h4>
                <div className="flex items-center gap-2">
                  <StatusBadge status={selectedComplaint.status} />
                  <PriorityBadge priority={selectedComplaint.priority} />
                  {selectedComplaint.is_anonymous === 1 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-white/10 text-slate-200">
                      <EyeOff className="w-3 h-3" /> Anonymous
                    </span>
                  )}
                </div>
              </div>
              <span className="text-slate-400">{selectedComplaint.created_at}</span>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                Description
              </span>
              <p className="p-3.5 rounded-2xl liquid-glass-input whitespace-pre-wrap text-slate-200">
                {selectedComplaint.description}
              </p>
            </div>

            {selectedComplaint.admin_remarks && (
              <div className="p-3.5 rounded-2xl bg-amber-400/10 border border-amber-400/30">
                <span className="text-[10px] font-bold uppercase text-amber-300 flex items-center gap-1 mb-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Warden / Admin Remarks
                </span>
                <p className="text-amber-100">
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
