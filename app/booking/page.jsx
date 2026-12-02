import React from 'react';
import prisma from '@/lib/prisma';
import BookingEngine from '@/components/BookingEngine';

export const revalidate = 0; // Disable server cache for real-time seat availability

export default async function BookingPage({ searchParams }) {
  const params = await searchParams;
  const showtimeId = params.showtimeId;

  let initialShowtime = null;
  let bookedSeats = [];

  if (showtimeId) {
    initialShowtime = await prisma.showtime.findUnique({
      where: { id: showtimeId },
      include: { movie: true }
    });

    if (initialShowtime) {
      // Find booked seats for this showtime
      const bookings = await prisma.booking.findMany({
        where: {
          showtimeId: showtimeId,
          status: "CONFIRMED"
        },
        include: {
          seats: true
        }
      });

      // Flatten seats list
      bookings.forEach(b => {
        if (b.seats) {
          b.seats.forEach(s => bookedSeats.push(s));
        }
      });
    }
  }

  // Fetch all showtimes for selection if no showtimeId is provided
  // Only showtimes from today onwards
  const todayStr = new Date().toISOString().split('T')[0];
  const allShowtimes = await prisma.showtime.findMany({
    where: {
      date: { gte: todayStr }
    },
    include: {
      movie: true
    },
    orderBy: [
      { date: 'asc' },
      { time: 'asc' }
    ]
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Title */}
      <div className="border-b border-zinc-900 pb-5">
        <span className="text-red-500 text-xs uppercase font-bold tracking-widest text-glow-red">Chipta bron qilish</span>
        <h1 className="text-3xl sm:text-5xl font-black text-white uppercase mt-1">
          O'RINDIQLARNI TANLASH
        </h1>
        <p className="text-zinc-500 text-sm mt-2">
          Kerakli o'rindiqni tanlang, shaxsiy ma'lumotlarni kiriting va chiptalarni onlayn band qiling.
        </p>
      </div>

      <BookingEngine
        initialShowtime={initialShowtime}
        bookedSeats={bookedSeats}
        allShowtimes={allShowtimes}
      />
    </div>
  );
}
