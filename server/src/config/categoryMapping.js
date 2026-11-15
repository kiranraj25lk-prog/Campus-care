/**
 * CampusCare - Category to Authority & Department Mapping Configuration
 * 
 * Centralized rule-based auto-assignment config file.
 * 
 * Rules:
 * - When a student files a complaint with a category, this config maps the grievance
 *   to the appropriate designated authority title and college department.
 * - Administrators can manually reassign complaints to any department or authority.
 * - If a complaint remains unresolved past the escalation threshold, it automatically
 *   escalates to the designated "nextAuthority".
 */

export const CATEGORY_MAPPING = {
  'Hostel': {
    authority: 'Warden',
    departmentName: 'Campus Living & Dining',
    nextAuthority: 'Chief Warden / Dean of Student Affairs'
  },
  'Lab': {
    authority: 'Lab In-charge',
    departmentName: 'IT & Network Services',
    nextAuthority: 'Head of Department (HOD)'
  },
  'Wi-Fi/Network': {
    authority: 'Network Admin',
    departmentName: 'IT & Network Services',
    nextAuthority: 'Director of IT'
  },
  'Classroom': {
    authority: 'Estate Officer',
    departmentName: 'Infrastructure & Maintenance',
    nextAuthority: 'Chief Estate Officer'
  },
  'Canteen': {
    authority: 'Canteen Supervisor',
    departmentName: 'Campus Living & Dining',
    nextAuthority: 'Food & Hygiene Committee Chair'
  },
  'Electrical': {
    authority: 'Electrical Engineer',
    departmentName: 'Infrastructure & Maintenance',
    nextAuthority: 'Superintending Engineer'
  },
  'Plumbing': {
    authority: 'Plumbing Supervisor',
    departmentName: 'Infrastructure & Maintenance',
    nextAuthority: 'Superintending Engineer'
  },
  'Academic/Faculty': {
    authority: 'HOD',
    departmentName: 'Academic & Examination Affairs',
    nextAuthority: 'Dean of Academic Affairs'
  },
  'Other': {
    authority: 'Admin',
    departmentName: 'Infrastructure & Maintenance',
    nextAuthority: 'Vice Principal / Principal'
  }
};

/**
 * Returns the authority and department name for a category.
 * Defaults to 'Other' -> 'Admin' if unrecognized.
 */
export function getAssignmentForCategory(category) {
  if (category && CATEGORY_MAPPING[category]) {
    return CATEGORY_MAPPING[category];
  }
  return CATEGORY_MAPPING['Other'];
}

/**
 * Returns the escalation authority based on current authority and category.
 */
export function getEscalationAuthority(currentAuthority, category) {
  const mapping = getAssignmentForCategory(category);
  if (mapping && mapping.nextAuthority) {
    return mapping.nextAuthority;
  }
  return 'Principal / Management';
}
