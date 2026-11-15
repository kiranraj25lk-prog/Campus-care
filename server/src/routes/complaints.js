import express from 'express';
import { db, generateComplaintId } from '../db/index.js';
import { authenticateToken, requireAdmin, requireStaffOrAdmin } from '../middleware/auth.js';
import { uploadComplaintImages } from '../middleware/upload.js';
import { complaintSubmissionLimiter } from '../middleware/rateLimiter.js';
import { formatDDMMYYYY, parseDDMMYYYY } from '../utils/date.js';
import { sanitizeString } from '../utils/sanitize.js';
import { getAssignmentForCategory } from '../config/categoryMapping.js';
import { checkAndEscalateComplaints } from '../services/escalation.js';

const router = express.Router();

/**
 * Helper: Masks student details if the complaint is marked anonymous
 * and the requester is an administrator or a different student.
 */
function sanitizeComplaintForUser(complaint, currentUser) {
  if (!complaint) return complaint;
  const isOwner = currentUser.role === 'student' && complaint.user_id === currentUser.id;

  if (complaint.is_anonymous && !isOwner) {
    return {
      ...complaint,
      student_name: 'Anonymous Student',
      student_email: 'Protected (Anonymous)',
      student_branch: 'Confidential',
      student_semester: 'Confidential'
    };
  }
  return complaint;
}

/**
 * GET /api/complaints
 * Fetch complaints with rich filtering, search, and sorting.
 * Query params: status, category, priority, department_id, start_date, end_date, search, sort
 */
router.get('/', authenticateToken, (req, res) => {
  try {
    const {
      status,
      category,
      priority,
      department_id,
      start_date,
      end_date,
      search,
      sort = 'newest'
    } = req.query;

    const isStudent = req.user.role === 'student';

    let sql = `
      SELECT
        c.id,
        c.user_id,
        c.title,
        c.category,
        c.description,
        c.image_path,
        c.priority,
        c.status,
        c.department_id,
        c.admin_remarks,
        c.created_at,
        c.updated_at,
        c.assigned_to,
        c.is_anonymous,
        c.feedback_rating,
        c.feedback_comment,
        c.feedback_submitted_at,
        u.name AS student_name,
        u.email AS student_email,
        u.branch AS student_branch,
        u.semester AS student_semester,
        d.name AS department_name
      FROM complaints c
      LEFT JOIN users u ON c.user_id = u.id
      LEFT JOIN departments d ON c.department_id = d.id
      WHERE 1=1
    `;

    const params = [];

    // Students only view their own lodged complaints
    if (isStudent) {
      sql += ' AND c.user_id = ?';
      params.push(req.user.id);
    }

    // Status filter
    if (status && status !== 'All') {
      sql += ' AND c.status = ?';
      params.push(status);
    }

    // Category filter
    if (category && category !== 'All') {
      sql += ' AND c.category = ?';
      params.push(category);
    }

    // Priority filter
    if (priority && priority !== 'All') {
      sql += ' AND c.priority = ?';
      params.push(priority);
    }

    // Department filter
    if (department_id && department_id !== 'All') {
      sql += ' AND c.department_id = ?';
      params.push(parseInt(department_id, 10));
    }

    // Keyword or Complaint ID Search
    if (search && search.trim() !== '') {
      const q = `%${search.trim().toLowerCase()}%`;
      sql += ` AND (
        LOWER(c.id) LIKE ? OR
        LOWER(c.title) LIKE ? OR
        LOWER(c.description) LIKE ? OR
        LOWER(c.category) LIKE ? OR
        LOWER(COALESCE(c.assigned_to, '')) LIKE ? OR
        LOWER(COALESCE(d.name, '')) LIKE ? OR
        (c.is_anonymous = 0 AND LOWER(COALESCE(u.name, '')) LIKE ?)
      )`;
      params.push(q, q, q, q, q, q, q);
    }

    // Sort order
    if (sort === 'oldest') {
      sql += ' ORDER BY c.id ASC';
    } else {
      sql += ' ORDER BY c.id DESC';
    }

    let complaints = db.prepare(sql).all(...params);

    // Date range filtering (in-memory parse for reliable DD-MM-YYYY comparisons)
    if (start_date || end_date) {
      const start = start_date ? new Date(start_date) : null;
      const end = end_date ? new Date(end_date) : null;
      if (end) {
        end.setHours(23, 59, 59, 999);
      }

      complaints = complaints.filter(c => {
        if (!c.created_at) return true;
        const cDate = parseDDMMYYYY(c.created_at);
        if (start && cDate < start) return false;
        if (end && cDate > end) return false;
        return true;
      });
    }

    // Sanitize anonymous records for admin or other viewers
    const sanitized = complaints.map(c => sanitizeComplaintForUser(c, req.user));

    return res.json(sanitized);
  } catch (err) {
    console.error('Fetch complaints error:', err);
    return res.status(500).json({ error: 'Failed to fetch complaints list.' });
  }
});

/**
 * GET /api/complaints/:id
 * Retrieve comprehensive complaint record including attachments and timeline history.
 */
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;

    const complaint = db.prepare(`
      SELECT
        c.*,
        u.name AS student_name,
        u.email AS student_email,
        u.branch AS student_branch,
        u.semester AS student_semester,
        d.name AS department_name,
        d.head_name AS department_head,
        d.contact_email AS department_email
      FROM complaints c
      LEFT JOIN users u ON c.user_id = u.id
      LEFT JOIN departments d ON c.department_id = d.id
      WHERE c.id = ?
    `).get(id);

    if (!complaint) {
      return res.status(404).json({ error: 'Complaint ticket not found.' });
    }

    // Authorization: Students can only view their own complaints
    if (req.user.role === 'student' && complaint.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to view this complaint ticket.' });
    }

    // Fetch all uploaded attachments
    const attachments = db.prepare(`
      SELECT id, file_path, file_name, file_size, created_at
      FROM complaint_attachments
      WHERE complaint_id = ?
    `).all(id);

    // Fallback if legacy record only had single image_path
    if (attachments.length === 0 && complaint.image_path) {
      attachments.push({
        id: 0,
        file_path: complaint.image_path,
        file_name: 'Attachment 1',
        file_size: null,
        created_at: complaint.created_at
      });
    }

    // Fetch complaint history / audit trail
    const history = db.prepare(`
      SELECT id, action, from_status, to_status, remarks, actor_name, created_at
      FROM complaint_history
      WHERE complaint_id = ?
      ORDER BY id ASC
    `).all(id);

    const safeComplaint = sanitizeComplaintForUser(complaint, req.user);
    safeComplaint.attachments = attachments;
    safeComplaint.history = history;

    return res.json(safeComplaint);
  } catch (err) {
    console.error('Fetch complaint by id error:', err);
    return res.status(500).json({ error: 'Failed to fetch complaint details.' });
  }
});

/**
 * POST /api/complaints
 * Student lodges a new complaint with auto-assignment, multi-image attachments (up to 3),
 * optional anonymity, and rate-limiting.
 */
router.post('/', authenticateToken, complaintSubmissionLimiter, (req, res) => {
  uploadComplaintImages(req, res, (uploadErr) => {
    if (uploadErr) {
      return res.status(400).json({ error: uploadErr.message });
    }

    try {
      const {
        title,
        category,
        description,
        priority = 'Medium',
        is_anonymous = 'false'
      } = req.body;

      // Validation
      const cleanTitle = sanitizeString(title);
      const cleanDesc = sanitizeString(description);
      const cleanCategory = sanitizeString(category);

      if (!cleanTitle) {
        return res.status(400).json({ error: 'Complaint title is required.' });
      }
      if (!cleanCategory) {
        return res.status(400).json({ error: 'Please select a valid complaint category.' });
      }
      if (!cleanDesc) {
        return res.status(400).json({ error: 'Detailed complaint description is required.' });
      }

      const validPriorities = ['Low', 'Medium', 'High'];
      const chosenPriority = validPriorities.includes(priority) ? priority : 'Medium';
      const isAnonymous = is_anonymous === 'true' || is_anonymous === '1' || is_anonymous === true ? 1 : 0;

      // Rule 1: Auto-assign by category
      const assignment = getAssignmentForCategory(cleanCategory);
      let deptRow = null;
      if (assignment.departmentName) {
        deptRow = db.prepare('SELECT id, name FROM departments WHERE LOWER(name) = ?').get(assignment.departmentName.toLowerCase());
      }
      if (!deptRow) {
        deptRow = db.prepare('SELECT id, name FROM departments LIMIT 1').get();
      }

      const departmentId = deptRow ? deptRow.id : null;
      const assignedAuthority = assignment.authority || 'Admin';

      // Gather uploaded attachments (up to 3)
      const uploadedFiles = [];
      if (req.files) {
        if (Array.isArray(req.files['images'])) {
          uploadedFiles.push(...req.files['images']);
        }
        if (Array.isArray(req.files['image'])) {
          uploadedFiles.push(...req.files['image']);
        }
      }

      const complaintId = generateComplaintId();
      const todayDate = formatDDMMYYYY();
      const primaryImagePath = uploadedFiles.length > 0 ? `/uploads/${uploadedFiles[0].filename}` : null;

      // Insert primary complaint record
      db.prepare(`
        INSERT INTO complaints (
          id, user_id, title, category, description, image_path, priority,
          status, department_id, admin_remarks, created_at, updated_at,
          assigned_to, is_anonymous
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending', ?, NULL, ?, ?, ?, ?)
      `).run(
        complaintId,
        req.user.id,
        cleanTitle,
        cleanCategory,
        cleanDesc,
        primaryImagePath,
        chosenPriority,
        departmentId,
        todayDate,
        todayDate,
        assignedAuthority,
        isAnonymous
      );

      // Store multiple attachments in complaint_attachments table
      for (const file of uploadedFiles) {
        db.prepare(`
          INSERT INTO complaint_attachments (complaint_id, file_path, file_name, file_size, created_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(
          complaintId,
          `/uploads/${file.filename}`,
          file.originalname || file.filename,
          file.size || 0,
          todayDate
        );
      }

      // Record in complaint history
      db.prepare(`
        INSERT INTO complaint_history (
          complaint_id, action, from_status, to_status, remarks, actor_name, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        complaintId,
        'Submitted & Auto-Assigned',
        null,
        'Pending',
        `Complaint submitted and automatically assigned to ${assignedAuthority} (${deptRow ? deptRow.name : 'General'}).`,
        isAnonymous ? 'Student (Anonymous)' : req.user.name,
        todayDate
      );

      // In-app notification for the student
      db.prepare(`
        INSERT INTO notifications (user_id, message, is_read, created_at)
        VALUES (?, ?, 0, ?)
      `).run(
        req.user.id,
        `Your grievance ${complaintId} ("${cleanTitle.slice(0, 30)}...") has been received and routed to ${assignedAuthority}.`,
        todayDate
      );

      // Fetch created record
      const created = db.prepare(`
        SELECT c.*, u.name AS student_name, d.name AS department_name
        FROM complaints c
        LEFT JOIN users u ON c.user_id = u.id
        LEFT JOIN departments d ON c.department_id = d.id
        WHERE c.id = ?
      `).get(complaintId);

      return res.status(201).json({
        message: 'Complaint submitted and auto-assigned successfully.',
        complaint: created
      });
    } catch (err) {
      console.error('Create complaint error:', err);
      return res.status(500).json({ error: 'Failed to process complaint submission.' });
    }
  });
});

/**
 * POST /api/complaints/:id/feedback
 * Submit a 1-5 star rating and comment after a complaint has been marked Resolved.
 */
router.post('/:id/feedback', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(id);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    if (complaint.user_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only submit feedback for your own complaint.' });
    }

    if (complaint.status !== 'Resolved') {
      return res.status(400).json({ error: 'Feedback can only be provided after a complaint is marked Resolved.' });
    }

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: 'Please provide a valid rating between 1 and 5 stars.' });
    }

    const cleanComment = sanitizeString(comment || '');
    const todayDate = formatDDMMYYYY();

    db.prepare(`
      UPDATE complaints
      SET feedback_rating = ?,
          feedback_comment = ?,
          feedback_submitted_at = ?
      WHERE id = ?
    `).run(numericRating, cleanComment, todayDate, id);

    // Record in history audit
    db.prepare(`
      INSERT INTO complaint_history (
        complaint_id, action, from_status, to_status, remarks, actor_name, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      'Feedback Submitted',
      complaint.status,
      complaint.status,
      `Student rated resolution ${numericRating}/5 stars. Comment: "${cleanComment || 'No comment provided'}"`,
      complaint.is_anonymous ? 'Student (Anonymous)' : req.user.name,
      todayDate
    );

    return res.json({
      message: 'Thank you! Your feedback has been recorded.',
      rating: numericRating,
      comment: cleanComment
    });
  } catch (err) {
    console.error('Feedback submission error:', err);
    return res.status(500).json({ error: 'Failed to record feedback.' });
  }
});

/**
 * PUT /api/complaints/:id/status
 * Update complaint status and administrative remarks (Admin & Staff).
 */
router.put('/:id/status', authenticateToken, requireStaffOrAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { status, admin_remarks } = req.body;

    const validStatuses = ['Pending', 'In Progress', 'Resolved', 'Escalated'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be Pending, In Progress, Resolved, or Escalated.' });
    }

    const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(id);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    const cleanRemarks = sanitizeString(admin_remarks !== undefined ? admin_remarks : '');
    const todayDate = formatDDMMYYYY();

    db.prepare(`
      UPDATE complaints
      SET status = ?,
          admin_remarks = COALESCE(?, admin_remarks),
          updated_at = ?
      WHERE id = ?
    `).run(status, cleanRemarks || null, todayDate, id);

    // Record in history
    db.prepare(`
      INSERT INTO complaint_history (
        complaint_id, action, from_status, to_status, remarks, actor_name, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      'Status Changed',
      complaint.status,
      status,
      cleanRemarks ? `Status changed to ${status}. Remarks: ${cleanRemarks}` : `Status changed to ${status}.`,
      req.user.name,
      todayDate
    );

    // Notify student
    db.prepare(`
      INSERT INTO notifications (user_id, message, is_read, created_at)
      VALUES (?, ?, 0, ?)
    `).run(
      complaint.user_id,
      `Status update for ${id}: Changed to "${status}" by administration.`,
      todayDate
    );

    const updated = db.prepare(`
      SELECT c.*, u.name AS student_name, d.name AS department_name
      FROM complaints c
      LEFT JOIN users u ON c.user_id = u.id
      LEFT JOIN departments d ON c.department_id = d.id
      WHERE c.id = ?
    `).get(id);

    return res.json({ message: 'Complaint status updated successfully.', complaint: updated });
  } catch (err) {
    console.error('Update status error:', err);
    return res.status(500).json({ error: 'Failed to update complaint status.' });
  }
});

/**
 * PUT /api/complaints/:id/assign
 * Manual reassignment of department and authority (Admin & Staff).
 */
router.put('/:id/assign', authenticateToken, requireStaffOrAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { department_id, assigned_to, admin_remarks, status } = req.body;

    const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(id);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    const dept = db.prepare('SELECT * FROM departments WHERE id = ?').get(department_id);
    if (!dept) {
      return res.status(400).json({ error: 'Invalid department ID.' });
    }

    const cleanRemarks = sanitizeString(admin_remarks !== undefined ? admin_remarks : '');
    const targetAuthority = sanitizeString(assigned_to || dept.head_name || 'Designated Lead');
    const todayDate = formatDDMMYYYY();
    const newStatus = status || (complaint.status === 'Pending' ? 'In Progress' : complaint.status);

    db.prepare(`
      UPDATE complaints
      SET department_id = ?,
          assigned_to = ?,
          status = ?,
          admin_remarks = COALESCE(?, admin_remarks),
          updated_at = ?
      WHERE id = ?
    `).run(department_id, targetAuthority, newStatus, cleanRemarks || null, todayDate, id);

    // Record in history audit
    db.prepare(`
      INSERT INTO complaint_history (
        complaint_id, action, from_status, to_status, remarks, actor_name, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      'Reassigned',
      complaint.status,
      newStatus,
      `Reassigned to "${targetAuthority}" in department "${dept.name}". ${cleanRemarks ? `Notes: ${cleanRemarks}` : ''}`,
      req.user.name,
      todayDate
    );

    // Notify student
    db.prepare(`
      INSERT INTO notifications (user_id, message, is_read, created_at)
      VALUES (?, ?, 0, ?)
    `).run(
      complaint.user_id,
      `Your complaint ${id} has been routed to ${targetAuthority} (${dept.name}).`,
      todayDate
    );

    const updated = db.prepare(`
      SELECT c.*, u.name AS student_name, d.name AS department_name
      FROM complaints c
      LEFT JOIN users u ON c.user_id = u.id
      LEFT JOIN departments d ON c.department_id = d.id
      WHERE c.id = ?
    `).get(id);

    return res.json({ message: `Assigned complaint to ${dept.name} (${targetAuthority}).`, complaint: updated });
  } catch (err) {
    console.error('Assign complaint error:', err);
    return res.status(500).json({ error: 'Failed to reassign complaint.' });
  }
});

/**
 * POST /api/complaints/check-escalations
 * Manually trigger SLA escalation check (Admin only).
 */
router.post('/check-escalations', authenticateToken, requireAdmin, (req, res) => {
  try {
    const result = checkAndEscalateComplaints();
    return res.json({
      message: 'Escalation audit completed.',
      result
    });
  } catch (err) {
    console.error('Check escalations error:', err);
    return res.status(500).json({ error: 'Failed to run escalation audit.' });
  }
});

/**
 * DELETE /api/complaints/:id
 * Delete or withdraw complaint.
 */
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(id);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    if (req.user.role !== 'admin' && (complaint.user_id !== req.user.id || complaint.status !== 'Pending')) {
      return res.status(403).json({ error: 'Only pending complaints can be withdrawn by student, or deleted by admin.' });
    }

    db.prepare('DELETE FROM complaints WHERE id = ?').run(id);
    return res.json({ message: `Complaint ${id} removed successfully.` });
  } catch (err) {
    console.error('Delete complaint error:', err);
    return res.status(500).json({ error: 'Failed to delete complaint.' });
  }
});

export default router;
