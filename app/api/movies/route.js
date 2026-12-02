import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const popular = searchParams.get("popular");
    const nowShowing = searchParams.get("nowShowing");
    const comingSoon = searchParams.get("comingSoon");
    const query = searchParams.get("query");

    let whereClause = {};

    if (popular === "true") {
      whereClause.isPopular = true;
    }
    if (nowShowing === "true") {
      whereClause.isNowShowing = true;
    }
    if (comingSoon === "true") {
      whereClause.isComingSoon = true;
    }
    if (query) {
      whereClause.OR = [
        { title: { contains: query } },
        { titleEn: { contains: query } },
        { genre: { contains: query } }
      ];
    }

    const movies = await prisma.movie.findMany({
      where: whereClause,
      orderBy: { releaseYear: "desc" }
    });

    return NextResponse.json(movies);
  } catch (error) {
    console.error("API error in GET /api/movies:", error);
    return NextResponse.json({ error: "Filmlarni yuklashda xatolik yuz berdi." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    const body = await req.json();
    const { title, titleEn, genre, duration, rating, description, releaseYear, posterUrl, trailerUrl, bannerUrl, isPopular, isNowShowing, isComingSoon, releaseDate, director, status } = body;

    if (!title || !genre) {
      return NextResponse.json({ error: "Nom va Janr majburiy." }, { status: 400 });
    }

    const movie = await prisma.movie.create({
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
    console.error("API error in POST /api/movies:", error);
    return NextResponse.json({ error: "Filmni yaratishda xatolik yuz berdi." }, { status: 500 });
  }
}
