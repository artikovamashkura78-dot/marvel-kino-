import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const movieId = searchParams.get("movieId");
    const date = searchParams.get("date");

    let whereClause = {};

    if (movieId) {
      whereClause.movieId = movieId;
    }
    if (date) {
      whereClause.date = date;
    }

    const showtimes = await prisma.showtime.findMany({
      where: whereClause,
      include: {
        movie: true
      },
      orderBy: [
        { date: "asc" },
        { time: "asc" }
      ]
    });

    return NextResponse.json(showtimes);
  } catch (error) {
    console.error("API error in GET /api/showtimes:", error);
    return NextResponse.json({ error: "Seanslarni yuklashda xatolik yuz berdi." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    const body = await req.json();
    const { movieId, date, time, hall, price } = body;

    if (!movieId || !date || !time || !hall || !price) {
      return NextResponse.json({ error: "Barcha maydonlar majburiy." }, { status: 400 });
    }

    const showtime = await prisma.showtime.create({
      data: {
        movieId,
        date,
        time,
        hall,
        price: parseFloat(price)
      },
      include: {
        movie: true
      }
    });

    return NextResponse.json(showtime);
  } catch (error) {
    console.error("API error in POST /api/showtimes:", error);
    return NextResponse.json({ error: "Seans yaratishda xatolik yuz berdi." }, { status: 500 });
  }
}
