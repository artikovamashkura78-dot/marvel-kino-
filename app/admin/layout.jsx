'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { 
  Menu, X, Film, Ticket, LayoutDashboard, LogOut, Users, Tag, Settings, ShieldAlert, ChevronRight 
} from 'lucide-react';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // If it's the login screen, do not show the sidebar/layout wrapper
  if (pathname === '/admin') {
    return <>{children}</>;
  }

  const sidebarLinks = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Filmlar', href: '/admin/movies', icon: Film },
    { name: 'Qahramonlar', href: '/admin/characters', icon: ShieldAlert },
    { name: 'Foydalanuvchilar', href: '/admin/users', icon: Users },
    { name: 'Kategoriyalar', href: '/admin/categories', icon: Tag },
    { name: 'Sozlamalar', href: '/admin/settings', icon: Settings }
  ];

  const isActive = (href) => pathname === href;

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <div className="md:hidden glassmorphism border-b border-zinc-800/80 px-4 py-3 flex items-center justify-between z-30 sticky top-0">
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <span className="marvel-logo text-xl font-black px-2.5 py-0.5">MARVEL</span>
          <span className="text-zinc-100 font-extrabold tracking-wider text-sm uppercase">Admin</span>
        </Link>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-zinc-300 hover:text-white p-2 border border-zinc-800 rounded bg-zinc-950/60"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Overlay (Mobile) */}
      {sidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/80 backdrop-blur-sm z-30" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar (Responsive) */}
      <aside className={`
        fixed md:sticky top-0 bottom-0 left-0 z-40 w-64 glassmorphism border-r border-zinc-800/60 flex flex-col justify-between p-5 transition-transform duration-300 ease-in-out md:translate-x-0 h-screen
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:block'}
      `}>
        <div className="space-y-6">
          {/* Logo */}
          <div className="border-b border-zinc-900 pb-5 hidden md:block">
            <Link href="/admin/dashboard" className="flex items-center gap-2">
              <span className="marvel-logo text-2xl font-black px-3.5 py-0.5">MARVEL</span>
              <span className="text-zinc-300 font-black tracking-wider text-xs uppercase block mt-1">
                Admin Panel
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {sidebarLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 group ${
                    active
                      ? 'bg-red-600/10 border border-red-600/20 text-red-500 text-glow-red'
                      : 'text-zinc-400 hover:bg-zinc-950 hover:text-zinc-100 hover:border-zinc-800 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 transition-colors ${active ? 'text-red-500' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                    {link.name}
                  </div>
                  {active && <ChevronRight className="w-3.5 h-3.5 text-red-500" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Area with User Profile and Sign Out */}
        <div className="border-t border-zinc-900 pt-5 space-y-4">
          {session && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-red-600/10 border border-red-600/35 flex items-center justify-center font-bold text-red-500 text-sm">
                {session.user.name ? session.user.name.charAt(0) : 'A'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-zinc-200 truncate">{session.user.name || 'Admin User'}</p>
                <p className="text-[10px] text-zinc-500 truncate">{session.user.email || 'admin@marvel.com'}</p>
              </div>
            </div>
          )}

          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="w-full flex items-center justify-center gap-2 bg-red-600/10 border border-red-600/30 hover:bg-red-600 text-red-500 hover:text-white py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Tizimdan Chiqish
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 md:pt-8 pt-6">
        {children}
      </main>
    </div>
  );
}
