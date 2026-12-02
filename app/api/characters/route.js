import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query");

    let whereClause = {};

    if (query) {
      whereClause.OR = [
        { name: { contains: query } },
        { realName: { contains: query } },
        { description: { contains: query } }
      ];
    }

    const characters = await prisma.character.findMany({
      where: whereClause,
      orderBy: { name: "asc" }
    });

    return NextResponse.json(characters);
  } catch (error) {
    console.error("API error in GET /api/characters:", error);
    return NextResponse.json({ error: "Qahramonlarni yuklashda xatolik yuz berdi." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    const body = await req.json();
    const { name, realName, image, description, movies, status } = body;

    if (!name || !realName) {
      return NextResponse.json({ error: "Ism va Haqiqiy ism majburiy." }, { status: 400 });
    }

    const character = await prisma.character.create({
      data: {
        name,
        realName,
        image: image || "/images/character-placeholder.jpg",
        description: description || "",
        movies: movies || "",
        status: status || "Active"
      }
    });

    return NextResponse.json(character);
  } catch (error) {
    console.error("API error in POST /api/characters:", error);
    return NextResponse.json({ error: "Qahramonni yaratishda xatolik yuz berdi." }, { status: 500 });
  }
}
