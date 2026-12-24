import express from 'express';
import { db } from '../db/index.js';
import { authenticateToken } from '../middleware/auth.js';
import {
  sendComplaintConfirmation,
  sendStatusChangeNotification,
  sendStaffAlert,
  getRecentEmailLogs
} from '../services/emailService.js';

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  try {
    const notifications = db.prepare(`
      SELECT id, user_id, message, is_read, created_at
      FROM notifications
      WHERE user_id = ?
      ORDER BY id DESC
      LIMIT 30
    `).all(req.user.id);

    const unreadCount = db.prepare(`
      SELECT COUNT(*) AS count
      FROM notifications
      WHERE user_id = ? AND is_read = 0
    `).get(req.user.id).count;

    return res.json({ notifications, unreadCount });
  } catch (err) {
    console.error('Fetch notifications error:', err);
    return res.status(500).json({ error: 'Failed to fetch notifications.' });
  }
});

router.put('/:id/read', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(id, req.user.id);
    return res.json({ message: 'Notification marked as read.' });
  } catch (err) {
    console.error('Mark notification read error:', err);
    return res.status(500).json({ error: 'Failed to update notification.' });
  }
});

router.put('/read-all', authenticateToken, (req, res) => {
  try {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.id);
    return res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    console.error('Mark all read error:', err);
    return res.status(500).json({ error: 'Failed to mark notifications read.' });
  }
});

// Email notification dispatch endpoint (confirmation, status_change, staff_new, staff_overdue)
router.post('/email', async (req, res) => {
  try {
    const { type, to, studentName, complaintId, title, category, priority, deadlineAt, oldStatus, newStatus, adminRemarks, toList, complaint } = req.body || {};
    if (!type) {
      return res.status(400).json({ error: 'Notification type is required.' });
    }

    let result;
    if (type === 'confirmation') {
      result = await sendComplaintConfirmation({ to, studentName, complaintId, title, category, priority, deadlineAt });
    } else if (type === 'status_change') {
      result = await sendStatusChangeNotification({ to, studentName, complaintId, title, oldStatus, newStatus, adminRemarks });
    } else if (type === 'staff_new' || type === 'staff_overdue') {
      result = await sendStaffAlert({
        toList,
        type: type === 'staff_overdue' ? 'overdue' : 'new',
        complaint: complaint || { id: complaintId, title, category, priority, deadline_at: deadlineAt }
      });
    } else {
      return res.status(400).json({ error: 'Unsupported email notification type.' });
    }

    return res.json(result);
  } catch (err) {
    console.error('Email notification dispatch error:', err);
    return res.status(500).json({ error: 'Failed to dispatch email notification.' });
  }
});

router.get('/email-logs', (_req, res) => {
  return res.json({ logs: getRecentEmailLogs() });
});

export default router;
