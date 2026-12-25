// Built-in FAQ & knowledge config used by the scripted chatbot and fallback mode.

export const CHATBOT_KNOWLEDGE = {
  statuses: {
    en: 'Statuses: Pending (newly filed, awaiting review), In Progress (assigned and being resolved by staff), Resolved (issue fixed and closed).',
    kn: 'ಸ್ಥಿತಿಗಳು: ಬಾಕಿ ಇದೆ (ಹೊಸ ದೂರು, ಪರಿಶೀಲನೆಗೆ ಕಾಯುತ್ತಿದೆ), ಪ್ರಗತಿಯಲ್ಲಿದೆ (ಸಿಬ್ಬಂದಿ ಪರಿಹರಿಸುತ್ತಿದ್ದಾರೆ), ಪರಿಹರಿಸಲಾಗಿದೆ (ಸಮಸ್ಯೆ ಬಗೆಹರಿದಿದೆ).',
    hi: 'स्थितियाँ: लंबित (नई शिकायत, समीक्षा की प्रतीक्षा), प्रगति पर (स्टाफ द्वारा समाधान जारी), हल किया गया (समस्या का समाधान हो गया)।'
  },
  photoRules: {
    en: 'Photo rules: You can attach up to 3 images (PNG, JPG, JPEG, or WEBP), max 5 MB each. Large images are automatically compressed before upload.',
    kn: 'ಫೋಟೋ ನಿಯಮಗಳು: ಗರಿಷ್ಠ 3 ಚಿತ್ರಗಳನ್ನು (PNG, JPG, JPEG, WEBP, ತಲಾ ಗರಿಷ್ಠ 5 MB) ಲಗತ್ತಿಸಬಹುದು.',
    hi: 'फोटो नियम: आप अधिकतम 3 चित्र (PNG, JPG, JPEG, WEBP, अधिकतम 5 MB प्रत्येक) संलग्न कर सकते हैं।'
  },
  notifications: {
    en: 'Notifications: Confirmation and status update alerts are triggered when your complaint is filed or updated by an administrator.',
    kn: 'ಸೂಚನೆಗಳು: ದೂರು ದಾಖಲಾದಾಗ ಮತ್ತು ಸ್ಥಿತಿ ಬದಲಾದಾಗ ನಿಮಗೆ ನವೀಕರಣ ಸೂಚನೆ ಸಿಗುತ್ತದೆ.',
    hi: 'सूचनाएँ: शिकायत दर्ज होने और स्थिति बदलने पर आपको अपडेट सूचना मिलती है।'
  },
  profile: {
    en: 'Profile: You can view and update your student profile details from the Profile page in the sidebar.',
    kn: 'ಪ್ರೊಫೈಲ್: ಸೈಡ್‌ಬಾರ್‌ನಲ್ಲಿರುವ ಪ್ರೊಫೈಲ್ ಪುಟದಿಂದ ನಿಮ್ಮ ವಿವರಗಳನ್ನು ವೀಕ್ಷಿಸಬಹುದು ಮತ್ತು ನವೀಕರಿಸಬಹುದು.',
    hi: 'प्रोफ़ाइल: आप साइडबार में प्रोफ़ाइल पृष्ठ से अपनी जानकारी देख और अपडेट कर सकते हैं।'
  },
  help: {
    en: 'I can help you: (1) File a complaint step-by-step, (2) Track a complaint by ticket ID, (3) Explain statuses, photo rules, notifications, or profile settings.',
    kn: 'ನಾನು ನಿಮಗೆ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ: (1) ದೂರು ದಾಖಲಿಸಲು, (2) ಟಿಕೆಟ್ ಸಂಖ್ಯೆಯ ಮೂಲಕ ದೂರು ಟ್ರ್ಯಾಕ್ ಮಾಡಲು, (3) ಸ್ಥಿತಿಗಳು ಮತ್ತು ಫೋಟೋ ನಿಯಮಗಳನ್ನು ವಿವರಿಸಲು.',
    hi: 'मैं आपकी मदद कर सकता हूँ: (1) शिकायत दर्ज करने में, (2) टिकट आईडी से शिकायत ट्रैक करने में, (3) स्थिति और फोटो नियम समझाने में।'
  }
};

export function matchScriptedFaq(text = '', lang = 'en') {
  const q = String(text || '').toLowerCase();
  const l = ['en', 'kn', 'hi'].includes(lang) ? lang : 'en';

  if (q.includes('status') || q.includes('pending') || q.includes('progress') || q.includes('resolved') || q.includes('ಸ್ಥಿತಿ') || q.includes('स्थिति')) {
    return CHATBOT_KNOWLEDGE.statuses[l];
  }
  if (q.includes('photo') || q.includes('image') || q.includes('upload') || q.includes('webp') || q.includes('png') || q.includes('jpg') || q.includes('ಫೋಟೋ') || q.includes('फोटो')) {
    return CHATBOT_KNOWLEDGE.photoRules[l];
  }
  if (q.includes('notif') || q.includes('email') || q.includes('alert') || q.includes('ಸೂಚನೆ') || q.includes('सूचना')) {
    return CHATBOT_KNOWLEDGE.notifications[l];
  }
  if (q.includes('profile') || q.includes('account') || q.includes('ಪ್ರೊಫೈಲ್') || q.includes('प्रोफ़ाइल')) {
    return CHATBOT_KNOWLEDGE.profile[l];
  }
  if (q.includes('help') || q.includes('what can') || q.includes('ಸಹಾಯ') || q.includes('मदद')) {
    return CHATBOT_KNOWLEDGE.help[l];
  }
  return null;
}
