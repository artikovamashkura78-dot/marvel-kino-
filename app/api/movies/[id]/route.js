import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const movie = await prisma.movie.findUnique({
      where: { id },
      include: {
        showtimes: {
          orderBy: [
            { date: "asc" },
            { time: "asc" }
          ]
        }
      }
    });

    if (!movie) {
      return NextResponse.json({ error: "Film topilmadi." }, { status: 404 });
    }

    return NextResponse.json(movie);
  } catch (error) {
    console.error("API error in GET /api/movies/[id]:", error);
    return NextResponse.json({ error: "Film ma'lumotlarini yuklashda xatolik yuz berdi." }, { status: 500 });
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
    const { title, titleEn, genre, duration, rating, description, releaseYear, posterUrl, trailerUrl, bannerUrl, isPopular, isNowShowing, isComingSoon, releaseDate, director, status } = body;

    const movie = await prisma.movie.update({
      where: { id },
      data: {
        title,
        titleEn: titleEn || title,
        genre,
        duration: parseInt(duration) || 120,
        rating: parseFloat(rating) || 7.5,
        description: description || "",
        releaseYear: parseInt(releaseYear) || new Date().getFullYear(),
        posterUrl: posterUrl || "/images/poster-placeholder.jpg",
        trailerUrl: trailerUrl || "https://www.youtube.com/embed/dQw4w9WgXcQ",
        bannerUrl: bannerUrl || "/images/backdrop-placeholder.jpg",
        isPopular: !!isPopular,
        isNowShowing: !!isNowShowing,
        isComingSoon: !!isComingSoon,
        releaseDate: releaseDate || null,
        director: director || null,
        status: status || "Released"
      }
    });

    return NextResponse.json(movie);
  } catch (error) {
    console.error("API error in PUT /api/movies/[id]:", error);
    return NextResponse.json({ error: "Filmni yangilashda xatolik yuz berdi." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    const { id } = await params;

    await prisma.movie.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: "Film muvaffaqiyatli o'chirildi." });
  } catch (error) {
    console.error("API error in DELETE /api/movies/[id]:", error);
    return NextResponse.json({ error: "Filmni o'chirishda xatolik yuz berdi." }, { status: 500 });
  }
}
