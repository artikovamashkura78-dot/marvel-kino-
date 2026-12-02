import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get("all"); // If "true", get inactive banners as well (for admin)

    let whereClause = {};
    if (all !== "true") {
      whereClause.isActive = true;
    }

    const banners = await prisma.banner.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(banners);
  } catch (error) {
    console.error("API error in GET /api/banners:", error);
    return NextResponse.json({ error: "Bannerlarni yuklashda xatolik yuz berdi." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    const body = await req.json();
    const { title, subtitle, imageUrl, link, isActive } = body;

    if (!title || !imageUrl) {
      return NextResponse.json({ error: "Sarlavha va Rasm URL majburiy." }, { status: 400 });
    }

    const banner = await prisma.banner.create({
      data: {
        title,
        subtitle: subtitle || "",
        imageUrl,
        link: link || "/movies",
        isActive: isActive !== false
      }
    });

    return NextResponse.json(banner);
  } catch (error) {
    console.error("API error in POST /api/banners:", error);
    return NextResponse.json({ error: "Bannerni yaratishda xatolik yuz berdi." }, { status: 500 });
  }
}
