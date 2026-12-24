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

  // 1. Category suggestion
  let bestCategory = 'other';
  let bestScore = 0;
  const matchedKeywords = [];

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
      matchedKeywords.splice(0, matchedKeywords.length, ...hits);
    }
  }

  // 2. Priority recommendation
  let recommendedPriority = 'Medium';
  let priorityReason = 'Standard campus grievance SLA (72 hours).';
  for (const level of ['Critical', 'High', 'Medium', 'Low']) {
    const hit = PRIORITY_SIGNALS[level].find((sig) => combined.includes(sig));
    if (hit) {
      recommendedPriority = level;
      priorityReason = `Detected urgency indicator "${hit}" (SLA: ${SLA_HOURS_BY_PRIORITY[level]}h).`;
      break;
    }
  }

  // 3. Duplicate detection using token Jaccard similarity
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
      if (similarity >= 0.35) {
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

export function generateChatbotReply({ message = '', userComplaints = [] }) {
  const q = String(message || '').trim().toLowerCase();

  if (!q) {
    return {
      reply: 'Hello! I am the CampusCare Assistant. I can help you submit a complaint, check your complaint status, suggest categories, or connect you with support staff.',
      intent: 'greeting'
    };
  }

  if (q.includes('status') || q.includes('track') || q.includes('my complaint')) {
    if (!userComplaints.length) {
      return {
        reply: 'You do not have any complaints on record yet, or you need to sign in first to view your personal complaint status.',
        intent: 'status_empty'
      };
    }
    const latest = userComplaints.slice(0, 3).map((c) => {
      const shortId = String(c.id).slice(0, 8).toUpperCase();
      return `#${shortId} "${c.title}" — ${c.status} (${c.priority || 'Medium'} priority)`;
    });
    return {
      reply: `Here are your latest complaints:\n${latest.join('\n')}`,
      intent: 'status_list'
    };
  }

  if (q.includes('submit') || q.includes('file') || q.includes('report') || q.includes('new complaint')) {
    return {
      reply: 'I can help you submit a complaint right here! Please share a short title and description of your issue, and I will suggest the best category and priority.',
      intent: 'start_submission'
    };
  }

  if (q.includes('photo') || q.includes('image') || q.includes('proof') || q.includes('upload')) {
    return {
      reply: 'You can attach up to 3 image proofs (JPG, PNG, or WebP, max 5 MB each) when submitting a complaint so maintenance staff can inspect the issue faster.',
      intent: 'faq_proof'
    };
  }

  if (q.includes('deadline') || q.includes('sla') || q.includes('escalat') || q.includes('how long')) {
    return {
      reply: 'Resolution deadlines depend on priority: Critical (24h), High (48h), Medium (72h), and Low (120h). Unresolved complaints past their deadline are automatically escalated to senior staff.',
      intent: 'faq_sla'
    };
  }

  if (q.includes('reopen') || q.includes('feedback') || q.includes('rate') || q.includes('star')) {
    return {
      reply: 'Once a complaint is marked Resolved, you can rate it from 1 to 5 stars, leave written feedback, or reopen it from "My Complaints" if the issue persists.',
      intent: 'faq_feedback'
    };
  }

  if (q.includes('human') || q.includes('staff') || q.includes('agent') || q.includes('support') || q.includes('transfer')) {
    return {
      reply: 'I can transfer your query directly to campus support staff. Please enter your question below to create a support handoff ticket.',
      intent: 'handoff'
    };
  }

  const analysis = analyzeComplaintText({ title: message, description: message });
  return {
    reply: `Based on your message, this looks like a "${analysis.suggestedCategory}" issue (${analysis.recommendedPriority} priority). Would you like to submit it as a complaint or transfer this query to support staff?`,
    intent: 'suggestion',
    analysis
  };
}
