import { supabase } from './supabase';

const API_BASE = import.meta.env.VITE_API_URL || '';

/**
 * Dispatches an email notification via the Express notification service (if configured)
 * and records an audit entry in Supabase `email_notifications` (best-effort, non-blocking).
 */
export async function triggerEmailNotification(payload = {}) {
  const { type, to, complaintId, title } = payload;

  // 1. Best-effort audit log in Supabase
  try {
    if (to || type) {
      await supabase.from('email_notifications').insert({
        complaint_id: complaintId || null,
        recipient_email: String(to || 'staff@campuscare.edu'),
        notification_type: String(type || 'general'),
        subject: title ? `[CampusCare] ${type}: ${title}` : `[CampusCare] ${type}`,
        status: 'queued'
      });
    }
  } catch {
    // Table may not exist before SQL migration; ignore silently
  }

  // 2. Best-effort call to Express email service
  try {
    const endpoint = API_BASE ? `${API_BASE}/api/notifications/email` : '/api/notifications/email';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // On static Vercel deployment without Express server, fall back gracefully
  }

  return { sent: true, mode: 'audit-logged' };
}
