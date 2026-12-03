import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  ArrowRight,
  Clock,
  Lock,
  Camera,
  GitBranch,
  ChevronDown,
  MapPin,
  Mail,
  Phone,
  X,
  Copy,
  Check,
  BarChart3,
  FileSpreadsheet
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const handleQuickDemoLogin = async (email, password, role) => {
    try {
      setDemoLoadingRole(role);
      await login(email, password);
      setDemoModalOpen(false);
      navigate(role === 'admin' || role === 'staff' ? '/admin/dashboard' : '/student/dashboard');
    } catch (err) {
      console.error('Demo login failed:', err);
    } finally {
      setDemoLoadingRole(null);
    }
  };

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const routingRules = [
    { category: 'Hostel', assignee: 'Warden', sla: '3 days' },
    { category: 'Lab', assignee: 'Lab In-charge', sla: '3 days' },
    { category: 'Academic', assignee: 'HOD', sla: '3 days' },
    { category: 'Other', assignee: 'Admin', sla: '3 days' }
  ];

  const capabilities = [
    {
      title: 'Category-based auto-assignment',
      desc: 'Submitted complaints are routed directly to the responsible authority based on category. Admins can reassign tickets manually at any time.',
      icon: GitBranch
    },
    {
      title: '3-day SLA escalation',
      desc: 'A daily scheduled check flags any ticket unresolved past 3 days as Escalated, elevates it to higher authority, and logs the event in history.',
      icon: Clock
    },
    {
      title: 'Anonymous filing',
      desc: 'Checking "Submit anonymously" hides the student name and email from staff and admin views while keeping an internal user reference for tracking.',
      icon: Lock
    },
    {
      title: 'Photo attachments & ratings',
      desc: 'Attach up to 3 JPG or PNG files (max 5 MB each). Once a ticket is marked Resolved, students can leave a 1 to 5-star rating and comment.',
      icon: Camera
    },
    {
      title: 'Search, filter & pagination',
      desc: 'Filter complaints by status, category, department, or date range, search by keyword or complaint ID, and sort by newest or oldest.',
      icon: BarChart3
    },
    {
      title: 'Analytics & exports',
      desc: 'Admins can view category, status, and monthly trends with Recharts, track average resolution time, and export records to PDF or Excel.',
      icon: FileSpreadsheet
    }
  ];

  const roles = [
    {
      title: 'Student',
      desc: 'Submit and track campus grievances with photo evidence.',
      points: [
        'Lodge complaints with category auto-routing',
        'Upload up to 3 JPG/PNG attachments (5 MB max)',
        'Submit anonymously to hide name and email',
        'Rate resolved complaints from 1 to 5 stars'
      ],
      cta: user ? 'Open Student Dashboard' : 'Register as Student',
      to: user ? '/student/dashboard' : '/register'
    },
    {
      title: 'Staff / Warden',
      desc: 'Handle department-assigned issues and post updates.',
      points: [
        'View complaints routed to your department',
        'Update status: Pending, In Progress, Resolved',
        'Add official remarks and inspection notes',
        'Respect student anonymity on masked tickets'
      ],
      cta: user ? 'Open Staff Desk' : 'Staff Sign In',
      to: user ? '/admin/dashboard' : '/login'
    },
    {
      title: 'Administrator',
      desc: 'Oversee escalations, analytics, and institutional reports.',
      points: [
        'Reassign complaints across authorities manually',
        'Monitor 3-day SLA escalations and history',
        'Inspect Recharts analytics and average ratings',
        'Export filtered complaint lists to PDF and Excel'
      ],
      cta: user ? 'Open Admin Console' : 'Admin Sign In',
      to: user ? '/admin/dashboard' : '/login'
    }
  ];

  const faqs = [
    {
      q: 'How are complaints assigned to the right person?',
      a: 'Each category maps to a default authority in the server configuration (Hostel to Warden, Lab to Lab In-charge, Academic to HOD, Other to Admin). Administrators can reassign any ticket manually.'
    },
    {
      q: 'What happens if a complaint is not resolved on time?',
      a: 'A daily background job checks for open complaints older than 3 days. Those tickets are marked Escalated, routed to a higher authority, and recorded in the complaint timeline.'
    },
    {
      q: 'What does anonymous submission hide?',
      a: 'Your name and email address are hidden from staff and admin views for that complaint. Your user ID remains stored internally so the ticket still appears in your own dashboard.'
    },
    {
      q: 'What files can I attach to a complaint?',
      a: 'You can attach up to 3 images in JPG or PNG format, up to 5 MB per file. File type and size are validated on both the client and server.'
    }
  ];

  const dashboardPath = user
    ? user.role === 'admin' || user.role === 'staff'
      ? '/admin/dashboard'
      : '/student/dashboard'
    : '/register';

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans">
      <Navbar />

      {/* Hero */}
      <section className="border-b border-slate-800/80 py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-cobalt-400 mb-3">
                CampusCare Grievance Portal
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.15]">
                Track, route, and resolve campus complaints without lost paperwork.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                Students submit grievances with photo evidence and optional anonymity. Complaints auto-route to the right department head and escalate automatically if left unresolved after 3 days.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-cobalt-600 hover:bg-cobalt-500 rounded-lg transition-colors"
                >
                  <span>{user ? 'Go to Dashboard' : 'Lodge a Complaint'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors"
                >
                  Try Demo Accounts
                </button>
              </div>
            </div>

            {/* Real routing table instead of decorative fake ticket */}
            <div className="lg:col-span-5">
              <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">
                    Default Category Routing
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Auto-assigned
                  </span>
                </div>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                      <th className="py-2.5 px-5 font-medium">Category</th>
                      <th className="py-2.5 px-5 font-medium">Assigned To</th>
                      <th className="py-2.5 px-5 font-medium text-right">Escalation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {routingRules.map((rule) => (
                      <tr key={rule.category}>
                        <td className="py-3 px-5 font-medium text-slate-200">{rule.category}</td>
                        <td className="py-3 px-5 text-cobalt-400">{rule.assignee}</td>
                        <td className="py-3 px-5 text-right text-slate-400 font-mono text-xs">{rule.sla}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="px-5 py-3 bg-slate-950/50 border-t border-slate-800 text-xs text-slate-400">
                  Admins can manually reassign any complaint from the dashboard.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section id="features" className="py-16 lg:py-24 border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Built for clear accountability from submission to closure
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400">
              Every ticket has a single owner, timestamped status history, and a 3-day escalation window.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {capabilities.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl bg-slate-900/70 border border-slate-800 p-6 flex flex-col"
                >
                  <div className="w-9 h-9 rounded-lg bg-slate-800 text-cobalt-400 flex items-center justify-center mb-4">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-semibold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Portals by Role */}
      <section id="portals" className="py-16 lg:py-24 border-b border-slate-800/80 bg-slate-900/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Role-based portals
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400">
              Separate views and permissions for students, department staff, and administrators.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {roles.map((role) => (
              <div
                key={role.title}
                className="rounded-xl bg-slate-900 border border-slate-800 p-6 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {role.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-400">
                    {role.desc}
                  </p>
                  <ul className="mt-5 pt-5 border-t border-slate-800 space-y-2.5 text-sm text-slate-300">
                    {role.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-cobalt-400 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-800">
                  <Link
                    to={role.to}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-colors"
                  >
                    <span>{role.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ + Official Desk Contact */}
      <section id="faq" className="py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-bold text-white tracking-tight mb-6">
                Frequently asked questions
              </h2>
              <div className="divide-y divide-slate-800 border-y border-slate-800">
                {faqs.map((faq, idx) => (
                  <div key={faq.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      className="w-full py-4 flex items-center justify-between text-left gap-4"
                    >
                      <span className="text-sm sm:text-base font-medium text-white">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                          openFaq === idx ? 'rotate-180 text-white' : ''
                        }`}
                      />
                    </button>
                    {openFaq === idx && (
                      <p className="pb-4 text-sm text-slate-400 leading-relaxed">
                        {faq.a}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div id="contact" className="lg:col-span-5">
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-6">
                <h2 className="text-lg font-semibold text-white mb-1">
                  Campus Grievance Cell
                </h2>
                <p className="text-sm text-slate-400 mb-6">
                  Direct support for urgent safety issues or account assistance.
                </p>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-slate-200">Office</div>
                      <div className="text-slate-400">Room 108, Administrative Block, Main Campus</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-slate-200">Email</div>
                      <a href="mailto:grievance@campuscare.edu" className="text-cobalt-400 hover:underline">
                        grievance@campuscare.edu
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-slate-200">Helpline</div>
                      <div className="text-slate-400">+91 (080) 2845-6789 (Mon–Sat, 9 AM – 5 PM IST)</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      {/* Demo Accounts Modal */}
      {demoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full p-6 relative">
            <button
              type="button"
              onClick={() => setDemoModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-semibold text-white">Demo accounts</h3>
            <p className="text-xs text-slate-400 mt-1 mb-5">
              Sign in directly with a seeded test account to inspect each role.
            </p>

            <div className="space-y-3">
              {[
                { label: 'Student', email: 'kiran@student.college.edu', pass: 'Student@123', role: 'student' },
                { label: 'Staff / Warden', email: 'staff@campuscare.edu', pass: 'Staff@123', role: 'staff' },
                { label: 'Administrator', email: 'admin@campuscare.edu', pass: 'Admin@123', role: 'admin' }
              ].map((acc) => (
                <div key={acc.role} className="rounded-lg bg-slate-950 border border-slate-800 p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-white">{acc.label}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(`${acc.email} / ${acc.pass}`, acc.role)}
                      className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1"
                    >
                      {copiedKey === acc.role ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="text-xs font-mono text-slate-400 mb-3">
                    {acc.email} &middot; {acc.pass}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin(acc.email, acc.pass, acc.role)}
                    disabled={demoLoadingRole !== null}
                    className="w-full py-2 px-3 rounded-lg bg-cobalt-600 hover:bg-cobalt-500 text-white text-xs font-medium transition-colors disabled:opacity-50"
                  >
                    {demoLoadingRole === acc.role ? 'Signing in...' : `Sign in as ${acc.label}`}
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 text-center">
              <Link
                to="/login"
                onClick={() => setDemoModalOpen(false)}
                className="text-xs text-slate-400 hover:text-white underline underline-offset-4"
              >
                Go to standard login page
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
