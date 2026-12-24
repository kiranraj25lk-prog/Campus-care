import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import PriorityBadge from '../../components/PriorityBadge';
import { AlertCircle, Send, ImagePlus, X, Sparkles, CopyCheck, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import {
  COMPLAINT_CATEGORIES,
  PRIORITY_OPTIONS,
  computeDeadline,
  formatCategoryLabel,
  formatDate,
  formatShortId,
  formatTokenNumber,
  insertComplaintWithFallback,
  uploadComplaintProofs,
  appendProofUrlsToDescription
} from '../../lib/complaintHelpers';
import { analyzeComplaintText } from '../../lib/aiEngine';
import { triggerEmailNotification } from '../../lib/notifications';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function NewComplaintPage() {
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

  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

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

  const handleFileSelect = (e) => {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;
    setGeneralError('');

    const combined = [...proofFiles, ...selected].slice(0, 3);
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    for (const file of combined) {
      if (!allowed.includes(file.type)) {
        setGeneralError('Only JPG, PNG, or WebP images are allowed as proof.');
        e.target.value = '';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setGeneralError(`"${file.name}" exceeds the 5 MB size limit.`);
        e.target.value = '';
        return;
      }
    }

    proofPreviews.forEach((url) => URL.revokeObjectURL(url));
    setProofFiles(combined);
    setProofPreviews(combined.map((f) => URL.createObjectURL(f)));
    e.target.value = '';
  };

  const handleRemoveProof = (index) => {
    URL.revokeObjectURL(proofPreviews[index]);
    setProofFiles((prev) => prev.filter((_, i) => i !== index));
    setProofPreviews((prev) => prev.filter((_, i) => i !== index));
  };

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

      // Fire confirmation & staff alert emails (non-blocking)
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
          pageTitle="Submit New Complaint"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-3xl w-full mx-auto">
          <div className="pf-card pf-fade-up p-6 sm:p-8">
            <div className="mb-6 pb-5 border-b border-[var(--border-subtle)]">
              <h2 className="text-xl font-medium text-white tracking-tight">
                Lodge a Campus Grievance
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Describe the issue clearly so the administration can review and resolve it promptly.
              </p>
            </div>

            {generalError && (
              <div className="mb-5 p-3.5 rounded-[20px] bg-[var(--status-error-bg)] border border-[var(--status-error-border)] flex items-start gap-2.5 text-xs text-[var(--status-error-text)]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{generalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Complaint Title <span className="text-[var(--status-error-text)]">*</span>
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
                    Category <span className="text-[var(--status-error-text)]">*</span>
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
                    Priority Level <span className="text-[var(--status-error-text)]">*</span>
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="pf-input w-full px-4 py-2.5 text-sm"
                  >
                    {PRIORITY_OPTIONS.map((p) => (
                      <option key={p} value={p} className="bg-[var(--surface-card)] text-[var(--text-primary)]">
                        {p}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Target SLA deadline: {formatDate(computeDeadline(priority))}
                  </p>
                </div>
              </div>

              {aiAnalysis && (
                <div className="p-4 rounded-[20px] bg-white/[0.04] border border-[var(--border-subtle)] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-white">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>AI Smart Triage</span>
                      <span className="pf-badge px-2 py-0.5 text-[10px]">
                        {aiAnalysis.confidence}% confidence
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCategory(aiAnalysis.suggestedCategory);
                        setPriority(aiAnalysis.recommendedPriority);
                        showToast('Applied AI category & priority suggestion.', 'success');
                      }}
                      className="pf-btn-ghost px-3 py-1 text-[11px] font-medium"
                    >
                      Apply Suggestions
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <span>Suggested Category:</span>
                    <strong className="text-white">{formatCategoryLabel(aiAnalysis.suggestedCategory)}</strong>
                    <span className="mx-1">•</span>
                    <span>Recommended Priority:</span>
                    <PriorityBadge priority={aiAnalysis.recommendedPriority} />
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">{aiAnalysis.priorityReason}</p>
                </div>
              )}

              {aiAnalysis?.duplicates?.length > 0 && (
                <div className="p-4 rounded-[20px] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-medium text-[var(--status-warning-text)]">
                    <CopyCheck className="w-4 h-4 shrink-0" />
                    <span>Possible Duplicate Complaint Detected</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    You already have similar active complaint(s). You can still submit if this is a new incident:
                  </p>
                  <ul className="space-y-1">
                    {aiAnalysis.duplicates.map((dup) => (
                      <li key={dup.id} className="text-[11px] text-white flex items-center justify-between gap-2">
                        <span className="truncate">
                          #{formatShortId(dup.id)} — {dup.title}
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
                <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Description <span className="text-[var(--status-error-text)]">*</span>
                </label>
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

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Photo Proof <span className="text-[var(--text-muted)] normal-case">(Optional, up to 3 images, max 5 MB each)</span>
                </label>
                <label className="flex items-center justify-center gap-2.5 w-full px-4 py-4 rounded-[20px] border border-dashed border-[var(--border-subtle)] bg-[var(--surface-glass)] hover:bg-[var(--surface-glass-hover)] hover:border-[var(--border-glow)] cursor-pointer transition text-xs text-[var(--text-secondary)]">
                  <ImagePlus className="w-4 h-4 shrink-0" />
                  <span>
                    {proofFiles.length >= 3
                      ? 'Maximum 3 photos attached'
                      : 'Click to attach JPG, PNG, or WebP photo proof'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={proofFiles.length >= 3}
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>

                {proofPreviews.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    {proofPreviews.map((src, idx) => (
                      <div
                        key={src}
                        className="relative group rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-black/20 aspect-video"
                      >
                        <img
                          src={src}
                          alt={`Proof ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveProof(idx)}
                          aria-label={`Remove proof ${idx + 1}`}
                          className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 text-white hover:bg-black transition"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => navigate('/student/complaints')}
                  className="pf-btn-ghost px-5 py-2.5 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="pf-btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-medium disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Submitting...' : 'Submit Complaint'}</span>
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
