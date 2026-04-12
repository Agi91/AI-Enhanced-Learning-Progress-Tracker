import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Upload, Bell, Settings as SettingsIcon, LogOut, FileBarChart, Layers } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = () => {
  const { logout, user } = useAuth();
  const location = useLocation();

  const navItems = [
    { name: 'Overview', path: '/admin/overview', icon: <LayoutDashboard size={20} /> },
    { name: 'Manage Users', path: '/admin/users', icon: <Users size={20} /> },
    { name: 'Manage Content', path: '/admin/content', icon: <Layers size={20} /> },
    { name: 'Upload Material', path: '/admin/upload', icon: <Upload size={20} /> },
    { name: 'Announcements', path: '/admin/announcements', icon: <Bell size={20} /> },
    { name: 'Quiz Analytics', path: '/admin/analytics', icon: <FileBarChart size={20} /> },
    { name: 'Settings', path: '/admin/settings', icon: <SettingsIcon size={20} /> },
  ];

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 overflow-hidden font-sans">
      {/* Sidebar */}
      <div className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col z-10 shadow-xl">
        <div className="p-6">
          <div className="flex items-center gap-3 text-indigo-400 font-bold text-xl tracking-tight mb-2">
            <SettingsIcon className="text-indigo-500" strokeWidth={2.5} />
            <span>Admin Center</span>
          </div>
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-9">Learning Platform</div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto mt-4">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                  isActive 
                    ? 'bg-indigo-500/10 text-indigo-400 shadow-sm border border-indigo-500/20' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <div className={`${isActive ? 'text-indigo-400' : 'text-slate-500'}`}>
                  {item.icon}
                </div>
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-auto border-t border-slate-800">
          <div className="flex items-center gap-3 px-4 py-3 mb-2 rounded-xl border border-slate-800 bg-slate-900/50">
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm">
              A
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-slate-200 truncate">{user?.name}</div>
              <div className="text-xs text-slate-500 truncate">{user?.email}</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-2.5 w-full text-left rounded-xl font-semibold text-rose-400 hover:bg-rose-500/10 transition"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-slate-950">
        <header className="h-16 border-b border-slate-800/60 bg-slate-900/40 backdrop-blur-md flex items-center px-8 z-10">
          <h2 className="text-lg font-semibold text-slate-300">Administrator Console</h2>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
