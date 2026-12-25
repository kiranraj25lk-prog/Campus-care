import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import {
  FileText,
  Clock,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  PieChart as PieIcon,
  BarChart2,
  AlertCircle,
  AlertTriangle,
  Star,
  Filter,
  Download
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';
import { isComplaintOverdueByDays } from '../../config/overdueConfig';
import {
  COMPLAINT_CATEGORIES,
  STATUS_OPTIONS,
  fetchAllComplaintsWithProfiles,
  formatCategoryLabel,
  formatDate,
  formatShortId,
  updateComplaintWithFallback
} from '../../lib/complaintHelpers';
import { triggerEmailNotification } from '../../lib/notifications';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';

const MONOCHROME_PIE_COLORS = ['#FFFFFF', '#A3A3A3', '#737373', '#525252', '#D4D4D4'];

export default function AdminDashboard() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [allComplaints, setAllComplaints] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [escalating, setEscalating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { isDark } = useTheme();
  const { showToast } = useToast();

  const loadAdminDashboard = React.useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const rows = await fetchAllComplaintsWithProfiles();
      setAllComplaints(rows);
    } catch (err) {
      console.error('Error fetching admin dashboard:', err);
      setError(err.message || 'Failed to load complaints from Supabase.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminDashboard();
  }, [loadAdminDashboard]);

  const filteredRows = React.useMemo(() => {
    return allComplaints.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (dateFrom) {
        const created = new Date(c.created_at);
        if (created < new Date(dateFrom)) return false;
      }
      if (dateTo) {
        const created = new Date(c.created_at);
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        if (created > end) return false;
      }
      return true;
    });
  }, [allComplaints, statusFilter, categoryFilter, dateFrom, dateTo]);

  const stats = React.useMemo(() => {
    const rated = filteredRows.filter((c) => Number(c.rating) >= 1);
    const avgRating = rated.length
      ? (rated.reduce((sum, c) => sum + Number(c.rating), 0) / rated.length).toFixed(1)
      : '0.0';
    const resolvedWithDates = filteredRows.filter((c) => c.status === 'resolved' && c.updated_at && c.created_at);
    const avgResolutionDays = resolvedWithDates.length
      ? (
          resolvedWithDates.reduce(
            (sum, c) => sum + Math.max(0.1, (new Date(c.updated_at) - new Date(c.created_at)) / 86400000),
            0
          ) / resolvedWithDates.length
        ).toFixed(1)
      : '0.0';

    return {
      total: filteredRows.length,
      pending: filteredRows.filter((c) => c.status === 'pending').length,
      in_progress: filteredRows.filter((c) => c.status === 'in_progress').length,
      resolved: filteredRows.filter((c) => c.status === 'resolved').length,
      overdue: filteredRows.filter((c) => isComplaintOverdueByDays(c)).length,
      avgRating,
      ratingCount: rated.length,
      avgResolutionDays
    };
  }, [filteredRows]);

  const weeklyData = React.useMemo(() => {
    const weeks = [];
    const now = new Date();
    for (let i = 7; i >= 0; i--) {
      const end = new Date(now.getTime() - i * 7 * 86400000);
      const start = new Date(end.getTime() - 7 * 86400000);
      const label = `W${8 - i}`;
      const count = filteredRows.filter((c) => {
        const d = new Date(c.created_at);
        return d >= start && d <= end;
      }).length;
      weeks.push({ week: label, count });
    }
    return weeks;
  }, [filteredRows]);

  const chartsContainerRef = React.useRef(null);

  const handleExportDashboardPDF = async () => {
    try {
      const doc = new jsPDF('portrait');
      doc.setFontSize(16);
      doc.text('CampusCare — Admin Analytics Report', 14, 18);
      doc.setFontSize(9.5);
      doc.text(
        `Date Range: ${dateFrom || 'All'} to ${dateTo || 'Present'} | Total: ${stats.total} | Resolved: ${stats.resolved} | Pending: ${stats.pending} | Clearance: ${clearanceRate}% | Avg Resolution: ${stats.avgResolutionDays}d`,
        14,
        25
      );

      autoTable(doc, {
        startY: 31,
        head: [['Category / Department', 'Count']],
        body: categoryData.map((d) => [d.name, d.value]),
        styles: { fontSize: 8.5 }
      });

      let imgY = doc.lastAutoTable.finalY + 8;
      const svgs = chartsContainerRef.current?.querySelectorAll('svg.recharts-surface') || [];
      for (const svg of Array.from(svgs).slice(0, 2)) {
        try {
          const xml = new XMLSerializer().serializeToString(svg);
          const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
          const url = URL.createObjectURL(svgBlob);
          const img = new Image();
          await new Promise((res) => {
            img.onload = res;
            img.onerror = res;
            img.src = url;
          });
          const canvas = document.createElement('canvas');
          canvas.width = 640;
          canvas.height = 320;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const png = canvas.toDataURL('image/png');
            if (imgY + 65 > 280) {
              doc.addPage();
              imgY = 20;
            }
            doc.addImage(png, 'PNG', 14, imgY, 175, 62);
            imgY += 68;
          }
          URL.revokeObjectURL(url);
        } catch {
          // Skip chart capture if blocked
        }
      }

      doc.save(`CampusCare_Analytics_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
      showToast('PDF analytics report downloaded.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to export PDF report.', 'error');
    }
  };

  const categoryData = React.useMemo(() => {
    const catCounts = {};
    filteredRows.forEach((c) => {
      const label = formatCategoryLabel(c.category);
      catCounts[label] = (catCounts[label] || 0) + 1;
    });
    return Object.entries(catCounts).map(([name, value], idx) => ({
      name,
      value,
      color: MONOCHROME_PIE_COLORS[idx % MONOCHROME_PIE_COLORS.length]
    }));
  }, [filteredRows]);

  const monthlyData = React.useMemo(() => {
    const monthMap = {};
    filteredRows.forEach((c) => {
      const d = new Date(c.created_at);
      if (Number.isNaN(d.getTime())) return;
      const key = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      if (!monthMap[key]) monthMap[key] = { month: key, total: 0, resolved: 0 };
      monthMap[key].total += 1;
      if (c.status === 'resolved') monthMap[key].resolved += 1;
    });
    return Object.values(monthMap);
  }, [filteredRows]);

  const recentComplaints = filteredRows.slice(0, 6);

  const handleEscalateOverdue = async () => {
    const overduePending = allComplaints.filter((c) => c.is_overdue && c.status !== 'escalated');
    if (!overduePending.length) {
      showToast('No unescalated overdue complaints found.', 'info');
      return;
    }
    setEscalating(true);
    try {
      for (const c of overduePending) {
        await updateComplaintWithFallback(c.id, {
          status: 'escalated',
          escalated_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          admin_remarks: c.admin_remarks
            ? `${c.admin_remarks}\n[Auto-Escalated: Exceeded SLA deadline]`
            : '[Auto-Escalated: Exceeded SLA deadline]'
        });
        triggerEmailNotification({
          type: 'staff_overdue',
          complaint: c
        });
      }
      showToast(`Escalated ${overduePending.length} overdue complaint(s) & alerted staff.`, 'success');
      await loadAdminDashboard();
    } catch (err) {
      showToast(err.message || 'Failed to escalate overdue complaints.', 'error');
    } finally {
      setEscalating(false);
    }
  };

  const clearanceRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;

  const tickColor = isDark ? 'rgba(255,255,255,0.55)' : 'rgba(10,10,10,0.6)';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
  const tooltipBg = isDark ? '#0F0F0F' : '#FFFFFF';
  const tooltipBorder = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.12)';

  return (
    <div className="min-h-screen flex portfolite-wave-bg text-white transition-colors">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onToggleMobileSidebar={() => setMobileOpen(true)}
          pageTitle="Admin Dashboard"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto space-y-6">
          {/* Welcome Banner */}
          <div className="pf-card pf-fade-up p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="pf-badge px-2.5 py-0.5 text-[10px] mb-2 inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Administrator Portal
              </span>
              <h2 className="text-xl sm:text-2xl font-medium text-white tracking-tight">
                Grievance Administration Desk
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                Review all campus complaints, update resolution status, and post official remarks.
              </p>
            </div>
            <Link
              to="/admin/complaints"
              className="pf-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-medium shrink-0"
            >
              Manage All Complaints
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {error && (
            <div className="p-4 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-center gap-2.5 text-xs text-[var(--status-error-text)]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Dashboard Filters */}
          <div className="pf-card p-4 flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] font-medium">
              <Filter className="w-3.5 h-3.5" />
              Filters:
            </span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="pf-input px-3 py-1.5 text-xs"
            >
              <option value="all" className="bg-[var(--surface-card)]">All Categories</option>
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value} className="bg-[var(--surface-card)]">
                  {c.label}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pf-input px-3 py-1.5 text-xs"
            >
              <option value="all" className="bg-[var(--surface-card)]">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value} className="bg-[var(--surface-card)]">
                  {s.label}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="Filter from date"
              className="pf-input px-3 py-1.5 text-xs"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="Filter to date"
              className="pf-input px-3 py-1.5 text-xs"
            />
            {(categoryFilter !== 'all' || statusFilter !== 'all' || dateFrom || dateTo) && (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setStatusFilter('all');
                  setDateFrom('');
                  setDateTo('');
                }}
                className="pf-btn-ghost px-3 py-1.5 text-xs"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={handleExportDashboardPDF}
              className="pf-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Export PDF Report
            </button>
            <button
              type="button"
              onClick={handleEscalateOverdue}
              disabled={escalating}
              className="ml-auto pf-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-amber-300 border-amber-400/30"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              {escalating ? 'Escalating...' : `Escalate Overdue (${stats.overdue})`}
            </button>
          </div>

          {/* 5 Summary Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            <StatCard title="Total" value={stats.total} icon={FileText} subtext="All tickets logged" />
            <StatCard title="Pending" value={stats.pending} icon={Clock} subtext="Awaiting review" />
            <StatCard title="Resolved" value={stats.resolved} icon={CheckCircle2} subtext={`${clearanceRate}% clearance (${stats.avgResolutionDays}d avg)`} />
            <StatCard title="Overdue" value={stats.overdue} icon={AlertTriangle} subtext="Past 3-day threshold" />
            <StatCard
              title="Avg Rating"
              value={stats.ratingCount ? `${stats.avgRating} ★` : 'N/A'}
              icon={Star}
              subtext={stats.ratingCount ? `${stats.ratingCount} review(s)` : 'No ratings yet'}
            />
          </div>

          {/* Charts Row */}
          <div ref={chartsContainerRef} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="pf-card pf-fade-up p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-white/[0.06] border border-[var(--border-subtle)] text-white flex items-center justify-center">
                    <PieIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-white">Complaints by Category</h3>
                    <p className="text-[11px] text-[var(--text-muted)]">Distribution across categories</p>
                  </div>
                </div>
              </div>

              <div className="h-64 w-full flex-1">
                {loading ? (
                  <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)]">
                    Loading chart data...
                  </div>
                ) : categoryData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)]">
                    No categorical data available.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        innerRadius={45}
                        paddingAngle={3}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: tooltipBg,
                          borderColor: tooltipBorder,
                          borderRadius: '16px',
                          color: isDark ? '#fff' : '#0a0a0a',
                          fontSize: '12px'
                        }}
                      />
                      <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="pf-card pf-fade-up p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-white/[0.06] border border-[var(--border-subtle)] text-white flex items-center justify-center">
                    <BarChart2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-white">Monthly Inflow vs. Resolution</h3>
                    <p className="text-[11px] text-[var(--text-muted)]">Resolution trend over time</p>
                  </div>
                </div>
                <div className="pf-badge px-2.5 py-0.5 text-xs font-medium">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {clearanceRate}% Cleared
                </div>
              </div>

              <div className="h-64 w-full flex-1">
                {loading ? (
                  <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)]">
                    Loading chart data...
                  </div>
                ) : monthlyData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)]">
                    No monthly data available.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                      <XAxis dataKey="month" tick={{ fill: tickColor, fontSize: 11 }} />
                      <YAxis tick={{ fill: tickColor, fontSize: 11 }} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: tooltipBg,
                          borderColor: tooltipBorder,
                          borderRadius: '16px',
                          color: isDark ? '#fff' : '#0a0a0a',
                          fontSize: '12px'
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Bar dataKey="total" name="Total" fill={isDark ? '#FFFFFF' : '#0A0A0A'} radius={[4, 4, 0, 0]} />
                      <Bar dataKey="resolved" name="Resolved" fill="#737373" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Weekly Trend (Last 8 Weeks) */}
          <div className="pf-card pf-fade-up p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h3 className="text-sm font-medium text-white">Weekly Trend (Last 8 Weeks)</h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Average resolution time: {stats.avgResolutionDays} day(s)
                </p>
              </div>
            </div>
            <div className="h-56 w-full">
              {weeklyData.every((w) => w.count === 0) ? (
                <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)]">
                  No weekly complaint activity in the last 8 weeks.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="week" tick={{ fontSize: 11, fill: tickColor }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: tickColor }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: tooltipBorder,
                        borderRadius: '16px',
                        color: isDark ? '#fff' : '#0a0a0a',
                        fontSize: '12px'
                      }}
                    />
                    <Line type="monotone" dataKey="count" name="Complaints" stroke={isDark ? '#FFFFFF' : '#0A0A0A'} strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Recent Complaints Table */}
          <div className="pf-card pf-fade-up overflow-hidden">
            <div className="p-5 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-white">Recent Grievance Submissions</h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">Latest tickets submitted by students</p>
              </div>
              <Link
                to="/admin/complaints"
                className="pf-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.03] text-[var(--text-secondary)] font-medium uppercase tracking-wider border-b border-[var(--border-subtle)] select-none">
                  <tr>
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Title</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-xs text-[var(--text-muted)]">
                        Loading complaints...
                      </td>
                    </tr>
                  ) : recentComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-xs text-[var(--text-muted)]">
                        No complaints logged yet.
                      </td>
                    </tr>
                  ) : (
                    recentComplaints.map((c) => (
                      <tr key={c.id} className="hover:bg-white/[0.04] transition-colors">
                        <td className="py-3 px-4 font-mono font-semibold text-white whitespace-nowrap">
                          #{formatShortId(c.id)}
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <Link
                            to={`/admin/complaints?id=${c.id}`}
                            className="font-medium text-white hover:underline line-clamp-1"
                          >
                            {c.title}
                          </Link>
                        </td>
                        <td className="py-3 px-4">{formatCategoryLabel(c.category)}</td>
                        <td className="py-3 px-4">{c.student_name || 'Student'}</td>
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
    </div>
  );
}
