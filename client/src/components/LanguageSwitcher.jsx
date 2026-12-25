import React from 'react';
import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { changeAppLanguage } from '../i18n';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  return (
    <div className="inline-flex items-center gap-1 pf-btn-ghost px-2.5 py-1 text-xs">
      <Globe className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" />
      <select
        value={i18n.language || 'en'}
        onChange={(e) => changeAppLanguage(e.target.value)}
        aria-label="Select language"
        className="bg-transparent text-xs font-medium text-white outline-none cursor-pointer"
      >
        <option value="en" className="bg-[var(--surface-card)] text-[var(--text-primary)]">EN</option>
        <option value="kn" className="bg-[var(--surface-card)] text-[var(--text-primary)]">ಕನ್ನಡ</option>
        <option value="hi" className="bg-[var(--surface-card)] text-[var(--text-primary)]">हिन्दी</option>
      </select>
    </div>
  );
}
