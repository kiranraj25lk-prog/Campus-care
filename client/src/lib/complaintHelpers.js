import { supabase } from './supabase';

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
  { value: 'resolved', label: 'Resolved' }
];

export function formatStatusLabel(status) {
  switch (status) {
    case 'pending':
      return 'Pending';
    case 'in_progress':
      return 'In Progress';
    case 'resolved':
      return 'Resolved';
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
 * Fetches all complaints with student full_name joined from profiles.
 * Falls back to a second profiles query if PostgREST doesn't detect a direct FK.
 */
export async function fetchAllComplaintsWithProfiles() {
  const { data, error } = await supabase
    .from('complaints')
    .select('*, profiles(full_name)')
    .order('created_at', { ascending: false });

  if (!error) {
    return (data || []).map((row) => ({
      ...row,
      student_name: row.profiles?.full_name || 'Student'
    }));
  }

  // Fallback if FK relationship name differs or points to auth.users
  const { data: rows, error: rowsErr } = await supabase
    .from('complaints')
    .select('*')
    .order('created_at', { ascending: false });

  if (rowsErr) throw rowsErr;

  const studentIds = [...new Set((rows || []).map((r) => r.student_id).filter(Boolean))];
  let nameMap = {};

  if (studentIds.length > 0) {
    const { data: profs } = await supabase
      .from('profiles')
      .select('id, full_name')
      .in('id', studentIds);
    (profs || []).forEach((p) => {
      nameMap[p.id] = p.full_name;
    });
  }

  return (rows || []).map((row) => ({
    ...row,
    student_name: nameMap[row.student_id] || 'Student'
  }));
}
