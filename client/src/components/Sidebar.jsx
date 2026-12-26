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

  const handleLogout = async () => {
    const wasAdmin = user?.role === 'admin' || user?.role === 'staff';
    await logout();
    navigate(wasAdmin ? '/admin/login' : '/student/login', { replace: true });
  };

  const isAdmin = user?.role === 'admin' || user?.role === 'staff';
  const isStudent = !isAdmin;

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
    { name: 'Manage Students', path: '/admin/students', icon: Users },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Reports', path: '/admin/reports', icon: BarChart3 }
  ];

  const links = isStudent ? studentLinks : adminLinks;

  const NavContent = () => (
    <div className="flex flex-col h-full bg-[var(--surface-shell)] backdrop-blur-2xl text-white select-none border-r border-[var(--border-subtle)]">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border-subtle)]">
        <div>
          <CampusCareLogo size="md" />
          <span className="text-[11px] font-medium tracking-wide uppercase text-[var(--text-muted)] block mt-1.5 pl-12">
            {isStudent ? 'Student Portal' : 'Admin Console'}
          </span>
        </div>
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden pf-btn-ghost p-1.5"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Role Pill */}
      <div className="px-5 py-4">
        <div className="px-3.5 py-2.5 rounded-[20px] bg-white/[0.04] border border-[var(--border-subtle)] flex items-center justify-between">
          <div className="truncate">
            <p className="text-xs font-medium text-white truncate">
              {user?.name || 'Authorized User'}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] truncate">
              {isStudent ? (user?.branch || 'Student') : (user?.semester || 'Admin')}
            </p>
          </div>
          <span className="px-2.5 py-0.5 text-[10px] uppercase font-medium tracking-wider rounded-full bg-white/[0.08] text-white border border-[var(--border-subtle)]">
            {user?.role === 'staff' ? 'Admin' : (user?.role || 'User')}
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
                return `flex items-center gap-3 px-4 py-2.5 rounded-full text-[13px] transition-all duration-200 ${
                  matches
                    ? 'pf-btn-primary font-medium'
                    : 'text-[var(--text-secondary)] hover:bg-white/[0.04] hover:text-white border border-transparent'
                }`;
              }}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Logout */}
      <div className="p-4 border-t border-[var(--border-subtle)]">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-text)] border border-transparent hover:border-[var(--status-error-border)] transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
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
