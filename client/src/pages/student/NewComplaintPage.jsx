import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { AlertCircle, Send, ImagePlus, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import {
  COMPLAINT_CATEGORIES,
  uploadComplaintProofs,
  appendProofUrlsToDescription
} from '../../lib/complaintHelpers';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function NewComplaintPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('hostel');
  const [description, setDescription] = useState('');
  const [proofFiles, setProofFiles] = useState([]);
  const [proofPreviews, setProofPreviews] = useState([]);

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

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

      const { error } = await supabase
        .from('complaints')
        .insert({
          title: title.trim(),
          description: finalDescription,
          category
        });

      if (error) throw error;

      showToast('Complaint submitted successfully!', 'success');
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
