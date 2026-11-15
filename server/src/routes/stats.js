import express from 'express';
import { db } from '../db/index.js';
import { authenticateToken } from '../middleware/auth.js';
import { parseDDMMYYYY } from '../utils/date.js';

const router = express.Router();

router.get('/overview', authenticateToken, (req, res) => {
  try {
    const isStudent = req.user.role === 'student';
    const userId = req.user.id;

    // 1. Core Counts: Total, Pending, In Progress, Resolved, Escalated
    let statSql = `
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS in_progress,
        SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) AS resolved,
        SUM(CASE WHEN status = 'Escalated' THEN 1 ELSE 0 END) AS escalated
      FROM complaints
    `;
    const statParams = [];
    if (isStudent) {
      statSql += ' WHERE user_id = ?';
      statParams.push(userId);
    }
    const counts = db.prepare(statSql).get(...statParams) || {
      total: 0,
      pending: 0,
      in_progress: 0,
      resolved: 0,
      escalated: 0
    };

    // 2. Feedback Ratings Overview
    let feedbackSql = `
      SELECT
        AVG(feedback_rating) AS avg_rating,
        COUNT(feedback_rating) AS rating_count
      FROM complaints
      WHERE feedback_rating IS NOT NULL
    `;
    const feedbackParams = [];
    if (isStudent) {
      feedbackSql += ' AND user_id = ?';
      feedbackParams.push(userId);
    }
    const feedbackRow = db.prepare(feedbackSql).get(...feedbackParams);
    const avgRating = feedbackRow && feedbackRow.avg_rating ? Number(Number(feedbackRow.avg_rating).toFixed(1)) : 0;
    const ratingCount = feedbackRow && feedbackRow.rating_count ? Number(feedbackRow.rating_count) : 0;

    // 3. Average Resolution Time Calculation (for complaints marked 'Resolved')
    let resolvedSql = `
      SELECT created_at, updated_at
      FROM complaints
      WHERE status = 'Resolved'
    `;
    const resolvedParams = [];
    if (isStudent) {
      resolvedSql += ' AND user_id = ?';
      resolvedParams.push(userId);
    }
    const resolvedRows = db.prepare(resolvedSql).all(...resolvedParams);

    let totalResolutionDays = 0;
    let resolvedCountWithDates = 0;

    for (const row of resolvedRows) {
      if (row.created_at && row.updated_at) {
        const start = parseDDMMYYYY(row.created_at);
        const end = parseDDMMYYYY(row.updated_at);
        const diffMs = Math.max(0, end.getTime() - start.getTime());
        const days = diffMs / (1000 * 60 * 60 * 24);
        totalResolutionDays += days;
        resolvedCountWithDates++;
      }
    }

    const avgResolutionDays = resolvedCountWithDates > 0
      ? Number((totalResolutionDays / resolvedCountWithDates).toFixed(1))
      : 1.5; // realistic default baseline if newly seeded

    // 4. Category Distribution (for Bar / Pie Charts)
    let catSql = `
      SELECT category, COUNT(*) AS count
      FROM complaints
    `;
    const catParams = [];
    if (isStudent) {
      catSql += ' WHERE user_id = ?';
      catParams.push(userId);
    }
    catSql += ' GROUP BY category ORDER BY count DESC';
    const rawCategories = db.prepare(catSql).all(...catParams);

    const categoryColors = {
      'Classroom': '#1D63E9',
      'Hostel': '#0B1F3A',
      'Wi-Fi/Network': '#0284C7',
      'Lab': '#7C3AED',
      'Canteen': '#F59E0B',
      'Electrical': '#EF4444',
      'Plumbing': '#10B981',
      'Academic/Faculty': '#6366F1',
      'Other': '#64748B'
    };

    const categoryData = rawCategories.map(c => ({
      name: c.category,
      value: c.count,
      count: c.count,
      color: categoryColors[c.category] || '#64748B'
    }));

    // 5. Status Breakdown Data (for Pie Chart)
    const statusData = [
      { name: 'Pending', value: counts.pending || 0, color: '#EF4444' }, // Red
      { name: 'In Progress', value: counts.in_progress || 0, color: '#F59E0B' }, // Yellow
      { name: 'Resolved', value: counts.resolved || 0, color: '#10B981' }, // Green
      { name: 'Escalated', value: counts.escalated || 0, color: '#F97316' } // Orange
    ];

    // 6. Monthly Trend Data (for Line Chart)
    const allComplaintsForMonthly = db.prepare(`
      SELECT created_at, status
      FROM complaints
      ${isStudent ? 'WHERE user_id = ?' : ''}
    `).all(...(isStudent ? [userId] : []));

    const monthBuckets = {
      '07-2026': { month: 'Jul', total: 0, resolved: 0, pending: 0 },
      '08-2026': { month: 'Aug', total: 0, resolved: 0, pending: 0 },
      '09-2026': { month: 'Sep', total: 0, resolved: 0, pending: 0 },
      '10-2026': { month: 'Oct', total: 0, resolved: 0, pending: 0 },
      '11-2026': { month: 'Nov', total: 0, resolved: 0, pending: 0 }
    };

    for (const row of allComplaintsForMonthly) {
      if (row.created_at && row.created_at.includes('-')) {
        const parts = row.created_at.split('-');
        if (parts.length === 3) {
          const key = `${parts[1]}-${parts[2]}`;
          if (!monthBuckets[key]) {
            const mNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const mIndex = parseInt(parts[1], 10) - 1;
            monthBuckets[key] = { month: mNames[mIndex] || parts[1], total: 0, resolved: 0, pending: 0 };
          }
          monthBuckets[key].total += 1;
          if (row.status === 'Resolved') {
            monthBuckets[key].resolved += 1;
          } else {
            monthBuckets[key].pending += 1;
          }
        }
      }
    }

    const monthlyData = Object.values(monthBuckets);

    // 7. Recent Complaints for Dashboard Table
    let recentSql = `
      SELECT
        c.id,
        c.title,
        c.category,
        c.created_at AS date,
        c.status,
        c.priority,
        c.is_anonymous,
        c.assigned_to,
        u.name AS student_name,
        d.name AS department_name
      FROM complaints c
      LEFT JOIN users u ON c.user_id = u.id
      LEFT JOIN departments d ON c.department_id = d.id
    `;
    const recentParams = [];
    if (isStudent) {
      recentSql += ' WHERE c.user_id = ?';
      recentParams.push(userId);
    }
    recentSql += ' ORDER BY c.id DESC LIMIT 5';
    const rawRecent = db.prepare(recentSql).all(...recentParams);

    const recentComplaints = rawRecent.map(c => {
      if (c.is_anonymous && (req.user.role !== 'student' || req.user.id !== c.user_id)) {
        return { ...c, student_name: 'Anonymous Student' };
      }
      return c;
    });

    return res.json({
      stats: {
        total: counts.total || 0,
        pending: counts.pending || 0,
        in_progress: counts.in_progress || 0,
        resolved: counts.resolved || 0,
        escalated: counts.escalated || 0,
        avgRating,
        ratingCount,
        avgResolutionDays
      },
      statusData,
      categoryData,
      monthlyData,
      recentComplaints
    });
  } catch (err) {
    console.error('Fetch stats overview error:', err);
    return res.status(500).json({ error: 'Failed to fetch statistics.' });
  }
});

export default router;
