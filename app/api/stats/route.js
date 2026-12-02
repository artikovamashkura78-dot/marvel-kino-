import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    // 1. Total Movies Count
    const totalMovies = await prisma.movie.count();

    // 2. Bookings counts
    const allBookings = await prisma.booking.findMany({
      include: {
        seats: true,
        showtime: {
          include: {
            movie: true
          }
        }
      }
    });

    const totalBookingsCount = allBookings.length;

    // Filter active (confirmed) bookings
    const confirmedBookings = allBookings.filter(b => b.status === "CONFIRMED");

    // 3. Today's Bookings Count
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayBookingsCount = allBookings.filter(b => new Date(b.createdAt) >= today).length;

    // 4. Total Revenue
    const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);

    // 5. Daily Revenue statistics for the past 7 days
    const dailyRevenue = [];
    for (let i = 6; i >= 0; i--) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() - i);
      targetDate.setHours(0, 0, 0, 0);

      const nextDate = new Date(targetDate);
      nextDate.setDate(nextDate.getDate() + 1);

      const daysBookings = confirmedBookings.filter(b => {
        const bookingDate = new Date(b.createdAt);
        return bookingDate >= targetDate && bookingDate < nextDate;
      });

      const revenue = daysBookings.reduce((sum, b) => sum + b.totalPrice, 0);
      
      // Format day name in Uzbek
      const dayNames = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
      const dayLabel = dayNames[targetDate.getDay()];

      dailyRevenue.push({
        date: targetDate.toISOString().split('T')[0],
        dayName: dayLabel,
        revenue: revenue,
        bookingsCount: daysBookings.length
      });
    }

    // 6. Top Booked Movies
    const movieBookingCounts = {};
    confirmedBookings.forEach(b => {
      if (b.showtime && b.showtime.movie) {
        const movieTitle = b.showtime.movie.title;
        movieBookingCounts[movieTitle] = (movieBookingCounts[movieTitle] || 0) + b.ticketsCount;
      }
    });

    const topMovies = Object.entries(movieBookingCounts)
      .map(([title, tickets]) => ({ title, tickets }))
      .sort((a, b) => b.tickets - a.tickets)
      .slice(0, 5);

    return NextResponse.json({
      totalMovies,
      totalBookings: totalBookingsCount,
      todayBookings: todayBookingsCount,
      totalRevenue,
      dailyRevenue,
      topMovies
    });
  } catch (error) {
    console.error("API error in GET /api/stats:", error);
    return NextResponse.json({ error: "Statistikalarni yuklashda xatolik yuz berdi." }, { status: 500 });
  }
}
