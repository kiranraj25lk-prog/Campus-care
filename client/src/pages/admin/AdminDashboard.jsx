import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import {
  FileText,
  Clock,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  PieChart as PieIcon,
  BarChart2,
  UserCheck,
  Flame,
  Star,
  EyeOff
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
import { api } from '../../api/client';
import { useTheme } from '../../context/ThemeContext';

export default function AdminDashboard() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    in_progress: 0,
    resolved: 0,
    escalated: 0,
    avgRating: 0,
    ratingCount: 0,
    avgResolutionDays: 1.5
  });
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const { isDark } = useTheme();

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const data = await api.get('/stats/overview');
      setStats(data.stats || {});
      setCategoryData(data.categoryData || []);
      setMonthlyData(data.monthlyData || []);
      setRecentComplaints(data.recentComplaints || []);
    } catch (err) {
      console.error('Error fetching admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const clearanceRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;

  // Recharts styling for Liquid Glass UI
  const tickColor = '#94A3B8';
  const gridColor = 'rgba(255, 255, 255, 0.08)';
  const tooltipBg = '#0B1020';
  const tooltipBorder = 'rgba(255, 255, 255, 0.18)';

  return (
    <div className="min-h-screen flex liquid-bg text-slate-100 transition-colors">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onToggleMobileSidebar={() => setMobileOpen(true)}
          pageTitle="Warden & Admin Dashboard"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Welcome Banner */}
          <div className="liquid-glass-card rounded-[28px] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Grievance Administration Desk
              </h2>
              <p className="text-xs sm:text-sm text-slate-300/80 mt-1">
                Real-time campus maintenance metrics, department ticket routing, and resolution status.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/admin/analytics"
                className="liquid-glass-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white"
              >
                <TrendingUp className="w-4 h-4 text-violet-300" />
                View Analytics
              </Link>
              <Link
                to="/admin/complaints?action=assign"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-violet-400 via-violet-500 to-purple-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_0_24px_rgba(139,92,246,0.55)] hover:shadow-[0_0_32px_rgba(167,139,250,0.85)] transition-all"
              >
                <UserCheck className="w-4 h-4" />
                Assign Complaints
              </Link>
            </div>
          </div>

          {/* 5 Summary Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            <StatCard
              title="Total"
              value={stats.total}
              icon={FileText}
              color="blue"
              subtext="All tickets logged"
            />
            <StatCard
              title="Pending"
              value={stats.pending}
              icon={Clock}
              color="rose"
              subtext="Awaiting review"
            />
            <StatCard
              title="In Progress"
              value={stats.in_progress}
              icon={RefreshCw}
              color="amber"
              subtext="Under investigation"
            />
            <StatCard
              title="Resolved"
              value={stats.resolved}
              icon={CheckCircle2}
              color="emerald"
              subtext={`${clearanceRate}% clearance`}
            />
            <StatCard
              title="Escalated"
              value={stats.escalated}
              icon={Flame}
              color="orange"
              subtext="Exceeded 3-day SLA"
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Complaints by Category (Pie Chart) */}
            <div className="liquid-glass-card rounded-[28px] p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-violet-400/15 border border-violet-300/35 text-violet-300 flex items-center justify-center">
                    <PieIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Complaints by Category
                    </h3>
                    <p className="text-[11px] text-slate-400">Distribution across campus divisions</p>
                  </div>
                </div>
                <Link
                  to="/admin/analytics"
                  className="text-xs font-semibold text-violet-300 hover:text-violet-200 flex items-center gap-1"
                >
                  Details <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="h-64 w-full flex-1">
                {categoryData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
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
                          borderRadius: '0.75rem',
                          color: '#fff',
                          fontSize: '12px'
                        }}
                      />
                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                        wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Monthly Trend (Bar Chart) */}
            <div className="liquid-glass-card rounded-[28px] p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-400/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center">
                    <BarChart2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Monthly Inflow vs. Resolution
                    </h3>
                    <p className="text-[11px] text-slate-400">Resolution performance across semesters</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-emerald-400/15 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {clearanceRate}% Cleared
                </div>
              </div>

              <div className="h-64 w-full flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis dataKey="month" tick={{ fill: tickColor, fontSize: 11 }} />
                    <YAxis tick={{ fill: tickColor, fontSize: 11 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: tooltipBorder,
                        borderRadius: '0.75rem',
                        color: '#fff',
                        fontSize: '12px'
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="total" name="Total Inflow" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="resolved" name="Resolved" fill="#10B981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Complaints Table */}
          <div className="liquid-glass-card rounded-[28px] overflow-hidden">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Recent Grievance Submissions
                </h3>
                <p className="text-xs text-slate-300/75 mt-0.5">
                  Latest tickets submitted across campus divisions
                </p>
              </div>
              <Link
                to="/admin/complaints"
                className="liquid-glass-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-violet-200"
              >
                View all tickets <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.04] text-slate-300 font-bold uppercase tracking-wider border-b border-white/10 select-none">
                  <tr>
                    <th className="py-3 px-4">Ticket</th>
                    <th className="py-3 px-4">Title</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Complainant</th>
                    <th className="py-3 px-4 text-center">Priority</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-slate-200">
                  {recentComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-xs text-slate-400">
                        No recent complaints logged.
                      </td>
                    </tr>
                  ) : (
                    recentComplaints.map((c) => (
                      <tr key={c.id} className="hover:bg-white/[0.05] transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-violet-300 whitespace-nowrap">
                          {c.id}
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <Link
                            to={`/admin/complaints?id=${c.id}`}
                            className="font-semibold text-white hover:text-violet-300 transition-colors line-clamp-1"
                          >
                            {c.title}
                          </Link>
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-300">
                          {c.category}
                        </td>
                        <td className="py-3 px-4 text-slate-300/80">
                          {c.is_anonymous === 1 ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-400">
                              <EyeOff className="w-3 h-3" /> Anonymous
                            </span>
                          ) : (
                            c.student_name || 'Student'
                          )}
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
    </div>
  );
}
