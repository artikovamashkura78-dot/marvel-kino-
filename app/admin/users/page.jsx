import React from 'react';
import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import { authOptions } from '../../api/auth/[...nextauth]/route';
import prisma from '@/lib/prisma';
import { Users, Shield, User, DollarSign, Calendar, Ticket } from 'lucide-react';

export const revalidate = 0; // Fresh stats on load

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/admin');
  }

  // 1. Fetch system admins
  const admins = await prisma.admin.findMany({
    orderBy: { username: 'asc' }
  });

  // 2. Fetch all bookings to extract unique client users
  const bookings = await prisma.booking.findMany({
    select: {
      firstName: true,
      lastName: true,
      phone: true,
      ticketsCount: true,
      totalPrice: true,
      createdAt: true
    }
  });

  // Aggregate customer details in-memory by phone number
  const customersMap = {};
  bookings.forEach(b => {
    const phone = b.phone;
    if (!customersMap[phone]) {
      customersMap[phone] = {
        name: `${b.firstName} ${b.lastName}`,
        phone: phone,
        bookingsCount: 0,
        ticketsCount: 0,
        totalSpent: 0,
        lastActive: b.createdAt
      };
    }
    customersMap[phone].bookingsCount += 1;
    customersMap[phone].ticketsCount += b.ticketsCount;
    customersMap[phone].totalSpent += b.totalPrice;
    
    // Track most recent booking date
    if (new Date(b.createdAt) > new Date(customersMap[phone].lastActive)) {
      customersMap[phone].lastActive = b.createdAt;
    }
  });

  const customersList = Object.values(customersMap).sort((a, b) => b.totalSpent - a.totalSpent);

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="border-b border-zinc-900 pb-5">
        <h1 className="text-2xl font-black text-white uppercase flex items-center gap-2">
          <Users className="w-5 h-5 text-red-500" /> Foydalanuvchilar Ro'yxati
        </h1>
        <p className="text-zinc-500 text-xs mt-1">Tizim administratorlari va chipta xarid qilgan faol mijozlar ro'yxati</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Admins Table (4 cols) */}
        <div className="lg:col-span-4 bg-zinc-950 border border-zinc-900 rounded-xl p-5 space-y-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
            <Shield className="w-4 h-4 text-red-500" /> Administratorlar ({admins.length})
          </h3>

          <div className="space-y-4">
            {admins.map((adm) => (
              <div key={adm.id} className="bg-zinc-900/40 p-4 border border-zinc-900 rounded-lg flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-red-600/10 border border-red-600/30 flex items-center justify-center font-bold text-red-500 text-sm">
                  {adm.name ? adm.name.charAt(0) : 'A'}
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <h4 className="text-sm font-bold text-zinc-200 truncate">{adm.name}</h4>
                  <p className="text-xs text-zinc-500 truncate font-mono">@{adm.username}</p>
                  <p className="text-[10px] text-zinc-600 flex items-center gap-0.5 pt-1">
                    <Calendar className="w-3 h-3 text-zinc-650" />
                    {new Date(adm.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Active Client Customers (8 cols) */}
        <div className="lg:col-span-8 bg-zinc-950 border border-zinc-900 rounded-xl p-5 space-y-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
            <User className="w-4 h-4 text-amber-500" /> Mijozlar Bazasi ({customersList.length})
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-500 font-bold uppercase tracking-wider">
                  <th className="py-2.5 px-3">Mijoz Ismi</th>
                  <th className="py-2.5 px-3">Telefon Raqami</th>
                  <th className="py-2.5 px-3 text-center">Bronlar</th>
                  <th className="py-2.5 px-3 text-center">Chiptalar</th>
                  <th className="py-2.5 px-3 text-right">Umumiy xarid</th>
                  <th className="py-2.5 px-3 text-right">Oxirgi faollik</th>
                </tr>
              </thead>
              <tbody>
                {customersList.map((cust, idx) => (
                  <tr key={idx} className="border-b border-zinc-900/60 text-zinc-300 hover:bg-zinc-900/10">
                    <td className="py-3 px-3 font-bold text-zinc-200">{cust.name}</td>
                    <td className="py-3 px-3 font-mono text-[11px] text-zinc-500">{cust.phone}</td>
                    <td className="py-3 px-3 text-center font-semibold text-zinc-400">{cust.bookingsCount} marta</td>
                    <td className="py-3 px-3 text-center font-bold text-zinc-300">
                      <span className="flex items-center justify-center gap-1">
                        <Ticket className="w-3.5 h-3.5 text-zinc-500" />
                        {cust.ticketsCount}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-black text-amber-500">
                      {cust.totalSpent.toLocaleString()} UZS
                    </td>
                    <td className="py-3 px-3 text-right text-zinc-500">
                      {new Date(cust.lastActive).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {customersList.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-zinc-600 italic">
                      Mijozlar ro'yxati bo'sh.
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
