import React from 'react';
import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import { authOptions } from '../../api/auth/[...nextauth]/route';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { Film, Users, ShieldAlert, Tag, ShieldCheck, Clock, ArrowUpRight, Plus, Ticket } from 'lucide-react';

export const revalidate = 0; // Fresh stats on load

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/admin');
  }

  // 1. Database Queries
  const totalMovies = await prisma.movie.count();
  const totalCharacters = await prisma.character.count();
  const totalCategories = await prisma.category.count();
  
  // Calculate unique users: admins + unique client phone numbers from Bookings
  const adminsCount = await prisma.admin.count();
  const bookings = await prisma.booking.findMany({
    select: { phone: true, firstName: true, lastName: true, createdAt: true, bookingCode: true, status: true },
    orderBy: { createdAt: 'desc' }
  });
  const uniquePhones = new Set(bookings.map(b => b.phone));
  const totalUsers = adminsCount + uniquePhones.size;

  // Recent Bookings for activity tracking
  const recentBookings = bookings.slice(0, 5);

  // Compute a list of recent activities dynamically
  const activities = [];

  // Add bookings to activity list
  bookings.slice(0, 10).forEach(b => {
    activities.push({
      type: 'booking',
      title: `Yangi chipta bron qilindi: ${b.firstName} ${b.lastName}`,
      desc: `Bron kodi: ${b.bookingCode} | Status: ${b.status === 'CONFIRMED' ? 'Tasdiqlangan' : 'Bekor qilingan'}`,
      time: b.createdAt
    });
  });

  // Fetch recent movies for activity list
  const recentMovies = await prisma.movie.findMany({
    select: { title: true, createdAt: true },
    take: 3,
    orderBy: { createdAt: 'desc' }
  });
  recentMovies.forEach(m => {
    activities.push({
      type: 'movie',
      title: `Yangi film qo'shildi: "${m.title}"`,
      desc: `Tizimga yangi Marvel filmi yuklandi va faollashtirildi.`,
      time: m.createdAt
    });
  });

  // Fetch recent characters for activity list
  const recentChars = await prisma.character.findMany({
    select: { name: true, createdAt: true },
    take: 3,
    orderBy: { createdAt: 'desc' }
  });
  recentChars.forEach(c => {
    activities.push({
      type: 'character',
      title: `Yangi qahramon qo'shildi: "${c.name}"`,
      desc: `Marvel qahramonlari ro'yxatiga yangi personaj qo'shildi.`,
      time: c.createdAt
    });
  });

  // Sort activities by time desc
  activities.sort((a, b) => new Date(b.time) - new Date(a.time));
  const recentActivities = activities.slice(0, 5);

  const getRelativeTime = (date) => {
    const now = new Date();
    const diffMs = now - new Date(date);
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Hozirgina';
    if (diffMins < 60) return `${diffMins} daqiqa oldin`;
    if (diffHours < 24) return `${diffHours} soat oldin`;
    return `${diffDays} kun oldin`;
  };

  return (
    <div className="space-y-8">
      {/* Dashboard Welcome Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-zinc-900 pb-5 gap-4">
        <div>
          <span className="text-red-500 text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 text-glow-red">
            <ShieldCheck className="w-4 h-4 text-emerald-500" /> Tizim Monitoringi
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white uppercase mt-1">
            Boshqaruv Paneli
          </h1>
          <p className="text-zinc-500 text-xs sm:text-sm mt-1">
            Tizim holati va umumiy statistika. Tizimda jami <span className="text-zinc-300 font-bold">{totalUsers} ta</span> foydalanuvchi mavjud.
          </p>
        </div>

        {/* Quick actions */}
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/movies"
            className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 hover:border-red-600 text-zinc-300 hover:text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-all"
          >
            <Plus className="w-3.5 h-3.5" /> Film qo'shish
          </Link>
          <Link
            href="/admin/characters"
            className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 hover:border-amber-500 text-zinc-300 hover:text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-all"
          >
            <Plus className="w-3.5 h-3.5" /> Qahramon qo'shish
          </Link>
        </div>
      </div>

      {/* Grid: 4 stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Movies */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 flex items-center justify-between shadow-lg hover:border-red-600/30 transition-all duration-300">
          <div className="space-y-1">
            <span className="text-zinc-500 text-xs uppercase font-bold tracking-wider block">Jami Filmlar</span>
            <span className="text-2xl font-black text-white">{totalMovies} ta</span>
            <Link href="/admin/movies" className="text-[10px] text-zinc-600 hover:text-red-500 font-bold block pt-1 border-t border-zinc-900 mt-1 uppercase">
              Boshqarish &rarr;
            </Link>
          </div>
          <div className="p-3 bg-red-600/10 text-red-500 rounded-lg border border-red-600/20">
            <Film className="w-6 h-6" />
          </div>
        </div>

        {/* Total Characters */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 flex items-center justify-between shadow-lg hover:border-amber-500/30 transition-all duration-300">
          <div className="space-y-1">
            <span className="text-zinc-500 text-xs uppercase font-bold tracking-wider block">Qahramonlar</span>
            <span className="text-2xl font-black text-amber-500 text-glow-gold">{totalCharacters} ta</span>
            <Link href="/admin/characters" className="text-[10px] text-zinc-600 hover:text-amber-500 font-bold block pt-1 border-t border-zinc-900 mt-1 uppercase">
              Boshqarish &rarr;
            </Link>
          </div>
          <div className="p-3 bg-amber-500/10 text-amber-500 rounded-lg border border-amber-500/20">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>

        {/* Total Users */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 flex items-center justify-between shadow-lg hover:border-red-600/30 transition-all duration-300">
          <div className="space-y-1">
            <span className="text-zinc-500 text-xs uppercase font-bold tracking-wider block">Foydalanuvchilar</span>
            <span className="text-2xl font-black text-white">{totalUsers} ta</span>
            <Link href="/admin/users" className="text-[10px] text-zinc-600 hover:text-red-500 font-bold block pt-1 border-t border-zinc-900 mt-1 uppercase">
              Ko'rish &rarr;
            </Link>
          </div>
          <div className="p-3 bg-zinc-900 text-zinc-300 rounded-lg border border-zinc-800">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Total Categories */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 flex items-center justify-between shadow-lg hover:border-red-600/30 transition-all duration-300">
          <div className="space-y-1">
            <span className="text-zinc-500 text-xs uppercase font-bold tracking-wider block">Kategoriyalar</span>
            <span className="text-2xl font-black text-white">{totalCategories} ta</span>
            <Link href="/admin/categories" className="text-[10px] text-zinc-600 hover:text-red-500 font-bold block pt-1 border-t border-zinc-900 mt-1 uppercase">
              Boshqarish &rarr;
            </Link>
          </div>
          <div className="p-3 bg-zinc-900 text-zinc-300 rounded-lg border border-zinc-800">
            <Tag className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grid Layout: Recent Activity (left) and Recent Bookings (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Activity Timeline (5 cols) */}
        <div className="lg:col-span-5 bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-6">
          <div className="border-b border-zinc-900 pb-3 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-red-500" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Tizim Faolligi
            </h3>
          </div>

          <div className="relative border-l border-zinc-900 pl-4 space-y-6">
            {recentActivities.map((act, index) => (
              <div key={index} className="relative space-y-1">
                {/* Node point */}
                <span className={`absolute -left-[21px] mt-1.5 w-2.5 h-2.5 rounded-full border-2 border-black ${
                  act.type === 'booking' ? 'bg-emerald-500' : act.type === 'movie' ? 'bg-red-500' : 'bg-amber-500'
                }`} />
                <div className="flex justify-between items-center text-[10px] text-zinc-600">
                  <span className="uppercase font-bold tracking-wide">{act.type}</span>
                  <span>{getRelativeTime(act.time)}</span>
                </div>
                <h4 className="text-xs font-bold text-zinc-200">{act.title}</h4>
                <p className="text-[11px] text-zinc-500 leading-snug">{act.desc}</p>
              </div>
            ))}
            {recentActivities.length === 0 && (
              <div className="py-6 text-center text-zinc-600 text-xs italic">
                Faollik tarixi bo'sh.
              </div>
            )}
          </div>
        </div>

        {/* Recent Bookings (7 cols) */}
        <div className="lg:col-span-7 bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-6">
          <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Ticket className="w-4 h-4 text-red-500" />
              Oxirgi Bronlar
            </h3>
            <Link
              href="/admin/bookings"
              className="text-zinc-500 hover:text-red-500 text-[10px] font-bold uppercase tracking-wider transition-colors flex items-center gap-0.5"
            >
              Hammasi <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-500 font-bold uppercase tracking-wider">
                  <th className="py-2.5 px-3">Kod</th>
                  <th className="py-2.5 px-3">Mijoz</th>
                  <th className="py-2.5 px-3">Telefon</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((b, i) => (
                  <tr key={i} className="border-b border-zinc-900/60 text-zinc-300 hover:bg-zinc-900/10">
                    <td className="py-3 px-3 font-mono font-bold text-amber-500">{b.bookingCode}</td>
                    <td className="py-3 px-3 font-semibold">{b.firstName} {b.lastName}</td>
                    <td className="py-3 px-3 text-zinc-500 font-mono text-[11px]">{b.phone}</td>
                    <td className="py-3 px-3 text-center">
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${
                        b.status === 'CONFIRMED'
                          ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                          : 'bg-red-500/10 border border-red-500/20 text-red-500'
                      }`}>
                        {b.status === 'CONFIRMED' ? 'Faol' : 'Bekor'}
                      </span>
                    </td>
                  </tr>
                ))}
                {recentBookings.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-zinc-600 italic">
                      Bronlar ro'yxati bo'sh.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
