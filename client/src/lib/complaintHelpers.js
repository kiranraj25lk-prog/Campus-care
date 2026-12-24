import { supabase } from './supabase';
import { SLA_HOURS_BY_PRIORITY } from './aiEngine';

export const COMPLAINT_CATEGORIES = [
  { value: 'wifi', label: 'Wi-Fi' },
  { value: 'hostel', label: 'Hostel' },
  { value: 'canteen', label: 'Canteen' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'other', label: 'Other' }
];

export const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'escalated', label: 'Escalated' }
];

export const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];

export function generateTokenNumber() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `CC-${num}`;
}

export function formatTokenNumber(complaintOrId) {
  if (!complaintOrId) return 'CC-000000';
  if (typeof complaintOrId === 'object' && complaintOrId.token_number) {
    return complaintOrId.token_number;
  }
  const rawId = typeof complaintOrId === 'object' ? complaintOrId.id : complaintOrId;
  const str = String(rawId || '');
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) % 900000;
  }
  return `CC-${100000 + Math.abs(hash)}`;
}

export function computeDeadline(priority = 'Medium', fromDate = new Date()) {
  const hours = SLA_HOURS_BY_PRIORITY[priority] || 72;
  const base = new Date(fromDate);
  if (Number.isNaN(base.getTime())) return new Date(Date.now() + hours * 3600 * 1000).toISOString();
  return new Date(base.getTime() + hours * 3600 * 1000).toISOString();
}

export function isComplaintOverdue(complaint) {
  if (!complaint) return false;
  const status = String(complaint.status || '').toLowerCase();
  if (status === 'resolved') return false;
  const deadline = complaint.deadline_at || computeDeadline(complaint.priority || 'Medium', complaint.created_at);
  return new Date(deadline).getTime() < Date.now();
}

export function enrichComplaintRow(row = {}) {
  const priority = PRIORITY_OPTIONS.includes(row.priority) ? row.priority : 'Medium';
  const deadline_at = row.deadline_at || computeDeadline(priority, row.created_at);
  return {
    ...row,
    priority,
    token_number: formatTokenNumber(row),
    deadline_at,
    is_overdue: isComplaintOverdue({ ...row, priority, deadline_at })
  };
}

export function formatStatusLabel(status) {
  switch (String(status || '').toLowerCase()) {
    case 'pending':
      return 'Pending';
    case 'in_progress':
      return 'In Progress';
    case 'resolved':
      return 'Resolved';
    case 'escalated':
      return 'Escalated';
    default:
      return status || 'Pending';
  }
}

export function formatCategoryLabel(category) {
  const found = COMPLAINT_CATEGORIES.find((c) => c.value === category);
  if (found) return found.label;
  return category || 'Other';
}

export function formatShortId(id) {
  if (!id) return '';
  return String(id).slice(0, 8).toUpperCase();
}

export function formatDate(iso) {
  if (!iso) return 'N/A';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export const PROOF_BUCKET = 'complaint-proofs';
const PROOF_LINE_REGEX = /^\[Proof Photo\]:\s*(https?:\/\/\S+)$/gm;

export function parseComplaintDescription(rawDescription = '') {
  const text = String(rawDescription || '');
  const proofUrls = [];
  const cleanDescription = text
    .replace(PROOF_LINE_REGEX, (_match, url) => {
      proofUrls.push(url.trim());
      return '';
    })
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { cleanDescription, proofUrls };
}

export function appendProofUrlsToDescription(description, urls = []) {
  const base = String(description || '').trim();
  if (!urls.length) return base;
  const lines = urls.map((url) => `[Proof Photo]: ${url}`).join('\n');
  return `${base}\n\n${lines}`;
}

export async function uploadComplaintProofs(files = [], userId = 'anon') {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const maxBytes = 5 * 1024 * 1024;
  const uploadedUrls = [];

  for (const file of files.slice(0, 3)) {
    if (!allowedTypes.includes(file.type)) {
      throw new Error(`Unsupported file type (${file.name}). Please upload JPG, PNG, or WebP images.`);
    }
    if (file.size > maxBytes) {
      throw new Error(`File "${file.name}" exceeds the 5 MB limit.`);
    }

    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const filePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(PROOF_BUCKET)
      .upload(filePath, file, { contentType: file.type, upsert: false });

    if (uploadError) {
      throw new Error(uploadError.message || `Failed to upload ${file.name}.`);
    }

    const { data: publicData } = supabase.storage.from(PROOF_BUCKET).getPublicUrl(filePath);
    if (publicData?.publicUrl) {
      uploadedUrls.push(publicData.publicUrl);
    }
  }

  return uploadedUrls;
}

/**
 * Inserts a new complaint with priority & deadline_at, falling back to core columns
 * if the optional enhancement columns haven't been migrated yet.
 */
export async function insertComplaintWithFallback({ title, description, category, priority = 'Medium', deadline_at, token_number }) {
  const generatedToken = token_number || generateTokenNumber();
  const fullPayload = {
    title,
    description,
    category,
    priority,
    token_number: generatedToken,
    deadline_at: deadline_at || computeDeadline(priority)
  };

  const res1 = await supabase.from('complaints').insert(fullPayload).select().single();
  if (!res1.error) return enrichComplaintRow(res1.data);

  // Fallback if priority / token_number / deadline_at columns don't exist yet
  if (/column|schema cache/i.test(res1.error.message || '')) {
    const res2 = await supabase
      .from('complaints')
      .insert({ title, description, category })
      .select()
      .single();
    if (res2.error) throw res2.error;
    return enrichComplaintRow({ ...res2.data, priority });
  }

  throw res1.error;
}

/**
 * Updates complaint fields as admin, gracefully dropping optional columns if not migrated yet.
 */
export async function updateComplaintWithFallback(id, updates) {
  const res1 = await supabase.from('complaints').update(updates).eq('id', id);
  if (!res1.error) return;

  if (/column|schema cache|check constraint/i.test(res1.error.message || '')) {
    const safeUpdates = {
      status: updates.status === 'escalated' ? 'in_progress' : updates.status,
      admin_remarks: updates.admin_remarks,
      updated_at: updates.updated_at || new Date().toISOString()
    };
    const res2 = await supabase.from('complaints').update(safeUpdates).eq('id', id);
    if (res2.error) throw res2.error;
    return;
  }

  throw res1.error;
}

/**
 * Submits student 1-5 star rating / written feedback or reopens a resolved complaint via RPC.
 */
export async function submitFeedbackOrReopen({ complaintId, rating, feedbackComment, reopen = false, reopenReason = '' }) {
  const { data, error } = await supabase.rpc('submit_complaint_feedback', {
    p_complaint_id: complaintId,
    p_rating: rating || null,
    p_feedback_comment: feedbackComment || null,
    p_reopen: reopen,
    p_reopen_reason: reopenReason || null
  });

  if (error) throw error;
  return data;
}

/**
 * Fetches all complaints with student full_name (and email if present) joined from profiles.
 */
export async function fetchAllComplaintsWithProfiles() {
  const { data: rows, error: rowsErr } = await supabase
    .from('complaints')
    .select('*')
    .order('created_at', { ascending: false });

  if (rowsErr) throw rowsErr;

  const studentIds = [...new Set((rows || []).map((r) => r.student_id).filter(Boolean))];
  let profileMap = {};

  if (studentIds.length > 0) {
    const { data: profs, error: profErr } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .in('id', studentIds);

    if (!profErr && profs) {
      profs.forEach((p) => {
        profileMap[p.id] = p;
      });
    } else {
      // Fallback if email column isn't migrated yet
      const { data: basicProfs } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', studentIds);
      (basicProfs || []).forEach((p) => {
        profileMap[p.id] = p;
      });
    }
  }

  return (rows || []).map((row) => {
    const prof = profileMap[row.student_id];
    return enrichComplaintRow({
      ...row,
      student_name: prof?.full_name || 'Student',
      student_email: prof?.email || ''
    });
  });
}
