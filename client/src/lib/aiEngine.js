// Client-side AI categorization, priority recommendation, duplicate detection, and chatbot FAQ engine.
// Mirrors server/src/services/aiService.js so features work both on Vercel (static) and with Express API.

const CATEGORY_KEYWORDS = {
  wifi: ['wifi', 'wi-fi', 'internet', 'network', 'router', 'hotspot', 'lan', 'slow speed', 'disconnect', 'portal login', 'bandwidth'],
  hostel: ['hostel', 'room', 'warden', 'mess', 'water', 'bathroom', 'washroom', 'bed', 'mattress', 'leakage', 'plumbing', 'dorm', 'curfew', 'laundry'],
  canteen: ['canteen', 'food', 'hygiene', 'cafeteria', 'meal', 'snacks', 'price', 'stale', 'insect', 'drinking water', 'tea', 'coffee'],
  electrical: ['light', 'fan', 'ac', 'air conditioner', 'power', 'electricity', 'socket', 'switch', 'short circuit', 'spark', 'blackout', 'wiring', 'voltage', 'fuse'],
  other: ['exam', 'lab', 'classroom', 'library', 'bus', 'transport', 'parking', 'security', 'id card', 'certificate', 'fees']
};

const PRIORITY_SIGNALS = {
  Critical: ['fire', 'smoke', 'spark', 'short circuit', 'electric shock', 'gas leak', 'collapse', 'flooding', 'emergency', 'injury', 'unsafe', 'harassment', 'security breach'],
  High: ['no water', 'blackout', 'power cut', 'completely down', 'broken lock', 'exam', 'urgent', 'blocked', 'overflowing', 'days', 'since yesterday'],
  Medium: ['slow', 'intermittent', 'flickering', 'damaged', 'dirty', 'noise', 'delay', 'not working'],
  Low: ['suggestion', 'request', 'minor', 'paint', 'cosmetic', 'replace', 'upgrade', 'clean']
};

export const SLA_HOURS_BY_PRIORITY = {
  Critical: 24,
  High: 48,
  Medium: 72,
  Low: 120
};

export function analyzeComplaintText({ title = '', description = '', existingComplaints = [] }) {
  const combined = `${title} ${description}`.toLowerCase();

  let bestCategory = 'other';
  let bestScore = 0;
  let matchedKeywords = [];

  for (const [cat, words] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    const hits = [];
    for (const w of words) {
      if (combined.includes(w)) {
        score += w.includes(' ') ? 2 : 1;
        hits.push(w);
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = cat;
      matchedKeywords = hits;
    }
  }

  let recommendedPriority = 'Medium';
  let priorityReason = 'Standard campus grievance SLA (72 hours).';
  for (const level of ['Critical', 'High', 'Medium', 'Low']) {
    const hit = PRIORITY_SIGNALS[level].find((sig) => combined.includes(sig));
    if (hit) {
      recommendedPriority = level;
      priorityReason = `Detected urgency signal "${hit}" (SLA: ${SLA_HOURS_BY_PRIORITY[level]}h).`;
      break;
    }
  }

  const tokenize = (str) =>
    new Set(
      String(str || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 2)
    );

  const inputTokens = tokenize(combined);
  const duplicates = [];

  if (inputTokens.size >= 2 && Array.isArray(existingComplaints)) {
    for (const item of existingComplaints) {
      if (!item || item.status === 'resolved') continue;
      const itemTokens = tokenize(`${item.title || ''} ${item.description || ''}`);
      if (itemTokens.size === 0) continue;
      let intersection = 0;
      for (const tok of inputTokens) {
        if (itemTokens.has(tok)) intersection += 1;
      }
      const union = inputTokens.size + itemTokens.size - intersection;
      const similarity = union > 0 ? intersection / union : 0;
      if (similarity >= 0.32) {
        duplicates.push({
          id: item.id,
          title: item.title,
          category: item.category,
          status: item.status,
          similarity: Math.round(similarity * 100)
        });
      }
    }
    duplicates.sort((a, b) => b.similarity - a.similarity);
  }

  return {
    suggestedCategory: bestCategory,
    confidence: bestScore > 0 ? Math.min(96, 55 + bestScore * 12) : 45,
    matchedKeywords,
    recommendedPriority,
    priorityReason,
    suggestedSlaHours: SLA_HOURS_BY_PRIORITY[recommendedPriority],
    duplicates: duplicates.slice(0, 3)
  };
}

export const CHATBOT_FAQS = [
  {
    q: 'How long does it take to resolve a complaint?',
    a: 'Deadlines depend on priority: Critical (24h), High (48h), Medium (72h), and Low (120h). Unresolved complaints past their deadline are automatically escalated.'
  },
  {
    q: 'Can I attach photo proof?',
    a: 'Yes! You can attach up to 3 image proofs (JPG, PNG, or WebP, max 5 MB each) when filing a complaint.'
  },
  {
    q: 'How do I rate or reopen a resolved complaint?',
    a: 'Open "My Complaints", click on any Resolved complaint, and you can submit a 1–5 star rating, written feedback, or click "Reopen Complaint" if the issue persists.'
  }
];
