import nodemailer from 'nodemailer';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });
  }
  return transporter;
}

const emailLogHistory = [];

async function dispatchEmail({ to, subject, text, html, meta = {} }) {
  const from = process.env.SMTP_FROM || 'CampusCare <noreply@campuscare.edu>';
  const recipients = Array.isArray(to) ? to.filter(Boolean).join(', ') : String(to || '').trim();
  if (!recipients) {
    return { sent: false, mode: 'skipped', reason: 'No recipient email provided.' };
  }

  const entry = {
    id: `mail_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    to: recipients,
    subject,
    meta,
    createdAt: new Date().toISOString()
  };

  const smtp = getTransporter();
  if (!smtp) {
    entry.mode = 'simulated';
    entry.status = 'logged';
    emailLogHistory.unshift(entry);
    if (emailLogHistory.length > 100) emailLogHistory.pop();
    console.log(`[CampusCare Email:Simulated] To: ${recipients} | Subject: ${subject}`);
    return { sent: true, mode: 'simulated', entry };
  }

  try {
    const info = await smtp.sendMail({ from, to: recipients, subject, text, html });
    entry.mode = 'smtp';
    entry.status = 'sent';
    entry.messageId = info.messageId;
    emailLogHistory.unshift(entry);
    if (emailLogHistory.length > 100) emailLogHistory.pop();
    return { sent: true, mode: 'smtp', messageId: info.messageId, entry };
  } catch (err) {
    entry.mode = 'smtp';
    entry.status = 'failed';
    entry.error = err.message;
    emailLogHistory.unshift(entry);
    console.error('[CampusCare Email Error]', err.message);
    return { sent: false, mode: 'smtp', error: err.message, entry };
  }
}

export async function sendComplaintConfirmation({
  to,
  studentName = 'Student',
  complaintId,
  title,
  category,
  priority = 'Medium',
  deadlineAt
}) {
  const shortId = String(complaintId || '').slice(0, 8).toUpperCase();
  const subject = `[CampusCare] Complaint #${shortId} Received: ${title}`;
  const text = [
    `Hello ${studentName},`,
    '',
    `Your complaint has been registered successfully on CampusCare.`,
    `Complaint ID: #${shortId}`,
    `Title: ${title}`,
    `Category: ${category}`,
    `Priority: ${priority}`,
    deadlineAt ? `Target Resolution Deadline: ${new Date(deadlineAt).toLocaleString()}` : '',
    '',
    `You can track live updates anytime in your Student Dashboard.`
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#0a0a0c;color:#f5f5f5;border-radius:16px;border:1px solid #262626;">
      <h2 style="margin:0 0 12px;font-size:18px;">Complaint Confirmed (#${shortId})</h2>
      <p style="color:#a3a3a3;font-size:14px;">Hello ${studentName}, your grievance has been logged and routed for review.</p>
      <div style="background:#141417;padding:16px;border-radius:12px;border:1px solid #262626;margin:16px 0;">
        <p style="margin:4px 0;"><strong>Title:</strong> ${title}</p>
        <p style="margin:4px 0;"><strong>Category:</strong> ${category}</p>
        <p style="margin:4px 0;"><strong>Priority:</strong> ${priority}</p>
        ${deadlineAt ? `<p style="margin:4px 0;"><strong>Target Deadline:</strong> ${new Date(deadlineAt).toLocaleString()}</p>` : ''}
      </div>
      <p style="color:#737373;font-size:12px;">CampusCare Grievance Redressal System</p>
    </div>
  `;

  return dispatchEmail({ to, subject, text, html, meta: { type: 'confirmation', complaintId } });
}

export async function sendStatusChangeNotification({
  to,
  studentName = 'Student',
  complaintId,
  title,
  oldStatus,
  newStatus,
  adminRemarks
}) {
  const shortId = String(complaintId || '').slice(0, 8).toUpperCase();
  const subject = `[CampusCare] Status Updated for #${shortId}: ${newStatus}`;
  const text = [
    `Hello ${studentName},`,
    '',
    `The status of your complaint "${title}" (#${shortId}) has changed from "${oldStatus || 'pending'}" to "${newStatus}".`,
    adminRemarks ? `Admin Remarks: ${adminRemarks}` : '',
    '',
    `Log in to CampusCare to view details or submit feedback once resolved.`
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#0a0a0c;color:#f5f5f5;border-radius:16px;border:1px solid #262626;">
      <h2 style="margin:0 0 12px;font-size:18px;">Complaint Status Updated (#${shortId})</h2>
      <p style="color:#a3a3a3;font-size:14px;">Hello ${studentName}, your complaint <strong>${title}</strong> is now <strong>${newStatus}</strong>.</p>
      ${adminRemarks ? `<div style="background:#141417;padding:14px;border-radius:10px;border:1px solid #262626;margin:14px 0;"><strong>Remarks:</strong> ${adminRemarks}</div>` : ''}
      <p style="color:#737373;font-size:12px;">CampusCare Grievance Redressal System</p>
    </div>
  `;

  return dispatchEmail({ to, subject, text, html, meta: { type: 'status_change', complaintId, newStatus } });
}

export async function sendStaffAlert({ toList, type = 'new', complaint = {} }) {
  const defaultStaff = (process.env.STAFF_ALERT_EMAILS || 'admin@campuscare.edu')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const recipients = Array.isArray(toList) && toList.length ? toList : defaultStaff;
  const shortId = String(complaint.id || '').slice(0, 8).toUpperCase();
  const isOverdue = type === 'overdue';
  const subject = isOverdue
    ? `[CampusCare OVERDUE ALERT] #${shortId} (${complaint.priority || 'High'}) exceeded SLA`
    : `[CampusCare New Complaint] #${shortId} (${complaint.priority || 'Medium'}): ${complaint.title || 'New Issue'}`;

  const text = [
    isOverdue ? 'OVERDUE COMPLAINT ESCALATION ALERT' : 'NEW COMPLAINT SUBMITTED',
    `Complaint ID: #${shortId}`,
    `Title: ${complaint.title || 'N/A'}`,
    `Category: ${complaint.category || 'other'}`,
    `Priority: ${complaint.priority || 'Medium'}`,
    complaint.deadline_at ? `Deadline: ${new Date(complaint.deadline_at).toLocaleString()}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  return dispatchEmail({
    to: recipients,
    subject,
    text,
    html: `<pre style="font-family:monospace;padding:16px;background:#111;color:#eee;border-radius:8px;">${text}</pre>`,
    meta: { type: isOverdue ? 'staff_overdue' : 'staff_new', complaintId: complaint.id }
  });
}

export function getRecentEmailLogs() {
  return emailLogHistory;
}
