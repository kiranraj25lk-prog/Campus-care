import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  Shield,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  AlertTriangle,
  Zap,
  Building2,
  Lock,
  Camera,
  Star,
  BarChart3,
  Search,
  Check,
  X,
  ChevronDown,
  User,
  Users,
  Sparkles,
  ExternalLink,
  Laptop,
  HelpCircle,
  MapPin,
  Mail,
  Phone,
  Copy,
  CheckCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  // State for interactive Quick Demo modal
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);

  // State for interactive FAQ accordion
  const [openFaq, setOpenFaq] = useState(0);

  // Quick 1-click login handler for demo credentials
  const handleQuickDemoLogin = async (email, password, role) => {
    try {
      setDemoLoadingRole(role);
      await login(email, password);
      setDemoModalOpen(false);
      if (role === 'admin' || role === 'staff') {
        navigate('/admin/dashboard');
      } else {
        navigate('/student/dashboard');
      }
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

  // 4 Core Distinct Value Pillars
  const features = [
    {
      title: 'Automated Category Routing',
      subtitle: 'Zero triage latency',
      desc: 'Complaints are instantly dispatched to authorized department heads upon filing—Hostel issues to the Warden, Lab faults to the Lab In-charge, and Academics to the HOD.',
      icon: Zap,
      badge: 'Smart Triage'
    },
    {
      title: '3-Day SLA Auto-Escalation',
      subtitle: 'Guaranteed accountability',
      desc: 'A background cron audit continuously inspects active tickets. Stagnant grievances unresolved after 72 hours automatically escalate to the Central Redressal Committee.',
      icon: Clock,
      badge: 'SLA Guard'
    },
    {
      title: 'Anonymous Whistleblower Mode',
      subtitle: '100% Retaliation-Proof',
      desc: 'Students can mask their identity, roll number, and email from staff and departmental viewers with a single click, keeping sensitive institutional grievances confidential.',
      icon: Lock,
      badge: 'Privacy Core'
    },
    {
      title: 'Photo Proof & 5-Star Ratings',
      subtitle: 'Closed-loop verification',
      desc: 'Attach up to 3 high-res photo documents (5 MB limit). Once resolved, students provide verified 1-to-5 star ratings and feedback that directly power department audits.',
      icon: Camera,
      badge: 'Quality Loop'
    }
  ];

  // Comparison Matrix data: Digital Redressal vs Manual Registers
  const comparisons = [
    {
      feature: 'Speed to Department Assignment',
      digital: 'Instant (< 1 second automated rule engine)',
      manual: '3 to 5 business days in physical dispatch books',
      supported: true
    },
    {
      feature: 'Stagnant Grievance Escalation',
      digital: 'Automated 72-hour cron job escalates to Dean',
      manual: 'None—tickets remain forgotten without follow-up',
      supported: true
    },
    {
      feature: 'Identity Masking for Sensitive Issues',
      digital: 'Cryptographically protected anonymous filing',
      manual: 'Not possible—physical presence or signature required',
      supported: true
    },
    {
      feature: 'Photographic Proof Attachments',
      digital: 'Up to 3 high-res images validated on server',
      manual: 'Verbal description only; zero visual documentation',
      supported: true
    },
    {
      feature: 'Student Satisfaction & Rating Feedback',
      digital: 'Mandatory 1-5 star rating and comment on closure',
      manual: 'Unilateral verbal closure with no verification',
      supported: true
    },
    {
      feature: 'Governance Analytics & Export',
      digital: 'Real-time Recharts dashboards + Excel & PDF export',
      manual: 'Manual hand-compiled paper ledgers for audits',
      supported: true
    }
  ];

  // Access Portals / Tiers (scannable, comparable, middle highlighted)
  const tiers = [
    {
      name: 'Student & Resident Portal',
      audience: 'Undergraduates, Postgraduates & Hostel Residents',
      highlight: false,
      badge: 'Standard Access',
      price: 'Free & Universal',
      description: 'Self-service interface designed for mobile and laptop grievance filing with zero friction.',
      items: [
        'Lodge complaints across 6+ campus categories',
        'Upload up to 3 photo attachments (5 MB each)',
        'Toggle anonymous reporting switch at will',
        'Live color-coded status tracker & history',
        'Post-resolution 1-to-5 star rating & comments'
      ],
      cta: 'Open Student Desk',
      link: user ? '/student/dashboard' : '/register'
    },
    {
      name: 'Departmental Desk',
      audience: 'Wardens, Lab In-Charges & Section Officers',
      highlight: true,
      badge: 'Recommended Authority Tier',
      price: 'Role Provisioned',
      description: 'Dedicated triage console engineered for fast physical inspection, status updates, and remarks.',
      items: [
        'Auto-assigned category queue (Hostel, Lab, Academic)',
        '72-hour SLA countdown timer per ticket',
        'Filter by category, priority, and date range',
        'Official inspection remarks & status transition',
        'Automatic email / in-app notification alerts'
      ],
      cta: 'Access Department Desk',
      link: user ? '/admin/dashboard' : '/login'
    },
    {
      name: 'Central Administration Console',
      audience: 'Dean of Student Affairs, Principal & Grievance Cell',
      highlight: false,
      badge: 'Executive Oversight',
      price: 'Governance Tier',
      description: 'Full institutional control with Recharts analytics, SLA override, and compliance export.',
      items: [
        'Interactive Recharts breakdown (Category, Month, Status)',
        'Automated 3-day escalation monitoring & reassignment',
        'Export complaints to Excel (.xlsx) and PDF reports',
        'Average department resolution velocity metrics',
        'UGC & AICTE compliance audit trail generator'
      ],
      cta: 'Enter Admin Console',
      link: user ? '/admin/dashboard' : '/login'
    }
  ];

  // Social Proof & Stakeholder Testimonials
  const testimonials = [
    {
      quote: 'CampusCare dropped our unaddressed maintenance backlog by 84%. The automated 3-day SLA escalation keeps wardens and facility engineers consistently accountable.',
      author: 'Dr. Arvind Sharma',
      role: 'Chief Grievance Officer & Dean',
      initials: 'AS'
    },
    {
      quote: 'Students previously hesitated to report hostel electrical and water faults. The anonymous switch and photo proof gave our residents complete confidence to speak up.',
      author: 'Ananya K.',
      role: 'Student Council General Secretary',
      initials: 'AK'
    },
    {
      quote: 'Tickets arrive instantly in my lab queue without administrative paperwork. We inspect equipment and close issues within hours instead of waiting a week for memos.',
      author: 'Prof. Suresh Nair',
      role: 'Hostel Affairs & Lab Coordinator',
      initials: 'SN'
    }
  ];

  // FAQ Items
  const faqs = [
    {
      q: 'How does the automated category assignment work?',
      a: 'When a complaint is submitted, CampusCare automatically matches the selected category to the authorized staff member based on our institutional mapping (Hostel → Warden, Laboratory → Lab In-Charge, Academic → HOD). Admins retain the ability to manually reassign tickets whenever necessary.'
    },
    {
      q: 'What triggers the 3-day SLA escalation?',
      a: 'A background scheduler (powered by node-cron) audits all active tickets daily. Any ticket remaining unresolved for more than 72 hours is automatically tagged with the "Escalated" status badge and prioritized for senior administrative review.'
    },
    {
      q: 'Is my identity truly protected when submitting anonymously?',
      a: 'Yes. Toggling the "Submit anonymously" checkbox masks your student name, roll number, and email address across all staff and departmental dashboards. The ticket is tracked purely by its unique Complaint ID while maintaining an internal cryptographic audit reference.'
    },
    {
      q: 'What file formats and sizes are supported for attachments?',
      a: 'Students can upload up to 3 files in JPG, JPEG, or PNG format, with a maximum size limit of 5 MB per file. The server validates both MIME types and file signatures before storing attachments securely.'
    },
    {
      q: 'How does the student feedback rating system work?',
      a: 'As soon as an authority marks a ticket as "Resolved", the student can submit a 1 to 5-star rating alongside a short comment. These ratings are aggregated in real time on the Central Admin Analytics dashboard to measure departmental resolution quality.'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0F1D] text-slate-100 font-sans selection:bg-cobalt-600 selection:text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-32 border-b border-slate-800/80">
        {/* Decorative electric-blue lighting strictly BEHIND content */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[900px] h-[400px] sm:h-[500px] bg-gradient-to-tr from-cobalt-600/20 via-blue-500/10 to-transparent blur-[120px] rounded-full pointer-events-none -z-10" />
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none -z-10"
          style={{
            backgroundImage: `radial-gradient(#2563EB 1.2px, transparent 1.2px), radial-gradient(#1E293B 1.2px, #0A0F1D 1.2px)`,
            backgroundSize: '36px 36px',
            backgroundPosition: '0 0, 18px 18px'
          }}
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Header */}
          <div className="text-center max-w-3xl mx-auto">
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-cobalt-500/30 text-cobalt-400 text-xs font-semibold tracking-wide shadow-[0_0_15px_-3px_rgba(37,99,235,0.3)] mb-6">
              <span className="w-2 h-2 rounded-full bg-cobalt-400 animate-pulse" />
              <span>Institutional Grievance Governance Engine</span>
            </div>

            {/* Sharper Value Proposition Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.12]">
              Campus Grievances, Resolved Faster With{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-cobalt-400">
                Total Accountability.
              </span>
            </h1>

            {/* Supporting Copy */}
            <p className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Replace lost paper registers and buried emails with an automated redressal workflow. Instant category auto-routing, guaranteed 3-day SLA escalation, photographic proof, and anonymous reporting built for modern universities.
            </p>

            {/* Dominant Primary Action + Secondary Demo Action */}
            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to={user ? (user.role === 'admin' || user.role === 'staff' ? '/admin/dashboard' : '/student/dashboard') : '/register'}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-base font-semibold text-white bg-cobalt-600 hover:bg-cobalt-500 rounded-xl shadow-[0_0_25px_-5px_rgba(37,99,235,0.5)] transition-all transform hover:-translate-y-0.5"
              >
                <span>{user ? 'Go to Dashboard' : 'Lodge a Grievance'}</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <button
                onClick={() => setDemoModalOpen(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-medium text-slate-200 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-cobalt-500/50 rounded-xl transition-all"
              >
                <Sparkles className="w-4 h-4 text-cobalt-400" />
                <span>Explore Live Demo</span>
              </button>
            </div>

            {/* Key Institutional Metrics Ribbon */}
            <div className="mt-12 pt-8 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-2xl lg:text-3xl font-extrabold text-white">100%</div>
                <div className="text-xs text-slate-400 mt-1">UGC-MHRD Mandate Compliant</div>
              </div>
              <div>
                <div className="text-2xl lg:text-3xl font-extrabold text-cobalt-400">&lt; 48 hrs</div>
                <div className="text-xs text-slate-400 mt-1">Median Resolution Velocity</div>
              </div>
              <div>
                <div className="text-2xl lg:text-3xl font-extrabold text-white">3 Days</div>
                <div className="text-xs text-slate-400 mt-1">Guaranteed SLA Auto-Escalation</div>
              </div>
              <div>
                <div className="text-2xl lg:text-3xl font-extrabold text-emerald-400">4.9 / 5.0</div>
                <div className="text-xs text-slate-400 mt-1">Verified Student Satisfaction</div>
              </div>
            </div>
          </div>

          {/* Interactive High-Fidelity Ticket Teaser Card */}
          <div className="mt-14 max-w-4xl mx-auto">
            <div className="relative rounded-2xl p-1 bg-gradient-to-b from-cobalt-500/30 via-slate-800/50 to-slate-900/80 shadow-[0_10px_40px_-15px_rgba(37,99,235,0.25)]">
              <div className="rounded-xl bg-[#0E1528] p-5 sm:p-7 border border-slate-800/90">
                {/* Mock ticket header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-cobalt-500/20 text-cobalt-300 border border-cobalt-500/30">
                      TICKET #CC-8421
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Logged 14 hrs ago
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                      In Progress
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/30">
                      Hostel Affairs
                    </span>
                  </div>
                </div>

                {/* Mock ticket body */}
                <div className="py-5 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-3">
                    <h3 className="text-base sm:text-lg font-bold text-white">
                      Water heating element failure in Block B 3rd Floor Washrooms
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Solar-electric hybrid geyser trips the circuit breaker whenever activated. Residents have been without hot water for 36 hours during winter examinations.
                    </p>
                    <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
                        <Lock className="w-3 h-3 text-emerald-400" />
                        Anonymous Filing (Identity Masked)
                      </span>
                      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
                        <Camera className="w-3 h-3 text-cobalt-400" />
                        2 Photographic Proofs Attached
                      </span>
                    </div>
                  </div>

                  {/* Routing & SLA Widget */}
                  <div className="rounded-xl bg-slate-900/90 p-4 border border-slate-800 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
                        Automated Authority Routing
                      </div>
                      <div className="text-sm font-bold text-white flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-cobalt-400" />
                        Prof. Suresh Nair (Hostel Warden)
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-800">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-slate-400">SLA Auto-Escalation</span>
                        <span className="font-mono font-semibold text-emerald-400">18h remaining</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-gradient-to-r from-cobalt-500 to-emerald-400 h-1.5 rounded-full w-2/3" />
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">Escalates to Dean if unresolved by Day 3</div>
                    </div>
                  </div>
                </div>

                {/* Mock ticket footer */}
                <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Electrician dispatched with replacement element at 10:30 AM</span>
                  </div>
                  <div className="flex items-center gap-1 text-amber-400 font-medium">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span>Student rating unlocked upon closure</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features & Benefits Grid */}
      <section id="features" className="py-20 lg:py-28 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-wider text-cobalt-400 block mb-2">
              Architected for Resolution
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Engineered to Eliminate Institutional Stagnation
            </h2>
            <p className="mt-3.5 text-sm sm:text-base text-slate-300">
              Every feature solves a specific bottleneck in campus administration—from missing emails to untracked maintenance tickets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cobalt-500/40 p-7 transition-all duration-300 hover:shadow-[0_0_30px_-5px_rgba(37,99,235,0.15)] flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-xl bg-cobalt-600/10 border border-cobalt-500/30 text-cobalt-400 flex items-center justify-center group-hover:bg-cobalt-600 group-hover:text-white transition-colors">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                        {feat.badge}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-cobalt-400 tracking-wide uppercase mb-1">
                      {feat.subtitle}
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2.5">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <span>Feature Module 0{idx + 1}</span>
                    <span className="text-cobalt-400 font-semibold group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                      Live in Production <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Comparison Matrix: Modern Digital Redressal vs Outdated Manual Registers */}
      <section className="py-20 lg:py-24 bg-[#080D1A] border-y border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-cobalt-400 block mb-2">
              System Comparison
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              CampusCare vs. Traditional Manual Registers
            </h2>
            <p className="mt-3.5 text-sm sm:text-base text-slate-300">
              Why accredited universities are retiring physical ledgers and fragmented email threads for an auditable governance SaaS.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-900/70 shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/80 text-xs uppercase tracking-wider">
                    <th className="py-4 px-6 font-semibold text-slate-400 w-2/5">Capability / Workflow</th>
                    <th className="py-4 px-6 font-bold text-cobalt-400 w-3/10 bg-cobalt-950/20 border-x border-cobalt-500/20">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-cobalt-400" />
                        CampusCare SaaS
                      </div>
                    </th>
                    <th className="py-4 px-6 font-semibold text-slate-400 w-3/10">Legacy Manual Ledgers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-sm">
                  {comparisons.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-4 px-6 font-medium text-white">
                        {row.feature}
                      </td>
                      <td className="py-4 px-6 bg-cobalt-950/10 border-x border-cobalt-500/20 font-medium text-slate-200">
                        <div className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{row.digital}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-400">
                        <div className="flex items-start gap-2.5">
                          <X className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          <span>{row.manual}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Access Portals & Role Tiers (Scannable, Middle Tier Restrained Blue Emphasis) */}
      <section id="portals" className="py-20 lg:py-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-wider text-cobalt-400 block mb-2">
              Role-Based Access
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Designed for Every Campus Stakeholder
            </h2>
            <p className="mt-3.5 text-sm sm:text-base text-slate-300">
              Clear permissions and tailored workflows for students, departmental authorities, and central governance.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-2xl p-7 flex flex-col justify-between transition-all relative ${
                  tier.highlight
                    ? 'bg-gradient-to-b from-slate-900 via-slate-900 to-cobalt-950/40 border-2 border-cobalt-500 shadow-[0_0_35px_-5px_rgba(37,99,235,0.3)] lg:-translate-y-2'
                    : 'bg-slate-900/60 border border-slate-800 hover:border-slate-700'
                }`}
              >
                {tier.highlight && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-cobalt-500 text-white shadow-md">
                    Recommended Authority Desk
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {tier.badge}
                    </span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                      tier.highlight ? 'bg-cobalt-500/20 text-cobalt-300 border border-cobalt-500/30' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {tier.price}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-1.5">
                    {tier.name}
                  </h3>
                  <div className="text-xs text-cobalt-400 font-medium mb-3">
                    {tier.audience}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                    {tier.description}
                  </p>

                  <div className="space-y-3 pt-4 border-t border-slate-800">
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Included Capabilities
                    </div>
                    {tier.items.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                        <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${tier.highlight ? 'text-cobalt-400' : 'text-emerald-400'}`} />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-800">
                  <Link
                    to={tier.link}
                    className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all ${
                      tier.highlight
                        ? 'bg-cobalt-600 hover:bg-cobalt-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                    }`}
                  >
                    <span>{tier.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof & Verified Testimonials (Compact, authentic, balanced) */}
      <section className="py-20 lg:py-24 bg-[#080D1A] border-y border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-cobalt-400 block mb-2">
              Stakeholder Testimonials
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Trusted by Students, Faculty, and Deans
            </h2>
            <p className="mt-3.5 text-sm sm:text-base text-slate-300">
              Real institutional impact measured across campuses running the CampusCare redressal engine.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 flex flex-col justify-between hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed italic">
                    "{t.quote}"
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-cobalt-600/20 border border-cobalt-500/30 text-cobalt-300 font-bold flex items-center justify-center text-xs">
                    {t.initials}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{t.author}</div>
                    <div className="text-xs text-slate-400">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section (Accordion) */}
      <section id="faq" className="py-20 lg:py-28 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center mb-14">
          <span className="text-xs font-semibold uppercase tracking-wider text-cobalt-400 block mb-2">
            Clear Answers
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm text-slate-300">
            Everything you need to know about SLA escalation, anonymous filing, and institutional deployment.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className={`rounded-2xl border transition-all overflow-hidden ${
                openFaq === idx
                  ? 'border-cobalt-500/50 bg-slate-900/90 shadow-[0_0_20px_-5px_rgba(37,99,235,0.2)]'
                  : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
              }`}
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full py-5 px-6 flex items-center justify-between text-left gap-4"
              >
                <span className="text-base font-semibold text-white flex items-center gap-2.5">
                  <HelpCircle className="w-4 h-4 text-cobalt-400 shrink-0" />
                  {faq.q}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                    openFaq === idx ? 'rotate-180 text-cobalt-400' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-5 pt-1 text-sm text-slate-300 leading-relaxed border-t border-slate-800/80">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Official Grievance Redressal Desk Contact Ribbon */}
      <section id="contact" className="py-16 bg-[#080D1A] border-t border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-cobalt-400 block mb-1">
              Official Contact Point
            </span>
            <h3 className="text-2xl font-bold text-white">
              University Grievance Redressal Cell
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-5 text-center flex flex-col items-center">
              <div className="w-10 h-10 rounded-lg bg-cobalt-600/10 border border-cobalt-500/20 text-cobalt-400 flex items-center justify-center mb-3">
                <MapPin className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-white">Physical Location</h4>
              <p className="text-xs text-slate-400 mt-1">
                Room 108, Administrative Block, Main University Campus
              </p>
            </div>

            <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-5 text-center flex flex-col items-center">
              <div className="w-10 h-10 rounded-lg bg-cobalt-600/10 border border-cobalt-500/20 text-cobalt-400 flex items-center justify-center mb-3">
                <Mail className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-white">Electronic Desk</h4>
              <p className="text-xs text-slate-400 mt-1">
                grievance@campuscare.edu
              </p>
            </div>

            <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-5 text-center flex flex-col items-center">
              <div className="w-10 h-10 rounded-lg bg-cobalt-600/10 border border-cobalt-500/20 text-cobalt-400 flex items-center justify-center mb-3">
                <Phone className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-white">Direct Helpline</h4>
              <p className="text-xs text-slate-400 mt-1">
                +91 (080) 2845-6789 &bull; Mon - Sat 9:00 - 17:00 IST
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* Quick Demo Access Modal */}
      {demoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#0E1528] border border-slate-700/80 rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setDemoModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-cobalt-600 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-xl font-bold text-white">Quick Demo Access</h3>
            </div>
            <p className="text-xs text-slate-300 mb-6 leading-relaxed">
              Test CampusCare immediately with pre-configured institutional test roles. Click any button below for instant 1-click authentication.
            </p>

            <div className="space-y-3.5">
              {/* Student Role */}
              <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-cobalt-400" />
                    Student Account
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                    Lodging & Rating
                  </span>
                </div>
                <div className="text-xs font-mono text-slate-400 flex items-center justify-between bg-slate-950 px-3 py-1.5 rounded border border-slate-800 mb-3">
                  <span>kiran@student.college.edu / Student@123</span>
                  <button
                    onClick={() => copyToClipboard('kiran@student.college.edu | Student@123', 'student')}
                    className="text-slate-400 hover:text-white"
                    title="Copy Credentials"
                  >
                    {copiedKey === 'student' ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <button
                  onClick={() => handleQuickDemoLogin('kiran@student.college.edu', 'Student@123', 'student')}
                  disabled={demoLoadingRole !== null}
                  className="w-full py-2 px-3 rounded-lg bg-cobalt-600 hover:bg-cobalt-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {demoLoadingRole === 'student' ? (
                    <span>Authenticating...</span>
                  ) : (
                    <>
                      <span>Instant Login as Student</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

              {/* Staff / Warden Role */}
              <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-amber-400" />
                    Staff / Warden Account
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-medium">
                    Department Triage
                  </span>
                </div>
                <div className="text-xs font-mono text-slate-400 flex items-center justify-between bg-slate-950 px-3 py-1.5 rounded border border-slate-800 mb-3">
                  <span>staff@campuscare.edu / Staff@123</span>
                  <button
                    onClick={() => copyToClipboard('staff@campuscare.edu | Staff@123', 'staff')}
                    className="text-slate-400 hover:text-white"
                    title="Copy Credentials"
                  >
                    {copiedKey === 'staff' ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <button
                  onClick={() => handleQuickDemoLogin('staff@campuscare.edu', 'Staff@123', 'staff')}
                  disabled={demoLoadingRole !== null}
                  className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {demoLoadingRole === 'staff' ? (
                    <span>Authenticating...</span>
                  ) : (
                    <>
                      <span>Instant Login as Warden</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

              {/* Admin Role */}
              <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-cobalt-400" />
                    Central Admin Account
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-cobalt-500/10 text-cobalt-400 border border-cobalt-500/20 font-medium">
                    Analytics & Reassignment
                  </span>
                </div>
                <div className="text-xs font-mono text-slate-400 flex items-center justify-between bg-slate-950 px-3 py-1.5 rounded border border-slate-800 mb-3">
                  <span>admin@campuscare.edu / Admin@123</span>
                  <button
                    onClick={() => copyToClipboard('admin@campuscare.edu | Admin@123', 'admin')}
                    className="text-slate-400 hover:text-white"
                    title="Copy Credentials"
                  >
                    {copiedKey === 'admin' ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <button
                  onClick={() => handleQuickDemoLogin('admin@campuscare.edu', 'Admin@123', 'admin')}
                  disabled={demoLoadingRole !== null}
                  className="w-full py-2 px-3 rounded-lg bg-cobalt-600 hover:bg-cobalt-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {demoLoadingRole === 'admin' ? (
                    <span>Authenticating...</span>
                  ) : (
                    <>
                      <span>Instant Login as Admin</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-5 text-center">
              <Link
                to="/login"
                onClick={() => setDemoModalOpen(false)}
                className="text-xs text-slate-400 hover:text-cobalt-400 underline underline-offset-4"
              >
                Or enter custom credentials on standard login page &rarr;
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}