import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const showtime = await prisma.showtime.findUnique({
      where: { id },
      include: {
        movie: true,
        bookings: {
          include: {
            seats: true
          }
        }
      }
    });

    if (!showtime) {
      return NextResponse.json({ error: "Seans topilmadi." }, { status: 404 });
    }

    return NextResponse.json(showtime);
  } catch (error) {
    console.error("API error in GET /api/showtimes/[id]:", error);
    return NextResponse.json({ error: "Seans ma'lumotlarini yuklashda xatolik yuz berdi." }, { status: 500 });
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
    const { date, time, hall, price } = body;

    const showtime = await prisma.showtime.update({
      where: { id },
      data: {
        date,
        time,
        hall,
        price: parseFloat(price)
      }
    });

    return NextResponse.json(showtime);
  } catch (error) {
    console.error("API error in PUT /api/showtimes/[id]:", error);
    return NextResponse.json({ error: "Seansni yangilashda xatolik yuz berdi." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    const { id } = await params;

    await prisma.showtime.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: "Seans muvaffaqiyatli o'chirildi." });
  } catch (error) {
    console.error("API error in DELETE /api/showtimes/[id]:", error);
    return NextResponse.json({ error: "Seansni o'chirishda xatolik yuz berdi." }, { status: 500 });
  }
}
