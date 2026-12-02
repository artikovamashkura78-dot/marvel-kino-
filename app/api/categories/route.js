import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" }
    });
    return NextResponse.json(categories);
  } catch (error) {
    console.error("API error in GET /api/categories:", error);
    return NextResponse.json({ error: "Kategoriyalarni yuklashda xatolik yuz berdi." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    const body = await req.json();
    const { name, description } = body;

    if (!name) {
      return NextResponse.json({ error: "Kategoriya nomi majburiy." }, { status: 400 });
    }

    // Check uniqueness
    const existing = await prisma.category.findUnique({
      where: { name }
    });

    if (existing) {
      return NextResponse.json({ error: "Ushbu nomli kategoriya allaqachon mavjud." }, { status: 409 });
    }

    const category = await prisma.category.create({
      data: {
        name,
        description: description || ""
      }
    });

    return NextResponse.json(category);
  } catch (error) {
    console.error("API error in POST /api/categories:", error);
    return NextResponse.json({ error: "Kategoriyani yaratishda xatolik yuz berdi." }, { status: 500 });
  }
}
