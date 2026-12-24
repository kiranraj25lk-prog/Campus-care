import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import StatCard from '../../components/StatCard';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  TrendingUp,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Star,
  Flame,
  Award,
  Calendar,
  Layers
} from 'lucide-react';
import {
  COMPLAINT_CATEGORIES,
  STATUS_OPTIONS,
  fetchAllComplaintsWithProfiles,
  formatCategoryLabel,
  formatStatusLabel
} from '../../lib/complaintHelpers';
import { useTheme } from '../../context/ThemeContext';

const CHART_COLORS = ['#FFFFFF', '#A3A3A3', '#737373', '#525252', '#D4D4D4'];

export default function AnalyticsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allComplaints, setAllComplaints] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { isDark } = useTheme();

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const rows = await fetchAllComplaintsWithProfiles();
      setAllComplaints(rows);
    } catch (err) {
      console.error('Failed to load analytics data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const filtered = React.useMemo(() => {
    return allComplaints.filter((c) => {
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (dateFrom && new Date(c.created_at) < new Date(dateFrom)) return false;
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        if (new Date(c.created_at) > end) return false;
      }
      return true;
    });
  }, [allComplaints, categoryFilter, statusFilter, dateFrom, dateTo]);

  const stats = React.useMemo(() => {
    const rated = filtered.filter((c) => Number(c.rating) >= 1);
    const avgRating = rated.length
      ? Number((rated.reduce((s, c) => s + Number(c.rating), 0) / rated.length).toFixed(1))
      : 0;
    const resolvedWithDates = filtered.filter((c) => c.status === 'resolved' && c.updated_at && c.created_at);
    const avgResolutionDays = resolvedWithDates.length
      ? Number(
          (
            resolvedWithDates.reduce(
              (s, c) => s + Math.max(0.1, (new Date(c.updated_at) - new Date(c.created_at)) / 86400000),
              0
            ) / resolvedWithDates.length
          ).toFixed(1)
        )
      : 0;

    return {
      total: filtered.length,
      pending: filtered.filter((c) => c.status === 'pending').length,
      in_progress: filtered.filter((c) => c.status === 'in_progress').length,
      resolved: filtered.filter((c) => c.status === 'resolved').length,
      escalated: filtered.filter((c) => c.status === 'escalated').length,
      overdue: filtered.filter((c) => c.is_overdue).length,
      avgRating,
      ratingCount: rated.length,
      avgResolutionDays
    };
  }, [filtered]);

  const categoryData = React.useMemo(() => {
    const counts = {};
    filtered.forEach((c) => {
      const label = formatCategoryLabel(c.category);
      counts[label] = (counts[label] || 0) + 1;
    });
    return Object.entries(counts).map(([category, count], i) => ({
      category,
      count,
      color: CHART_COLORS[i % CHART_COLORS.length]
    }));
  }, [filtered]);

  const statusData = React.useMemo(() => {
    const counts = {};
    filtered.forEach((c) => {
      const label = formatStatusLabel(c.status);
      counts[label] = (counts[label] || 0) + 1;
    });
    return Object.entries(counts).map(([status, count], i) => ({
      status,
      count,
      color: CHART_COLORS[i % CHART_COLORS.length]
    }));
  }, [filtered]);

  const monthlyData = React.useMemo(() => {
    const map = {};
    filtered.forEach((c) => {
      const d = new Date(c.created_at);
      if (Number.isNaN(d.getTime())) return;
      const month = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      if (!map[month]) map[month] = { month, total: 0, resolved: 0 };
      map[month].total += 1;
      if (c.status === 'resolved') map[month].resolved += 1;
    });
    return Object.values(map);
  }, [filtered]);

  const clearanceRate = stats.total > 0
    ? Math.round((stats.resolved / stats.total) * 100)
    : 0;

  // Recharts theme colors
  const tickColor = '#A3A3A3';
  const gridColor = 'rgba(255, 255, 255, 0.08)';
  const tooltipBg = '#0A0A0C';
  const tooltipBorder = 'rgba(255, 255, 255, 0.18)';

  return (
    <div className="min-h-screen flex portfolite-wave-bg text-white transition-colors">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onToggleMobileSidebar={() => setMobileOpen(true)}
          pageTitle="Institutional Analytics"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto space-y-6">
          {/* Header Card */}
          <div className="pf-card pf-fade-up p-6 border border-white/15  flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-neutral-200" />
                Grievance Redressal Analytics & Insights
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                Deep-dive institutional KPI analysis: volume by category, clearance rate, resolution timeline, and student ratings.
              </p>
            </div>
          </div>

          {/* 4 Summary Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <StatCard
              title="Total Complaints"
              value={stats.total}
              icon={FileText}
              color="blue"
              subtext="Lifetime tickets lodged"
            />
            <StatCard
              title="Clearance Rate"
              value={`${clearanceRate}%`}
              icon={CheckCircle2}
              color="emerald"
              subtext={`${stats.resolved} of ${stats.total} resolved`}
            />
            <StatCard
              title="Avg. Resolution Time"
              value={`${stats.avgResolutionDays} Days`}
              icon={Clock}
              color="indigo"
              subtext="Average time to resolution"
            />
            <StatCard
              title="Student Rating"
              value={stats.avgRating > 0 ? `${stats.avgRating} / 5.0` : 'Unrated'}
              icon={Star}
              color="amber"
              subtext={`${stats.ratingCount} student review${stats.ratingCount === 1 ? '' : 's'}`}
            />
          </div>

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center text-neutral-400">
              <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin mb-3" />
              <span className="text-sm">Calculating institutional trends...</span>
            </div>
          ) : (
            <>
              {/* Row 1: Complaints per Category (Bar) & Status Breakdown (Pie) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 1. Complaints Per Category (Bar Chart) */}
                <div className="pf-card pf-fade-up p-6 border border-white/15 ">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Layers className="w-4 h-4 text-neutral-200" />
                        Complaints per Category
                      </h3>
                      <p className="text-xs text-neutral-400 mt-0.5">
                        Distribution across academic and facility categories
                      </p>
                    </div>
                  </div>

                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                        <XAxis
                          dataKey="name"
                          angle={-25}
                          textAnchor="end"
                          tick={{ fill: tickColor, fontSize: 10 }}
                          interval={0}
                        />
                        <YAxis tick={{ fill: tickColor, fontSize: 11 }} allowDecimals={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: tooltipBg,
                            borderColor: tooltipBorder,
                            borderRadius: '0.75rem',
                            color: isDark ? '#fff' : '#000',
                            fontSize: '12px'
                          }}
                        />
                        <Bar dataKey="value" name="Complaints" radius={[4, 4, 0, 0]}>
                          {categoryData.map((entry, index) => (
                            <Cell key={`bar-cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 2. Pending vs Resolved vs In Progress vs Escalated (Pie Chart) */}
                <div className="pf-card pf-fade-up p-6 border border-white/15 ">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        Complaint Status Breakdown
                      </h3>
                      <p className="text-xs text-neutral-400 mt-0.5">
                        Pending (Red), In Progress (Yellow), Resolved (Green), Escalated (Orange)
                      </p>
                    </div>
                  </div>

                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={95}
                          innerRadius={45}
                          paddingAngle={3}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          labelLine={false}
                        >
                          {statusData.map((entry, index) => (
                            <Cell key={`pie-cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: tooltipBg,
                            borderColor: tooltipBorder,
                            borderRadius: '0.75rem',
                            color: isDark ? '#fff' : '#000',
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
                  </div>
                </div>
              </div>

              {/* Row 2: Complaints per Month (Line Chart) */}
              <div className="pf-card pf-fade-up p-6 border border-white/15 ">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-neutral-200" />
                      Monthly Grievance Inflow & Resolution Trend
                    </h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Chronological progression of total grievances logged vs resolved per month
                    </p>
                  </div>
                </div>

                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyData} margin={{ top: 10, right: 30, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                      <XAxis dataKey="month" tick={{ fill: tickColor, fontSize: 11 }} />
                      <YAxis tick={{ fill: tickColor, fontSize: 11 }} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: tooltipBg,
                          borderColor: tooltipBorder,
                          borderRadius: '0.75rem',
                          color: isDark ? '#fff' : '#000',
                          fontSize: '12px'
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Line
                        type="monotone"
                        dataKey="total"
                        name="Total Inflow"
                        stroke="#FFFFFF"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="resolved"
                        name="Resolved"
                        stroke="#10B981"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Row 3: SLA Performance & Benchmarks */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-5 rounded-[24px] pf-card border border-white/15  flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 border border-orange-200 dark:border-orange-900">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                      SLA Escalation Alert
                    </span>
                    <span className="text-2xl font-bold text-white block">
                      {stats.escalated} Escalated
                    </span>
                    <span className="text-[11px] text-neutral-400 mt-1 block">
                      Complaints exceeding default 3-day turnaround time
                    </span>
                  </div>
                </div>

                <div className="p-5 rounded-[24px] pf-card border border-white/15  flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/10 text-neutral-200 flex items-center justify-center shrink-0 border border-white/20">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                      Resolution Velocity
                    </span>
                    <span className="text-2xl font-bold text-white block">
                      {stats.avgResolutionDays} Days
                    </span>
                    <span className="text-[11px] text-neutral-400 mt-1 block">
                      Mean duration from submission to closure
                    </span>
                  </div>
                </div>

                <div className="p-5 rounded-[24px] pf-card border border-white/15  flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-200 dark:border-amber-900">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                      Student Satisfaction
                    </span>
                    <span className="text-2xl font-bold text-white block">
                      {stats.avgRating > 0 ? `${stats.avgRating} / 5.0` : 'No reviews'}
                    </span>
                    <span className="text-[11px] text-neutral-400 mt-1 block">
                      Based on verified post-resolution ratings
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
