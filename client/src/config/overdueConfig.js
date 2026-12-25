// Configurable threshold (in days) after which an unresolved complaint is marked Overdue.
export const OVERDUE_DAYS_THRESHOLD = 3;

export function isComplaintOverdueByDays(complaint, thresholdDays = OVERDUE_DAYS_THRESHOLD) {
  if (!complaint) return false;
  const status = String(complaint.status || '').toLowerCase();
  if (status === 'resolved') return false;
  if (!complaint.created_at) return false;
  const createdMs = new Date(complaint.created_at).getTime();
  if (Number.isNaN(createdMs)) return false;
  const ageDays = (Date.now() - createdMs) / (1000 * 60 * 60 * 24);
  return ageDays >= thresholdDays;
}

export function getComplaintAgeDays(createdAt) {
  if (!createdAt) return 0;
  const ms = Date.now() - new Date(createdAt).getTime();
  if (Number.isNaN(ms) || ms < 0) return 0;
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}
