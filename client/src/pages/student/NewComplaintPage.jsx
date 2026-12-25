import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import PriorityBadge from '../../components/PriorityBadge';
import VoiceInputButton from '../../components/VoiceInputButton';
import PhotoUploadTools from '../../components/PhotoUploadTools';
import { AlertCircle, Send, Sparkles, CopyCheck, Clock, ShieldAlert } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import {
  COMPLAINT_CATEGORIES,
  PRIORITY_OPTIONS,
  computeDeadline,
  formatCategoryLabel,
  formatDate,
  formatTokenNumber,
  insertComplaintWithFallback,
  uploadComplaintProofs,
  appendProofUrlsToDescription
} from '../../lib/complaintHelpers';
import { analyzeComplaintText } from '../../lib/aiEngine';
import { evaluateSmartHints } from '../../config/smartHintsConfig';
import { useComplaintDraft } from '../../hooks/useComplaintDraft';
import { triggerEmailNotification } from '../../lib/notifications';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function NewComplaintPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('hostel');
  const [priority, setPriority] = useState('Medium');
  const [description, setDescription] = useState('');
  const [proofFiles, setProofFiles] = useState([]);
  const [proofPreviews, setProofPreviews] = useState([]);
  const [existingComplaints, setExistingComplaints] = useState([]);
  const [aiAnalysis, setAiAnalysis] = useState(null);

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState('');

  // Feature 1: Draft autosave (keyed by user id, debounced 500ms)
  const { draftRestored, clearDraft, discardDraft } = useComplaintDraft(
    user?.id,
    { title, description, category, severity: priority },
    { setTitle, setDescription, setCategory, setSeverity: setPriority }
  );

  // Pre-fill from Chatbot guided flow if navigated with state.prefill
  useEffect(() => {
    const prefill = location.state?.prefill;
    if (prefill) {
      if (prefill.title) setTitle(prefill.title);
      if (prefill.category) setCategory(prefill.category);
      if (prefill.description) setDescription(prefill.description);
      if (prefill.severity && PRIORITY_OPTIONS.includes(prefill.severity)) {
        setPriority(prefill.severity);
      }
    }
  }, [location.state]);

  useEffect(() => {
    if (!user?.id) return;
    supabase
      .from('complaints')
      .select('id, title, description, category, status')
      .eq('student_id', user.id)
      .order('created_at', { ascending: false })
      .limit(25)
      .then(({ data }) => {
        if (data) setExistingComplaints(data);
      });
  }, [user?.id]);

  // Feature 3: Rule-based Smart Hints (no AI) + Duplicate check
  const smartHint = React.useMemo(
    () => evaluateSmartHints(title, description),
    [title, description]
  );

  useEffect(() => {
    if (title.trim().length < 3 && description.trim().length < 5) {
      setAiAnalysis(null);
      return;
    }
    const timer = setTimeout(() => {
      const result = analyzeComplaintText({ title, description, existingComplaints });
      setAiAnalysis(result);
    }, 220);
    return () => clearTimeout(timer);
  }, [title, description, existingComplaints]);

  const validate = () => {
    const errors = {};
    if (!title.trim()) {
      errors.title = 'Please enter a title for your complaint.';
    } else if (title.trim().length < 5) {
      errors.title = 'Title must contain at least 5 characters.';
    }

    if (!description.trim()) {
      errors.description = 'Description is required to help authorities investigate.';
    } else if (description.trim().length < 10) {
      errors.description = 'Please provide more details (minimum 10 characters).';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      let finalDescription = description.trim();
      if (proofFiles.length > 0) {
        const proofUrls = await uploadComplaintProofs(proofFiles, user?.id || 'student');
        finalDescription = appendProofUrlsToDescription(finalDescription, proofUrls);
      }

      const deadlineAt = computeDeadline(priority);
      const created = await insertComplaintWithFallback({
        title: title.trim(),
        description: finalDescription,
        category,
        priority,
        deadline_at: deadlineAt
      });

      clearDraft();

      triggerEmailNotification({
        type: 'confirmation',
        to: user?.email,
        studentName: user?.name || user?.full_name || 'Student',
        complaintId: created?.id,
        title: title.trim(),
        category,
        priority,
        deadlineAt
      });
      triggerEmailNotification({
        type: 'staff_new',
        complaintId: created?.id,
        title: title.trim(),
        category,
        priority,
        deadlineAt
      });

      showToast(`Complaint submitted! Token: ${formatTokenNumber(created)}`, 'success');
      navigate('/student/complaints');
    } catch (err) {
      setGeneralError(err.message || 'Failed to submit complaint. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex portfolite-wave-bg text-white transition-colors">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onToggleMobileSidebar={() => setMobileOpen(true)}
          pageTitle={t('nav.newComplaint')}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-3xl w-full mx-auto">
          <div className="pf-card pf-fade-up p-6 sm:p-8">
            <div className="mb-6 pb-5 border-b border-[var(--border-subtle)]">
              <h2 className="text-xl font-medium text-white tracking-tight">
                {t('form.lodgeTitle')}
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                {t('form.lodgeSubtitle')}
              </p>
            </div>

            {draftRestored && (
              <div className="mb-5 p-3 rounded-[20px] bg-white/[0.06] border border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
                <span className="text-[var(--text-secondary)]">{t('form.draftRestored')}</span>
                <button
                  type="button"
                  onClick={discardDraft}
                  className="pf-btn-ghost px-3 py-1 text-[11px] font-medium"
                >
                  {t('form.discardDraft')}
                </button>
              </div>
            )}

            {smartHint.isUrgentSensitive && (
              <div
                role="alert"
                className="mb-5 p-4 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2.5 text-xs text-[var(--status-error-text)]"
              >
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">{t('form.urgentNotice')}</p>
                  <p className="text-[11px] opacity-85 mt-1">
                    You can still submit this complaint below for official tracking.
                  </p>
                </div>
              </div>
            )}

            {generalError && (
              <div className="mb-5 p-3.5 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2.5 text-xs text-[var(--status-error-text)]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{generalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  {t('form.title')} <span className="text-[var(--status-error-text)]">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (fieldErrors.title) setFieldErrors((p) => ({ ...p, title: '' }));
                  }}
                  placeholder="Brief summary of the issue"
                  className="pf-input w-full px-4 py-2.5 text-sm"
                />
                {fieldErrors.title && (
                  <p className="mt-1.5 text-xs text-[var(--status-error-text)]">{fieldErrors.title}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    {t('form.category')} <span className="text-[var(--status-error-text)]">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="pf-input w-full px-4 py-2.5 text-sm"
                  >
                    {COMPLAINT_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value} className="bg-[var(--surface-card)] text-[var(--text-primary)]">
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    {t('form.severity')} <span className="text-[var(--status-error-text)]">*</span>
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="pf-input w-full px-4 py-2.5 text-sm"
                  >
                    {PRIORITY_OPTIONS.map((p) => (
                      <option key={p} value={p} className="bg-[var(--surface-card)] text-[var(--text-primary)]">
                        {t(`severity.${p}`, p)}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Target SLA deadline: {formatDate(computeDeadline(priority))}
                  </p>
                </div>
              </div>

              {/* Rule-based Smart Hint Chip (never auto-applied) */}
              {(smartHint.suggestedCategory || smartHint.suggestedSeverity) && (
                <div className="flex flex-wrap items-center gap-2 p-3 rounded-[20px] bg-white/[0.04] border border-[var(--border-subtle)] text-xs">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="text-[var(--text-secondary)]">
                    {t('form.suggested')}:{' '}
                    <strong className="text-white">
                      {smartHint.suggestedCategory ? formatCategoryLabel(smartHint.suggestedCategory) : formatCategoryLabel(category)}
                    </strong>
                    {smartHint.suggestedSeverity && (
                      <>
                        {' '}• <PriorityBadge priority={smartHint.suggestedSeverity} />
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (smartHint.suggestedCategory) setCategory(smartHint.suggestedCategory);
                      if (smartHint.suggestedSeverity) setPriority(smartHint.suggestedSeverity);
                      showToast('Smart hint applied.', 'success');
                    }}
                    className="ml-auto pf-btn-ghost px-3 py-1 text-[11px] font-medium"
                  >
                    {t('form.apply')}
                  </button>
                </div>
              )}

              {aiAnalysis?.duplicates?.length > 0 && (
                <div className="p-4 rounded-[20px] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-medium text-[var(--status-warning-text)]">
                    <CopyCheck className="w-4 h-4 shrink-0" />
                    <span>Possible Duplicate Complaint Detected</span>
                  </div>
                  <ul className="space-y-1">
                    {aiAnalysis.duplicates.map((dup) => (
                      <li key={dup.id} className="text-[11px] text-white flex items-center justify-between gap-2">
                        <span className="truncate">
                          {formatTokenNumber(dup)} — {dup.title}
                        </span>
                        <span className="text-[var(--status-warning-text)] shrink-0">
                          {dup.similarity}% match
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                    {t('form.description')} <span className="text-[var(--status-error-text)]">*</span>
                  </label>
                  <VoiceInputButton
                    onTranscript={(spoken) =>
                      setDescription((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken))
                    }
                    onError={(msg) => setGeneralError(msg)}
                  />
                </div>
                <textarea
                  rows={5}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (fieldErrors.description) setFieldErrors((p) => ({ ...p, description: '' }));
                  }}
                  placeholder="Provide location, details, and impact..."
                  className="pf-textarea w-full px-4 py-3 text-sm"
                />
                {fieldErrors.description && (
                  <p className="mt-1.5 text-xs text-[var(--status-error-text)]">{fieldErrors.description}</p>
                )}
              </div>

              <PhotoUploadTools
                files={proofFiles}
                setFiles={setProofFiles}
                previews={proofPreviews}
                setPreviews={setProofPreviews}
                onError={setGeneralError}
              />

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => navigate('/student/complaints')}
                  className="pf-btn-ghost px-5 py-2.5 text-xs font-medium"
                >
                  {t('form.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="pf-btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-medium disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? t('form.submitting') : t('form.submit')}</span>
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
