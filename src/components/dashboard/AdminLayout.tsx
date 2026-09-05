import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldCheck,
  Users,
  BarChart3,
  GitBranch,
  FolderOpen,
  HelpCircle,
  GraduationCap,
  Network,
  FileSpreadsheet,
  Settings,
  LogOut,
  Sparkles,
  Menu,
  X,
  ChevronRight,
  Database,
} from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const adminNavItems = [
    { label: 'Overview', path: '/admin', icon: ShieldCheck, end: true },
    { label: 'Users & Officers', path: '/admin/users', icon: Users },
    { label: 'Competency Analytics', path: '/admin/competencies', icon: BarChart3 },
    { label: 'Skill Gap Analytics', path: '/admin/skill-gap', icon: GitBranch },
    { label: 'Learning Materials', path: '/admin/materials', icon: FolderOpen },
    { label: 'Quiz Management', path: '/admin/quizzes', icon: HelpCircle },
    { label: 'Course Management', path: '/admin/courses', icon: GraduationCap },
    { label: 'iGOT Integration', path: '/admin/igot', icon: Network },
    { label: 'Reports & Export', path: '/admin/reports', icon: FileSpreadsheet },
    { label: 'System Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-slate-900 text-white border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm">SkillSphere Admin</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-slate-300 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Admin Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? 'block' : 'hidden'
        } md:flex flex-col w-full md:w-64 bg-slate-900 text-slate-300 border-r border-slate-800 shrink-0 md:min-h-screen z-40`}
      >
        <div className="p-5 border-b border-slate-800 hidden md:block">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-white leading-tight">SkillSphere AI</h1>
              <p className="text-[10px] text-blue-400 font-semibold tracking-wide uppercase">MoSPI Administration</p>
            </div>
          </div>
        </div>

        {/* Admin Officer Profile Card */}
        <div className="p-4 mx-3 my-3 bg-slate-800/80 border border-slate-700/60 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-500/20 text-blue-400 border border-blue-400/30 flex items-center justify-center font-bold text-sm">
              {user?.name ? user.name[0] : 'A'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">{user?.name || 'Director General'}</p>
              <p className="text-[11px] text-slate-400 truncate">{user?.department || 'MoSPI Capacity Division'}</p>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-700/60 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Role:</span>
            <span className="px-2 py-0.5 rounded bg-blue-900/60 text-blue-300 font-semibold text-[10px]">
              System Administrator
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {adminNavItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-slate-800">
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Admin Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden md:flex items-center justify-between h-14 px-8 bg-white border-b border-slate-200">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span>Ministry of Statistics and Programme Implementation</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-800 font-semibold">National Capacity Building Command Center</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Database className="w-3.5 h-3.5 text-blue-600" />
              <span>Vector Search: <strong>Active (MongoDB Atlas)</strong></span>
            </div>
            <button
              onClick={() => navigate('/learner')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200"
            >
              Switch to Learner View
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
