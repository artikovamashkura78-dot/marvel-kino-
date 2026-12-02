import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function PUT(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { title, subtitle, imageUrl, link, isActive } = body;

    const banner = await prisma.banner.update({
      where: { id },
      data: {
        title,
        subtitle: subtitle || "",
        imageUrl,
        link: link || "/movies",
        isActive: !!isActive
      }
    });

    return NextResponse.json(banner);
  } catch (error) {
    console.error("API error in PUT /api/banners/[id]:", error);
    return NextResponse.json({ error: "Bannerni yangilashda xatolik yuz berdi." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    const { id } = await params;

    await prisma.banner.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: "Banner muvaffaqiyatli o'chirildi." });
  } catch (error) {
    console.error("API error in DELETE /api/banners/[id]:", error);
    return NextResponse.json({ error: "Bannerni o'chirishda xatolik yuz berdi." }, { status: 500 });
  }
}
