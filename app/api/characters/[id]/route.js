import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const character = await prisma.character.findUnique({
      where: { id }
    });

    if (!character) {
      return NextResponse.json({ error: "Qahramon topilmadi." }, { status: 404 });
    }

    return NextResponse.json(character);
  } catch (error) {
    console.error("API error in GET /api/characters/[id]:", error);
    return NextResponse.json({ error: "Qahramon ma'lumotlarini yuklashda xatolik yuz berdi." }, { status: 500 });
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
    const { name, realName, image, description, movies, status } = body;

    const character = await prisma.character.update({
      where: { id },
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
    console.error("API error in PUT /api/characters/[id]:", error);
    return NextResponse.json({ error: "Qahramon ma'lumotlarini yangilashda xatolik yuz berdi." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    const { id } = await params;

    await prisma.character.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: "Qahramon muvaffaqiyatli o'chirildi." });
  } catch (error) {
    console.error("API error in DELETE /api/characters/[id]:", error);
    return NextResponse.json({ error: "Qahramonni o'chirishda xatolik yuz berdi." }, { status: 500 });
  }
}
