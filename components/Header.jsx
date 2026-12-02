'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Menu, X, Film, Calendar, Ticket, Image as ImageIcon, LayoutDashboard, LogOut } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  const isAdminRoute = pathname.startsWith('/admin') && pathname !== '/admin';

  const userLinks = [
    { name: 'Bosh sahifa', href: '/' },
    { name: 'Filmlar', href: '/movies' },
    { name: 'Treylerlar', href: '/trailers' },
    { name: 'Aloqa', href: '/contact' },
    { name: 'Admin', href: '/admin' }
  ];

  const adminLinks = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Filmlar', href: '/admin/movies', icon: Film },
    { name: 'Seanslar', href: '/admin/showtimes', icon: Calendar },
    { name: 'Bronlar', href: '/admin/bookings', icon: Ticket },
    { name: 'Bannerlar', href: '/admin/banners', icon: ImageIcon }
  ];

  const links = isAdminRoute ? adminLinks : userLinks;

  const isActive = (href) => pathname === href;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 glassmorphism border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href={isAdminRoute ? '/admin/dashboard' : '/'} className="flex items-center gap-2">
              <span className="marvel-logo text-2xl font-black px-3 py-0.5">MARVEL</span>
              <span className="text-zinc-100 font-bold tracking-wider text-lg hidden sm:inline">CINEMA</span>
              {isAdminRoute && (
                <span className="text-xs bg-amber-500 text-black px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ml-1">
                  Admin
                </span>
              )}
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium tracking-wide transition-all duration-300 ${
                    isActive(link.href)
                      ? 'text-red-500 border-b-2 border-red-500 text-glow-red'
                      : 'text-zinc-300 hover:text-white hover:text-glow-gold'
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  {link.name}
                </Link>
              );
            })}

            {/* Authentication Buttons on Desktop */}
            {session && !isAdminRoute && (
              <Link
                href="/admin/dashboard"
                className="bg-zinc-900 border border-amber-500/50 hover:bg-amber-500 hover:text-black text-amber-500 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300"
              >
                Boshqaruv
              </Link>
            )}

            {session && isAdminRoute && (
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="flex items-center gap-1.5 bg-red-600/10 border border-red-600/30 hover:bg-red-600 text-red-500 hover:text-white px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Chiqish
              </button>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-zinc-300 hover:text-white p-2"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {isOpen && (
        <div className="md:hidden glassmorphism border-b border-zinc-800/80 animate-pulse-subtle">
          <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-2 px-3 py-3 rounded-md text-base font-medium transition-colors ${
                    isActive(link.href)
                      ? 'bg-red-600/20 text-red-500 text-glow-red'
                      : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                  }`}
                >
                  {Icon && <Icon className="w-5 h-5" />}
                  {link.name}
                </Link>
              );
            })}

            {/* Authentication Buttons on Mobile */}
            {session && !isAdminRoute && (
              <Link
                href="/admin/dashboard"
                onClick={() => setIsOpen(false)}
                className="block text-center bg-zinc-900 border border-amber-500/50 text-amber-500 py-2.5 rounded-md text-sm font-semibold uppercase tracking-wider"
              >
                Boshqaruv Paneli
              </Link>
            )}

            {session && isAdminRoute && (
              <button
                onClick={() => {
                  setIsOpen(false);
                  signOut({ callbackUrl: '/' });
                }}
                className="w-full flex items-center justify-center gap-2 bg-red-600/10 border border-red-600/30 text-red-500 py-2.5 rounded-md text-sm font-semibold uppercase tracking-wider cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Tizimdan Chiqish
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
