import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        seats: true,
        showtime: {
          include: {
            movie: true
          }
        }
      }
    });

    if (!booking) {
      return NextResponse.json({ error: "Bron topilmadi." }, { status: 404 });
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error("API error in GET /api/bookings/[id]:", error);
    return NextResponse.json({ error: "Bron ma'lumotlarini yuklashda xatolik yuz berdi." }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status } = body; // e.g. "CONFIRMED", "CANCELLED"

    if (!status) {
      return NextResponse.json({ error: "Status majburiy." }, { status: 400 });
    }

    const booking = await prisma.$transaction(async (tx) => {
      const updatedBooking = await tx.booking.update({
        where: { id },
        data: { status }
      });

      // If booking is CANCELLED, remove seats so they are freed up
      if (status === "CANCELLED") {
        await tx.seat.deleteMany({
          where: { bookingId: id }
        });
      }

      return updatedBooking;
    });

    return NextResponse.json(booking);
  } catch (error) {
    console.error("API error in PUT /api/bookings/[id]:", error);
    return NextResponse.json({ error: "Bron holatini yangilashda xatolik yuz berdi." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    const { id } = await params;

    // Delete the booking. Due to Cascade onDelete in the schema, related seats are deleted automatically.
    await prisma.booking.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: "Bron muvaffaqiyatli o'chirildi." });
  } catch (error) {
    console.error("API error in DELETE /api/bookings/[id]:", error);
    return NextResponse.json({ error: "Bronni o'chirishda xatolik yuz berdi." }, { status: 500 });
  }
}
