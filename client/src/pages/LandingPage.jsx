import React, { useState } from 'react';
import { Link } from 'react-router-dom';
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
  BarChart3,
  FileSpreadsheet,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();
  const [openFaq, setOpenFaq] = useState(0);

  const routingRules = [
    { category: 'Hostel', assignee: 'Warden', sla: '3 days' },
    { category: 'Lab', assignee: 'Lab In-charge', sla: '3 days' },
    { category: 'Academic', assignee: 'HOD', sla: '3 days' },
    { category: 'Other', assignee: 'Admin', sla: '3 days' }
  ];

  const capabilities = [
    {
      title: 'Category Auto-Assignment',
      desc: 'Submitted complaints are routed directly to the responsible authority based on category. Admins can reassign tickets manually at any time.',
      icon: GitBranch
    },
    {
      title: '3-Day SLA Escalation',
      desc: 'A daily scheduled check flags any ticket unresolved past 3 days as Escalated, elevates it to higher authority, and logs the event in history.',
      icon: Clock
    },
    {
      title: 'Anonymous Filing',
      desc: 'Checking "Submit anonymously" hides the student name and email from staff and admin views while keeping an internal user reference for tracking.',
      icon: Lock
    },
    {
      title: 'Photo Attachments & Ratings',
      desc: 'Attach up to 3 JPG or PNG files (max 5 MB each). Once a ticket is marked Resolved, students can leave a 1 to 5-star rating and comment.',
      icon: Camera
    },
    {
      title: 'Search, Filter & Pagination',
      desc: 'Filter complaints by status, category, department, or date range, search by keyword or complaint ID, and sort by newest or oldest.',
      icon: BarChart3
    },
    {
      title: 'Analytics & Exports',
      desc: 'Admins can view category, status, and monthly trends with Recharts, track average resolution time, and export records to PDF or Excel.',
      icon: FileSpreadsheet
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
    : '/login';

  return (
    <div className="min-h-screen flex flex-col blue-beam-bg text-slate-100 font-sans">
      <Navbar />

      {/* Hero */}
      <section className="border-b border-sky-500/15 py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.15]">
                Track, route, and resolve campus complaints without lost paperwork.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                Students submit grievances with photo evidence and optional anonymity. Complaints auto-route to the right department head and escalate automatically if left unresolved after 3 days.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link
                  to={user ? dashboardPath : '/register'}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold text-slate-950 bg-gradient-to-r from-sky-300 via-sky-400 to-blue-600 shadow-[0_0_24px_rgba(56,189,248,0.5)] hover:shadow-[0_0_32px_rgba(56,189,248,0.75)] transition-all"
                >
                  <span>{user ? 'Go to Dashboard' : 'Lodge a Complaint'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-medium text-slate-200 bg-white/5 hover:bg-white/10 border border-white/15 hover:border-sky-400/50 transition-colors"
                >
                  Sign In
                </Link>
              </div>
            </div>

            {/* Glass Routing Table */}
            <div className="lg:col-span-5">
              <div className="glass-blue-card rounded-[28px] overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">
                    Default Category Routing
                  </span>
                  <span className="text-xs text-sky-300 font-medium">
                    Auto-assigned
                  </span>
                </div>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs text-slate-400">
                      <th className="py-3 px-6 font-medium">Category</th>
                      <th className="py-3 px-6 font-medium">Assigned To</th>
                      <th className="py-3 px-6 font-medium text-right">Escalation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {routingRules.map((rule) => (
                      <tr key={rule.category}>
                        <td className="py-3.5 px-6 font-medium text-white">{rule.category}</td>
                        <td className="py-3.5 px-6 text-sky-300">{rule.assignee}</td>
                        <td className="py-3.5 px-6 text-right text-slate-400 text-xs">{rule.sla}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="px-6 py-3.5 bg-black/30 border-t border-white/10 text-xs text-slate-400">
                  Admins can manually reassign any complaint from the dashboard.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section id="features" className="py-16 lg:py-24 border-b border-sky-500/15">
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
                  className="glass-blue-card rounded-[24px] p-6 flex flex-col"
                >
                  <div className="w-10 h-10 rounded-full bg-sky-400/10 border border-sky-400/25 text-sky-300 flex items-center justify-center mb-4">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-semibold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Two Columns: Student Login & Sign Up | Warden Options */}
      <section id="portals" className="py-16 lg:py-24 border-b border-sky-500/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Access Portals
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400">
              Choose your portal to sign in or register an account.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Column 1: Student */}
            <div className="glass-blue-card rounded-[32px] p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Student</h3>
                <p className="mt-1.5 text-sm text-slate-400">
                  Submit and track campus grievances with photo evidence.
                </p>
                <ul className="mt-6 pt-6 border-t border-white/10 space-y-3 text-sm text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>Lodge complaints with automatic department routing</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>Upload up to 3 JPG or PNG attachments (5 MB max)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>Submit anonymously to hide name and email</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>Rate resolved complaints from 1 to 5 stars</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row gap-3">
                <Link
                  to={user ? '/student/dashboard' : '/login'}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full text-sm font-semibold text-slate-950 bg-gradient-to-r from-sky-300 via-sky-400 to-blue-600 shadow-[0_0_20px_-4px_rgba(56,189,248,0.65)] transition-all"
                >
                  <span>{user ? 'Open Dashboard' : 'Student Login'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {!user && (
                  <Link
                    to="/register"
                    className="flex-1 inline-flex items-center justify-center py-3 px-5 rounded-full text-sm font-medium text-white bg-white/5 hover:bg-white/10 border border-white/15 hover:border-sky-400/50 transition-colors"
                  >
                    Student Sign Up
                  </Link>
                )}
              </div>
            </div>

            {/* Column 2: Warden & Staff */}
            <div className="glass-blue-card rounded-[32px] p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Warden &amp; Staff</h3>
                <p className="mt-1.5 text-sm text-slate-400">
                  Manage assigned grievances, escalations, and department reports.
                </p>
                <ul className="mt-6 pt-6 border-t border-white/10 space-y-3 text-sm text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>Review complaints routed to your department</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>Update status and post official resolution remarks</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>Monitor 3-day SLA escalations and reassign tickets</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>Inspect Recharts analytics and export PDF/Excel</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row gap-3">
                <Link
                  to={user ? '/admin/dashboard' : '/login'}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full text-sm font-semibold text-slate-950 bg-gradient-to-r from-sky-300 via-sky-400 to-blue-600 shadow-[0_0_20px_-4px_rgba(56,189,248,0.65)] transition-all"
                >
                  <span>{user ? 'Open Desk' : 'Warden Login'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {!user && (
                  <Link
                    to="/register?role=staff"
                    className="flex-1 inline-flex items-center justify-center py-3 px-5 rounded-full text-sm font-medium text-white bg-white/5 hover:bg-white/10 border border-white/15 hover:border-sky-400/50 transition-colors"
                  >
                    Warden Sign Up
                  </Link>
                )}
              </div>
            </div>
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
              <div className="divide-y divide-white/10 border-y border-white/10">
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
                          openFaq === idx ? 'rotate-180 text-sky-400' : ''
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
              <div className="glass-blue-card rounded-[28px] p-7">
                <h2 className="text-lg font-semibold text-white mb-1">
                  Campus Grievance Cell
                </h2>
                <p className="text-sm text-slate-400 mb-6">
                  Direct support for urgent safety issues or account assistance.
                </p>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-slate-200">Office</div>
                      <div className="text-slate-400">Room 108, Administrative Block, Main Campus</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-slate-200">Email</div>
                      <a href="mailto:grievance@campuscare.edu" className="text-sky-400 hover:underline">
                        grievance@campuscare.edu
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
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
    </div>
  );
}
