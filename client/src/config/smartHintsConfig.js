// Editable keyword lists for rule-based Smart Hints (no AI required).
// Uses existing CampusCare categories: 'electrical', 'wifi', 'hostel', 'canteen', 'other'.

export const CATEGORY_KEYWORDS_CONFIG = {
  electrical: [
    'fan', 'switch', 'light', 'bulb', 'tube', 'socket', 'plug', 'wiring',
    'power', 'electricity', 'blackout', 'ac', 'air conditioner', 'fuse', 'voltage'
  ],
  wifi: [
    'wifi', 'wi-fi', 'internet', 'network', 'router', 'lan', 'hotspot',
    'slow speed', 'disconnected', 'no signal', 'bandwidth', 'portal'
  ],
  hostel: [
    'leak', 'tap', 'water', 'plumbing', 'pipe', 'washroom', 'bathroom',
    'hostel', 'room', 'bed', 'mattress', 'warden', 'drain', 'flush', 'door', 'lock'
  ],
  canteen: [
    'mess', 'food', 'canteen', 'cafeteria', 'meal', 'hygiene', 'stale',
    'breakfast', 'lunch', 'dinner', 'snacks', 'drinking water', 'tea', 'coffee'
  ],
  other: [
    'bench', 'board', 'projector', 'classroom', 'desk', 'chair', 'lab',
    'library', 'bus', 'transport', 'parking', 'exam', 'certificate', 'id card'
  ]
};

export const SEVERITY_KEYWORDS_CONFIG = {
  High: [
    'urgent', 'emergency', 'no water', 'blackout', 'broken lock', 'overflowing',
    'flooding', 'short circuit', 'spark', 'smoke', 'fire', 'shock', 'completely down'
  ],
  Medium: [
    'slow', 'intermittent', 'flickering', 'damaged', 'dirty', 'noise', 'delay', 'not working'
  ],
  Low: [
    'suggestion', 'minor', 'paint', 'cosmetic', 'request', 'upgrade', 'replace'
  ]
};

export const URGENT_SENSITIVE_KEYWORDS = [
  'fire', 'shock', 'ragging', 'harassment', 'assault', 'injury', 'suicide',
  'self-harm', 'self harm', 'violence', 'threat', 'bleeding', 'gas leak', 'emergency'
];

export function evaluateSmartHints(title = '', description = '') {
  const text = `${title} ${description}`.toLowerCase();
  if (text.trim().length < 3) {
    return { suggestedCategory: null, suggestedSeverity: null, isUrgentSensitive: false, matchedKeyword: null };
  }

  let suggestedCategory = null;
  let bestCount = 0;
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS_CONFIG)) {
    let count = 0;
    for (const kw of keywords) {
      if (text.includes(kw)) count += 1;
    }
    if (count > bestCount) {
      bestCount = count;
      suggestedCategory = category;
    }
  }

  let suggestedSeverity = null;
  for (const level of ['High', 'Medium', 'Low']) {
    if (SEVERITY_KEYWORDS_CONFIG[level].some((kw) => text.includes(kw))) {
      suggestedSeverity = level;
      break;
    }
  }

  const matchedUrgent = URGENT_SENSITIVE_KEYWORDS.find((kw) => text.includes(kw)) || null;

  return {
    suggestedCategory,
    suggestedSeverity,
    isUrgentSensitive: Boolean(matchedUrgent),
    matchedKeyword: matchedUrgent
  };
}
