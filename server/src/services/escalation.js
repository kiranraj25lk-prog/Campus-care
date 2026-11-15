import cron from 'node-cron';
import { db } from '../db/index.js';
import { ESCALATION_DAYS } from '../config.js';
import { getEscalationAuthority } from '../config/categoryMapping.js';
import { formatDDMMYYYY, parseDDMMYYYY } from '../utils/date.js';

/**
 * Checks for unresolved complaints that have exceeded the escalation SLA
 * (default 3 days, configurable via ESCALATION_DAYS environment variable).
 * Automatically marks them as "Escalated", reassigns to the next higher authority,
 * logs the event in complaint_history, and dispatches student notifications.
 */
export function checkAndEscalateComplaints() {
  try {
    const todayDate = formatDDMMYYYY();
    const now = new Date();

    // Fetch complaints that are still active (Pending or In Progress)
    const activeComplaints = db.prepare(`
      SELECT * FROM complaints
      WHERE status IN ('Pending', 'In Progress')
    `).all();

    const escalatedList = [];

    for (const complaint of activeComplaints) {
      if (!complaint.created_at) continue;

      const createdDate = parseDDMMYYYY(complaint.created_at);
      const diffTime = Math.abs(now.getTime() - createdDate.getTime());
      const elapsedDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (elapsedDays >= ESCALATION_DAYS) {
        const nextAuthority = getEscalationAuthority(complaint.assigned_to, complaint.category);
        const prevStatus = complaint.status;

        // 1. Update complaint status and assigned authority
        db.prepare(`
          UPDATE complaints
          SET status = 'Escalated',
              assigned_to = ?,
              updated_at = ?
          WHERE id = ?
        `).run(nextAuthority, todayDate, complaint.id);

        // 2. Record in audit trail history
        db.prepare(`
          INSERT INTO complaint_history (
            complaint_id, action, from_status, to_status, remarks, actor_name, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
          complaint.id,
          'Escalated',
          prevStatus,
          'Escalated',
          `Auto-escalated to ${nextAuthority} after remaining unresolved for ${elapsedDays} day(s) (SLA limit: ${ESCALATION_DAYS} days).`,
          'System SLA Engine',
          todayDate
        );

        // 3. Dispatch in-app notification to the student
        db.prepare(`
          INSERT INTO notifications (user_id, message, is_read, created_at)
          VALUES (?, ?, 0, ?)
        `).run(
          complaint.user_id,
          `Urgent Update: Complaint ${complaint.id} has been escalated to "${nextAuthority}" for priority resolution.`,
          todayDate
        );

        escalatedList.push({
          id: complaint.id,
          title: complaint.title,
          elapsedDays,
          assignedTo: nextAuthority
        });
      }
    }

    if (escalatedList.length > 0) {
      console.log(`[CampusCare Escalation] Processed ${escalatedList.length} complaints for automatic escalation.`);
    }

    return {
      checkedCount: activeComplaints.length,
      escalatedCount: escalatedList.length,
      escalatedComplaints: escalatedList
    };
  } catch (err) {
    console.error('[CampusCare Escalation] Error checking escalations:', err);
    return { error: err.message };
  }
}

/**
 * Initializes the node-cron scheduled background job that runs daily at midnight (00:00).
 */
export function initEscalationCron() {
  // Run daily at midnight
  cron.schedule('0 0 * * *', () => {
    console.log('[CampusCare Cron] Executing daily SLA escalation check...');
    checkAndEscalateComplaints();
  });

  // Run initial check on server startup after 3 seconds
  setTimeout(() => {
    console.log('[CampusCare Cron] Initializing startup escalation audit...');
    checkAndEscalateComplaints();
  }, 3000);

  console.log(`[CampusCare Cron] Escalation scheduler active. Threshold: ${ESCALATION_DAYS} day(s).`);
}
