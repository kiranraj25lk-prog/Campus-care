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
    { category: 'HOSTEL', assignee: 'WARDEN', sla: '03D' },
    { category: 'LAB', assignee: 'LAB IN-CHARGE', sla: '03D' },
    { category: 'ACADEMIC', assignee: 'HOD', sla: '03D' },
    { category: 'OTHER', assignee: 'ADMIN', sla: '03D' }
  ];

  const capabilities = [
    {
      index: '01',
      title: 'Category Auto-Routing',
      desc: 'Submitted complaints are routed directly to the responsible authority based on category. Admins can reassign tickets manually at any time.',
      icon: GitBranch
    },
    {
      index: '02',
      title: '3-Day SLA Escalation',
      desc: 'A daily scheduled check flags any ticket unresolved past 3 days as Escalated, elevates it to higher authority, and logs the event in history.',
      icon: Clock
    },
    {
      index: '03',
      title: 'Anonymous Filing',
      desc: 'Checking "Submit anonymously" hides the student name and email from staff and admin views while keeping an internal user reference for tracking.',
      icon: Lock
    },
    {
      index: '04',
      title: 'Attachments & Ratings',
      desc: 'Attach up to 3 JPG or PNG files (max 5 MB each). Once a ticket is marked Resolved, students can leave a 1 to 5-star rating and comment.',
      icon: Camera
    },
    {
      index: '05',
      title: 'Search & Filtering',
      desc: 'Filter complaints by status, category, department, or date range, search by keyword or complaint ID, and sort by newest or oldest.',
      icon: BarChart3
    },
    {
      index: '06',
      title: 'Analytics & Exports',
      desc: 'Admins can view category, status, and monthly trends with Recharts, track average resolution time, and export records to PDF or Excel.',
      icon: FileSpreadsheet
    }
  ];

  const roles = [
    {
      code: 'ROLE // 01',
      title: 'Student',
      desc: 'Submit and track campus grievances with photo evidence.',
      points: [
        'Lodge complaints with category auto-routing',
        'Upload up to 3 JPG/PNG attachments (5 MB max)',
        'Submit anonymously to hide name and email',
        'Rate resolved complaints from 1 to 5 stars'
      ],
      cta: user ? 'OPEN STUDENT DASHBOARD' : 'REGISTER AS STUDENT',
      to: user ? '/student/dashboard' : '/register'
    },
    {
      code: 'ROLE // 02',
      title: 'Staff / Warden',
      desc: 'Handle department-assigned issues and post updates.',
      points: [
        'View complaints routed to your department',
        'Update status: Pending, In Progress, Resolved',
        'Add official remarks and inspection notes',
        'Respect student anonymity on masked tickets'
      ],
      cta: user ? 'OPEN STAFF DESK' : 'STAFF SIGN IN',
      to: user ? '/admin/dashboard' : '/login'
    },
    {
      code: 'ROLE // 03',
      title: 'Administrator',
      desc: 'Oversee escalations, analytics, and institutional reports.',
      points: [
        'Reassign complaints across authorities manually',
        'Monitor 3-day SLA escalations and history',
        'Inspect Recharts analytics and average ratings',
        'Export filtered complaint lists to PDF and Excel'
      ],
      cta: user ? 'OPEN ADMIN CONSOLE' : 'ADMIN SIGN IN',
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
    <div className="min-h-screen flex flex-col bg-[#F4F4F4] dark:bg-black text-neutral-950 dark:text-neutral-100 font-sans transition-colors">
      <Navbar />

      {/* Hero */}
      <section className="nothing-dot-grid border-b border-neutral-300 dark:border-neutral-800 py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-[#0D0D0D] font-mono text-[11px] uppercase tracking-widest text-neutral-700 dark:text-neutral-300 mb-6">
                <span className="w-2 h-2 rounded-full bg-[#D71921]" />
                <span>GRIEVANCE OS // V2.0</span>
              </div>

              <h1 className="font-dot text-3xl sm:text-5xl lg:text-[3.25rem] font-bold text-neutral-950 dark:text-white tracking-tight leading-[1.1] uppercase">
                Track, route, and resolve campus complaints.
              </h1>

              <p className="mt-6 text-base sm:text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-2xl">
                Students submit grievances with photo evidence and optional anonymity. Tickets auto-route to the right department head and escalate automatically if left unresolved after 3 days.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full font-mono text-xs font-bold uppercase tracking-wider text-white bg-[#D71921] hover:bg-[#B9151C] transition-colors"
                >
                  <span>{user ? 'GO TO DASHBOARD' : 'LODGE A COMPLAINT'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-full font-mono text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white bg-white dark:bg-[#0D0D0D] hover:bg-neutral-100 dark:hover:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 transition-colors"
                >
                  TRY DEMO ACCOUNTS
                </button>
              </div>
            </div>

            {/* Hardware-style Routing Matrix Widget */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white dark:bg-[#0D0D0D] border border-neutral-300 dark:border-neutral-800 overflow-hidden">
                <div className="px-5 py-3.5 border-b border-neutral-300 dark:border-neutral-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#D71921]" />
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-neutral-950 dark:text-white">
                      ROUTING_MATRIX
                    </span>
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-500">
                    AUTO-DISPATCH
                  </span>
                </div>

                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-neutral-200 dark:border-neutral-800/80 text-neutral-500">
                      <th className="py-3 px-5 font-normal uppercase">CATEGORY</th>
                      <th className="py-3 px-5 font-normal uppercase">AUTHORITY</th>
                      <th className="py-3 px-5 font-normal uppercase text-right">SLA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/80">
                    {routingRules.map((rule) => (
                      <tr key={rule.category}>
                        <td className="py-3.5 px-5 font-bold text-neutral-950 dark:text-white">
                          {rule.category}
                        </td>
                        <td className="py-3.5 px-5 text-neutral-700 dark:text-neutral-300">
                          {rule.assignee}
                        </td>
                        <td className="py-3.5 px-5 text-right text-[#D71921] font-bold">
                          {rule.sla}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="px-5 py-3 bg-neutral-100 dark:bg-black border-t border-neutral-300 dark:border-neutral-800 font-mono text-[11px] text-neutral-500">
                  MANUAL REASSIGNMENT AVAILABLE FOR ADMINS
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section id="features" className="py-16 lg:py-24 border-b border-neutral-300 dark:border-neutral-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-dot text-2xl sm:text-4xl font-bold text-neutral-950 dark:text-white tracking-tight uppercase">
              SYSTEM CAPABILITIES
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-400">
              Every ticket has a single owner, timestamped status history, and a 3-day escalation window.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {capabilities.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-white dark:bg-[#0D0D0D] border border-neutral-300 dark:border-neutral-800 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="font-mono text-xs font-bold text-neutral-400 dark:text-neutral-600">
                        // {item.index}
                      </span>
                      <div className="w-9 h-9 rounded-full border border-neutral-300 dark:border-neutral-800 flex items-center justify-center text-neutral-900 dark:text-white">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="text-base font-semibold text-neutral-950 dark:text-white mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Portals by Role */}
      <section id="portals" className="py-16 lg:py-24 border-b border-neutral-300 dark:border-neutral-800 bg-white dark:bg-[#050505]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-dot text-2xl sm:text-4xl font-bold text-neutral-950 dark:text-white tracking-tight uppercase">
              ACCESS PORTALS
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-400">
              Separate views and permissions for students, department staff, and administrators.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {roles.map((role) => (
              <div
                key={role.title}
                className="rounded-2xl bg-[#F4F4F4] dark:bg-[#0D0D0D] border border-neutral-300 dark:border-neutral-800 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="font-mono text-[11px] tracking-widest text-[#D71921] font-bold mb-2">
                    {role.code}
                  </div>
                  <h3 className="text-xl font-bold text-neutral-950 dark:text-white">
                    {role.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
                    {role.desc}
                  </p>
                  <ul className="mt-5 pt-5 border-t border-neutral-300 dark:border-neutral-800 space-y-2.5 text-sm text-neutral-800 dark:text-neutral-300">
                    {role.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-neutral-950 dark:bg-white shrink-0 mt-2" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-5 border-t border-neutral-300 dark:border-neutral-800">
                  <Link
                    to={role.to}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full font-mono text-xs font-bold uppercase tracking-wider bg-neutral-950 dark:bg-white text-white dark:text-black hover:bg-[#D71921] dark:hover:bg-[#D71921] dark:hover:text-white transition-colors"
                  >
                    <span>{role.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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
              <h2 className="font-dot text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white tracking-tight uppercase mb-6">
                FAQ
              </h2>
              <div className="divide-y divide-neutral-300 dark:divide-neutral-800 border-y border-neutral-300 dark:border-neutral-800">
                {faqs.map((faq, idx) => (
                  <div key={faq.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      className="w-full py-4 flex items-center justify-between text-left gap-4"
                    >
                      <span className="text-sm sm:text-base font-medium text-neutral-950 dark:text-white">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-neutral-500 shrink-0 transition-transform ${
                          openFaq === idx ? 'rotate-180 text-[#D71921]' : ''
                        }`}
                      />
                    </button>
                    {openFaq === idx && (
                      <p className="pb-4 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        {faq.a}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div id="contact" className="lg:col-span-5">
              <div className="rounded-2xl bg-white dark:bg-[#0D0D0D] border border-neutral-300 dark:border-neutral-800 p-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-[#D71921]" />
                  <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-neutral-950 dark:text-white">
                    GRIEVANCE CELL // DESK
                  </h2>
                </div>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-6">
                  Direct support for urgent safety issues or account assistance.
                </p>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#D71921] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-mono text-[11px] uppercase text-neutral-500">OFFICE</div>
                      <div className="text-neutral-900 dark:text-neutral-200">Room 108, Administrative Block, Main Campus</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#D71921] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-mono text-[11px] uppercase text-neutral-500">EMAIL</div>
                      <a href="mailto:grievance@campuscare.edu" className="text-neutral-900 dark:text-white hover:text-[#D71921] transition-colors">
                        grievance@campuscare.edu
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#D71921] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-mono text-[11px] uppercase text-neutral-500">HELPLINE</div>
                      <div className="font-mono text-xs text-neutral-900 dark:text-neutral-200">
                        +91 (080) 2845-6789 (MON-SAT 09:00-17:00 IST)
                      </div>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="bg-white dark:bg-[#0D0D0D] border border-neutral-300 dark:border-neutral-800 rounded-2xl max-w-md w-full p-6 relative">
            <button
              type="button"
              onClick={() => setDemoModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-neutral-500 hover:text-neutral-950 dark:hover:text-white rounded-full border border-transparent hover:border-neutral-300 dark:hover:border-neutral-700"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-dot text-xl font-bold uppercase text-neutral-950 dark:text-white">
              DEMO ACCOUNTS
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 mb-5">
              Sign in directly with a seeded test account to inspect each role.
            </p>

            <div className="space-y-3">
              {[
                { label: 'STUDENT', email: 'kiran@student.college.edu', pass: 'Student@123', role: 'student' },
                { label: 'STAFF / WARDEN', email: 'staff@campuscare.edu', pass: 'Staff@123', role: 'staff' },
                { label: 'ADMINISTRATOR', email: 'admin@campuscare.edu', pass: 'Admin@123', role: 'admin' }
              ].map((acc) => (
                <div key={acc.role} className="rounded-xl bg-[#F4F4F4] dark:bg-black border border-neutral-300 dark:border-neutral-800 p-3.5">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-xs font-bold text-neutral-950 dark:text-white">
                      {acc.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(`${acc.email} / ${acc.pass}`, acc.role)}
                      className="font-mono text-[11px] text-neutral-500 hover:text-neutral-950 dark:hover:text-white inline-flex items-center gap-1"
                    >
                      {copiedKey === acc.role ? (
                        <>
                          <Check className="w-3 h-3 text-[#D71921]" />
                          <span>COPIED</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>COPY</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="text-xs font-mono text-neutral-600 dark:text-neutral-400 mb-3">
                    {acc.email} &middot; {acc.pass}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin(acc.email, acc.pass, acc.role)}
                    disabled={demoLoadingRole !== null}
                    className="w-full py-2 px-3 rounded-full bg-[#D71921] hover:bg-[#B9151C] text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
                  >
                    {demoLoadingRole === acc.role ? 'SIGNING IN...' : `SIGN IN AS ${acc.label}`}
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 text-center">
              <Link
                to="/login"
                onClick={() => setDemoModalOpen(false)}
                className="font-mono text-xs text-neutral-500 hover:text-neutral-950 dark:hover:text-white underline underline-offset-4"
              >
                STANDARD LOGIN PAGE
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
