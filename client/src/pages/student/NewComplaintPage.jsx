import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import {
  Upload,
  X,
  AlertCircle,
  Image as ImageIcon,
  Send,
  EyeOff,
  UserCheck,
  CheckCircle2,
  Info
} from 'lucide-react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function NewComplaintPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Hostel');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Attachments state (up to 3 files)
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);

  // Form validation errors
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const navigate = useNavigate();
  const { showToast } = useToast();

  // Central mapping preview matching server config
  const categoryAssignments = {
    'Hostel': { authority: 'Warden', department: 'Campus Living & Dining' },
    'Lab': { authority: 'Lab In-charge', department: 'IT & Network Services' },
    'Wi-Fi/Network': { authority: 'Network Admin', department: 'IT & Network Services' },
    'Classroom': { authority: 'Estate Officer', department: 'Infrastructure & Maintenance' },
    'Canteen': { authority: 'Canteen Supervisor', department: 'Campus Living & Dining' },
    'Electrical': { authority: 'Electrical Engineer', department: 'Infrastructure & Maintenance' },
    'Plumbing': { authority: 'Plumbing Supervisor', department: 'Infrastructure & Maintenance' },
    'Academic/Faculty': { authority: 'HOD', department: 'Academic & Examination Affairs' },
    'Other': { authority: 'Admin', department: 'Infrastructure & Maintenance' }
  };

  const categories = Object.keys(categoryAssignments);

  const priorities = [
    { label: 'Low', desc: 'Minor issue not impeding immediate study' },
    { label: 'Medium', desc: 'Standard issue affecting daily convenience' },
    { label: 'High', desc: 'Urgent hazard, outage, or academic blocker' }
  ];

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setFieldErrors(prev => ({ ...prev, files: '' }));

    if (selectedFiles.length + files.length > 3) {
      setFieldErrors(prev => ({ ...prev, files: 'You can upload a maximum of 3 image attachments.' }));
      return;
    }

    const validFiles = [];
    const newPreviews = [];

    for (const file of files) {
      const ext = file.name.split('.').pop().toLowerCase();
      if (!['jpg', 'jpeg', 'png'].includes(ext)) {
        setFieldErrors(prev => ({ ...prev, files: 'Only JPG and PNG image files are supported.' }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setFieldErrors(prev => ({ ...prev, files: `"${file.name}" exceeds the 5 MB maximum size limit.` }));
        return;
      }
      validFiles.push(file);
      newPreviews.push({
        url: URL.createObjectURL(file),
        name: file.name,
        size: (file.size / 1024).toFixed(0) + ' KB'
      });
    }

    setSelectedFiles(prev => [...prev, ...validFiles]);
    setFilePreviews(prev => [...prev, ...newPreviews]);
  };

  const removeFile = (index) => {
    URL.revokeObjectURL(filePreviews[index]?.url);
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setFilePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const errors = {};
    if (!title.trim()) {
      errors.title = 'Please enter a clear title for your complaint.';
    } else if (title.trim().length < 5) {
      errors.title = 'Title must contain at least 5 characters.';
    }

    if (!description.trim()) {
      errors.description = 'Detailed description is required to help authorities investigate.';
    } else if (description.trim().length < 15) {
      errors.description = 'Please provide more details (minimum 15 characters).';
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
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('category', category);
      formData.append('description', description.trim());
      formData.append('priority', priority);
      formData.append('is_anonymous', isAnonymous ? 'true' : 'false');

      // Append up to 3 images
      selectedFiles.forEach((file) => {
        formData.append('images', file);
      });

      const res = await api.post('/complaints', formData);
      showToast(`Complaint ${res.complaint.id} logged and auto-assigned!`, 'success');
      navigate('/student/complaints');
    } catch (err) {
      setGeneralError(err.message || 'Failed to submit grievance. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const currentAssignment = categoryAssignments[category] || categoryAssignments['Other'];

  return (
    <div className="min-h-screen flex bg-page dark:bg-slate-950 transition-colors">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onToggleMobileSidebar={() => setMobileOpen(true)}
          pageTitle="Submit New Complaint"
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl w-full mx-auto space-y-6">
          {/* Header */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Lodge Institutional Grievance
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Submit your concern to campus authorities. Your ticket will be automatically routed based on category.
            </p>
          </div>

          {generalError && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{generalError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-soft p-6 sm:p-8 space-y-6">
            {/* Title */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Complaint Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (fieldErrors.title) setFieldErrors(prev => ({ ...prev, title: '' }));
                }}
                placeholder="e.g. Wi-Fi router offline in Hostel Block B 3rd Floor"
                className={`w-full px-4 py-2.5 rounded-lg border text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-cobalt-500 transition-colors ${
                  fieldErrors.title
                    ? 'border-rose-300 dark:border-rose-800 focus:ring-rose-400'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
              />
              {fieldErrors.title && (
                <p className="text-xs text-rose-600 dark:text-rose-400 font-medium mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {fieldErrors.title}
                </p>
              )}
            </div>

            {/* Category & Auto-assign Notice */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Category <span className="text-rose-500">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-cobalt-500 transition-colors"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Auto-Assignment Preview Box */}
              <div className="p-3.5 rounded-xl bg-cobalt-50/70 dark:bg-slate-800/80 border border-cobalt-200/80 dark:border-slate-700 flex items-start gap-3">
                <UserCheck className="w-5 h-5 text-cobalt-600 dark:text-cobalt-400 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-200 block">
                    Auto-Assignment Routing
                  </span>
                  <span className="text-slate-600 dark:text-slate-400 mt-0.5 block">
                    Assigned to: <strong className="text-cobalt-700 dark:text-cobalt-300">{currentAssignment.authority}</strong> ({currentAssignment.department})
                  </span>
                </div>
              </div>
            </div>

            {/* Priority Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Priority Level
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {priorities.map((item) => {
                  const selected = priority === item.label;
                  return (
                    <div
                      key={item.label}
                      onClick={() => setPriority(item.label)}
                      className={`cursor-pointer p-3.5 rounded-xl border transition-all ${
                        selected
                          ? 'border-cobalt-500 bg-cobalt-50/60 dark:bg-cobalt-950/40 text-cobalt-900 dark:text-cobalt-200 ring-2 ring-cobalt-500/20'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold uppercase tracking-wider">
                          {item.label}
                        </span>
                        {selected && <CheckCircle2 className="w-4 h-4 text-cobalt-600 dark:text-cobalt-400" />}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Detailed Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (fieldErrors.description) setFieldErrors(prev => ({ ...prev, description: '' }));
                }}
                placeholder="Describe the issue, exact campus location (room, floor, building), and when it started..."
                className={`w-full px-4 py-2.5 rounded-lg border text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-cobalt-500 transition-colors ${
                  fieldErrors.description
                    ? 'border-rose-300 dark:border-rose-800 focus:ring-rose-400'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
              />
              {fieldErrors.description && (
                <p className="text-xs text-rose-600 dark:text-rose-400 font-medium mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {fieldErrors.description}
                </p>
              )}
            </div>

            {/* Attachments (Up to 3 images: JPG / PNG, Max 5MB) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Image Attachments (Max 3 files, JPG/PNG, 5 MB each)
                </label>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedFiles.length} / 3 selected
                </span>
              </div>

              {selectedFiles.length < 3 && (
                <div className="relative border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-5 text-center hover:border-cobalt-500 dark:hover:border-cobalt-400 transition-colors">
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center gap-2 pointer-events-none">
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
                      <Upload className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Click to upload photos or drag & drop
                    </span>
                    <span className="text-[11px] text-slate-400">
                      High resolution clear photos speed up technician dispatch
                    </span>
                  </div>
                </div>
              )}

              {fieldErrors.files && (
                <p className="text-xs text-rose-600 dark:text-rose-400 font-medium mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {fieldErrors.files}
                </p>
              )}

              {/* Thumbnail previews */}
              {filePreviews.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                  {filePreviews.map((preview, index) => (
                    <div
                      key={index}
                      className="relative flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      <img
                        src={preview.url}
                        alt="Preview"
                        className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                          {preview.name}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {preview.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white dark:hover:bg-slate-700 transition-colors"
                        aria-label="Remove image"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Anonymous Submission Checkbox */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-cobalt-600 focus:ring-cobalt-500 border-slate-300 dark:border-slate-700 cursor-pointer"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <EyeOff className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    Submit Anonymously
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 block leading-relaxed">
                    Check this option to hide your student name, email, and academic details from college staff and department heads. Your complaint will be labeled as "Anonymous Student".
                  </span>
                </div>
              </label>
            </div>

            {/* Submit Action */}
            <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => navigate('/student/complaints')}
                className="px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs sm:text-sm font-bold text-white bg-cobalt-600 hover:bg-cobalt-700 shadow-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit Grievance
                  </>
                )}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
