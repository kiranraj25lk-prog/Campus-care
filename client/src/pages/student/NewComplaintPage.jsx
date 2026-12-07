import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { AlertCircle, Send } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { COMPLAINT_CATEGORIES } from '../../lib/complaintHelpers';
import { useToast } from '../../context/ToastContext';

export default function NewComplaintPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('hostel');
  const [description, setDescription] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const navigate = useNavigate();
  const { showToast } = useToast();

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
      const { error } = await supabase
        .from('complaints')
        .insert({
          title: title.trim(),
          description: description.trim(),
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
