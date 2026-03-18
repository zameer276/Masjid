import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Clock, Bell, Settings, LogOut, Building2 } from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Overview', path: '/admin' },
    { icon: Clock, label: 'Prayer Times', path: '/admin/prayers' },
    { icon: Bell, label: 'Announcements', path: '/admin/announcements' },
    { icon: Settings, label: 'Masjid Config', path: '/admin/config' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 flex flex-col p-6 space-y-8">
        <div className="flex items-center gap-3 text-emerald-400 font-bold text-xl">
          <Building2 className="w-8 h-8" />
          <span>Admin Panel</span>
        </div>
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-white/70 hover:text-white"
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/10 transition-colors text-red-400 font-medium"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-auto">
        {children}
      </main>
    </div>
  );
}
