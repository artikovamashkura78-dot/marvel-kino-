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

    const bookings = await prisma.booking.findMany({
      include: {
        seats: true,
        showtime: {
          include: {
            movie: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("API error in GET /api/bookings:", error);
    return NextResponse.json({ error: "Bronlarni yuklashda xatolik yuz berdi." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { firstName, lastName, phone, showtimeId, seats } = body;

    if (!firstName || !lastName || !phone || !showtimeId || !seats || !Array.isArray(seats) || seats.length === 0) {
      return NextResponse.json({ error: "Barcha maydonlar majburiy." }, { status: 400 });
    }

    // 1. Get showtime details
    const showtime = await prisma.showtime.findUnique({
      where: { id: showtimeId },
      include: { movie: true }
    });

    if (!showtime) {
      return NextResponse.json({ error: "Seans topilmadi." }, { status: 404 });
    }

    // 2. Check if any seat is already booked for this showtime
    const seatQueries = seats.map(s => ({
      row: parseInt(s.row),
      number: parseInt(s.number)
    }));

    const existingSeats = await prisma.seat.findMany({
      where: {
        showtimeId: showtimeId,
        OR: seatQueries
      }
    });

    if (existingSeats.length > 0) {
      return NextResponse.json({ 
        error: "Tanlangan o'rindiqlardan ba'zilari allaqachon band qilingan. Iltimos, boshqalarini tanlang." 
      }, { status: 409 });
    }

    // 3. Generate a unique booking code
    let bookingCode = "";
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      const randomNum = Math.floor(100000 + Math.random() * 900000);
      bookingCode = `MC-${randomNum}`;
      
      const existingBooking = await prisma.booking.findUnique({
        where: { bookingCode }
      });
      
      if (!existingBooking) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      return NextResponse.json({ error: "Bron kodini yaratib bo'lmadi. Iltimos, qayta urinib ko'ring." }, { status: 500 });
    }

    const totalPrice = showtime.price * seats.length;

    // 4. Create booking and seats inside a transaction
    const booking = await prisma.$transaction(async (tx) => {
      const newBooking = await tx.booking.create({
        data: {
          bookingCode,
          firstName,
          lastName,
          phone,
          showtimeId,
          ticketsCount: seats.length,
          totalPrice,
          status: "CONFIRMED"
        }
      });

      const seatData = seats.map(s => ({
        row: parseInt(s.row),
        number: parseInt(s.number),
        bookingId: newBooking.id,
        showtimeId: showtimeId
      }));

      await tx.seat.createMany({
        data: seatData
      });

      return newBooking;
    });

    // 5. Return success result
    const completeBooking = await prisma.booking.findUnique({
      where: { id: booking.id },
      include: {
        seats: true,
        showtime: {
          include: {
            movie: true
          }
        }
      }
    });

    return NextResponse.json(completeBooking);
  } catch (error) {
    console.error("API error in POST /api/bookings:", error);
    // Detect Prisma unique constraint violation for seats
    if (error.code === 'P2002') {
      return NextResponse.json({ 
        error: "Xatolik: Tanlangan o'rindiqlar allaqachon band qilingan!" 
      }, { status: 409 });
    }
    return NextResponse.json({ error: "Bron qilishda xatolik yuz berdi." }, { status: 500 });
  }
}
