import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#F4F4F4] dark:bg-black text-neutral-700 dark:text-neutral-300 border-t border-neutral-300 dark:border-neutral-800 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D71921]" />
              <span className="font-dot text-xl font-bold tracking-wider text-neutral-950 dark:text-white uppercase">
                CAMPUSCARE
              </span>
            </div>
            <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              Institutional portal for logging, routing, and resolving student grievances across campus departments.
            </p>
            <div className="font-mono text-[11px] text-neutral-500 dark:text-neutral-500 uppercase tracking-wider">
              SYS // CAMPUSCARE.EDU
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-widest text-neutral-950 dark:text-white mb-4">
              NAVIGATION
            </h4>
            <ul className="space-y-2.5 text-xs font-mono">
              <li>
                <Link to="/" className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition-colors">
                  / HOME
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition-colors">
                  / SIGN IN
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition-colors">
                  / REGISTER
                </Link>
              </li>
              <li>
                <a href="#features" className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition-colors">
                  / MODULES
                </a>
              </li>
              <li>
                <a href="#faq" className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition-colors">
                  / FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Campus Departments */}
          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-widest text-neutral-950 dark:text-white mb-4">
              DIVISIONS
            </h4>
            <ul className="space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
              <li>Hostel &amp; Residential Affairs</li>
              <li>Laboratory &amp; Equipment</li>
              <li>Academic &amp; Examination Cell</li>
              <li>IT &amp; Campus Network</li>
              <li>General Administration</li>
            </ul>
          </div>

          {/* Grievance Desk Contacts */}
          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-widest text-neutral-950 dark:text-white mb-4">
              GRIEVANCE CELL
            </h4>
            <ul className="space-y-3 text-xs text-neutral-600 dark:text-neutral-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-[#D71921] shrink-0 mt-0.5" />
                <span>Administrative Block, Room 108</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 text-[#D71921] shrink-0" />
                <a href="mailto:grievance@campuscare.edu" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  grievance@campuscare.edu
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-[#D71921] shrink-0" />
                <span className="font-mono">+91 (080) 2845-6789</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-neutral-300 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-neutral-500">
          <p>
            &copy; 2026 CAMPUSCARE // INSTITUTIONAL GRIEVANCE SYSTEM
          </p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
              PRIVACY
            </Link>
            <Link to="/terms" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
              TERMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
