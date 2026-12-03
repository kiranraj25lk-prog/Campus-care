import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  User,
  LogOut,
  ShieldCheck,
  Building2,
  Users,
  BarChart3,
  TrendingUp,
  UserCheck,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import CampusCareLogo from './CampusCareLogo';

export default function Sidebar({ mobileOpen, setMobileOpen, onOpenAssignModal }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isStudent = user?.role === 'student';

  const studentLinks = [
    { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { name: 'New Complaint', path: '/student/new-complaint', icon: PlusCircle },
    { name: 'My Complaints', path: '/student/complaints', icon: FileText },
    { name: 'Profile', path: '/student/profile', icon: User }
  ];

  const adminLinks = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'All Complaints', path: '/admin/complaints', icon: FileText },
    {
      name: 'Assign Complaint',
      path: '/admin/complaints?action=assign',
      icon: UserCheck,
      onClick: () => {
        if (onOpenAssignModal) onOpenAssignModal();
      }
    },
    { name: 'Analytics', path: '/admin/analytics', icon: TrendingUp },
    { name: 'Departments', path: '/admin/departments', icon: Building2 },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Reports', path: '/admin/reports', icon: BarChart3 }
  ];

  const links = isStudent ? studentLinks : adminLinks;

  const NavContent = () => (
    <div className="flex flex-col h-full bg-white/[0.06] backdrop-blur-2xl text-white select-none border-r border-violet-300/25 shadow-[inset_-1px_0_0_rgba(255,255,255,0.12)]">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/15">
        <div>
          <CampusCareLogo size="md" />
          <span className="text-[11px] font-medium tracking-wide uppercase text-violet-300/85 block mt-1.5 pl-12">
            {isStudent ? 'Student Portal' : user?.role === 'staff' ? 'Warden Portal' : 'Admin Console'}
          </span>
        </div>
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden text-slate-300 hover:text-white p-1.5 rounded-full liquid-glass-btn"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Role Pill */}
      <div className="px-5 py-4">
        <div className="px-3.5 py-2.5 rounded-2xl liquid-glass-input flex items-center justify-between">
          <div className="truncate">
            <p className="text-xs font-semibold text-white truncate">
              {user?.name || 'Authorized User'}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {isStudent ? (user?.branch || 'Student') : (user?.semester || 'Warden / Admin')}
            </p>
          </div>
          <span className="px-2.5 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded-full bg-violet-500/25 text-violet-200 border border-violet-300/35">
            {user?.role === 'staff' ? 'Warden' : (user?.role || 'User')}
          </span>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-4 py-2 space-y-1.5 overflow-y-auto">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={(e) => {
                if (item.onClick) {
                  item.onClick();
                }
                if (setMobileOpen) setMobileOpen(false);
              }}
              className={({ isActive }) => {
                const matches = isActive && (!item.path.includes('?') || window.location.search.includes('action=assign'));
                return `flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-medium transition-all ${
                  matches
                    ? 'bg-gradient-to-r from-violet-400/35 via-purple-500/25 to-indigo-500/20 text-white border border-violet-300/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_0_24px_-4px_rgba(167,139,250,0.65)] font-semibold'
                    : 'text-slate-300 hover:bg-white/[0.08] hover:text-white border border-transparent'
                }`;
              }}
            >
              <Icon className="w-4 h-4 shrink-0 text-violet-300" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Logout */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-medium text-slate-300 hover:bg-rose-500/15 hover:text-rose-200 border border-transparent hover:border-rose-400/30 transition-all"
        >
          <LogOut className="w-4 h-4 text-rose-400" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 h-screen sticky top-0 z-30">
        <NavContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-md transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex flex-col w-72 max-w-full h-full z-10">
            <NavContent />
          </div>
        </div>
      )}
    </>
  );
}
