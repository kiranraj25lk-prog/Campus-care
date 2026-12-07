import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import {
  FileText,
  Clock,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  PieChart as PieIcon,
  BarChart2,
  AlertCircle
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';
import {
  fetchAllComplaintsWithProfiles,
  formatCategoryLabel,
  formatDate,
  formatShortId
} from '../../lib/complaintHelpers';
import { useTheme } from '../../context/ThemeContext';

const MONOCHROME_PIE_COLORS = ['#FFFFFF', '#A3A3A3', '#737373', '#525252', '#D4D4D4'];

export default function AdminDashboard() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [stats, setStats] = useState({ total: 0, pending: 0, in_progress: 0, resolved: 0 });
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { isDark } = useTheme();

  useEffect(() => {
    async function loadAdminDashboard() {
      try {
        setLoading(true);
        setError('');
        const rows = await fetchAllComplaintsWithProfiles();

        setStats({
          total: rows.length,
          pending: rows.filter((c) => c.status === 'pending').length,
          in_progress: rows.filter((c) => c.status === 'in_progress').length,
          resolved: rows.filter((c) => c.status === 'resolved').length
        });

        // Category breakdown
        const catCounts = {};
        rows.forEach((c) => {
          const label = formatCategoryLabel(c.category);
          catCounts[label] = (catCounts[label] || 0) + 1;
        });
        setCategoryData(
          Object.entries(catCounts).map(([name, value], idx) => ({
            name,
            value,
            color: MONOCHROME_PIE_COLORS[idx % MONOCHROME_PIE_COLORS.length]
          }))
        );

        // Monthly breakdown
        const monthMap = {};
        rows.forEach((c) => {
          const d = new Date(c.created_at);
          if (Number.isNaN(d.getTime())) return;
          const key = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
          if (!monthMap[key]) monthMap[key] = { month: key, total: 0, resolved: 0 };
          monthMap[key].total += 1;
          if (c.status === 'resolved') monthMap[key].resolved += 1;
        });
        setMonthlyData(Object.values(monthMap));

        setRecentComplaints(rows.slice(0, 6));
      } catch (err) {
        console.error('Error fetching admin dashboard:', err);
        setError(err.message || 'Failed to load complaints from Supabase.');
      } finally {
        setLoading(false);
      }
    }

    loadAdminDashboard();
  }, []);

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
          pageTitle="Admin Overview"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto space-y-6">
          {/* Welcome Banner */}
          <div className="pf-card pf-fade-up p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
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

          {/* 4 Summary Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard title="Total" value={stats.total} icon={FileText} subtext="All tickets logged" />
            <StatCard title="Pending" value={stats.pending} icon={Clock} subtext="Awaiting review" />
            <StatCard title="In Progress" value={stats.in_progress} icon={RefreshCw} subtext="Under investigation" />
            <StatCard title="Resolved" value={stats.resolved} icon={CheckCircle2} subtext={`${clearanceRate}% clearance`} />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
