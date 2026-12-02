import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const category = await prisma.category.findUnique({
      where: { id }
    });

    if (!category) {
      return NextResponse.json({ error: "Kategoriya topilmadi." }, { status: 404 });
    }

    return NextResponse.json(category);
  } catch (error) {
    console.error("API error in GET /api/categories/[id]:", error);
    return NextResponse.json({ error: "Kategoriya ma'lumotlarini yuklashda xatolik yuz berdi." }, { status: 500 });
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
    const { name, description } = body;

    if (!name) {
      return NextResponse.json({ error: "Kategoriya nomi majburiy." }, { status: 400 });
    }

    // Check if name is taken by another category
    const taken = await prisma.category.findFirst({
      where: {
        name,
        id: { not: id }
      }
    });

    if (taken) {
      return NextResponse.json({ error: "Ushbu nomli kategoriya allaqachon mavjud." }, { status: 409 });
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        name,
        description: description || ""
      }
    });

    return NextResponse.json(category);
  } catch (error) {
    console.error("API error in PUT /api/categories/[id]:", error);
    return NextResponse.json({ error: "Kategoriyani yangilashda xatolik yuz berdi." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Ruxsat etilmagan." }, { status: 401 });
    }

    const { id } = await params;

    await prisma.category.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: "Kategoriya muvaffaqiyatli o'chirildi." });
  } catch (error) {
    console.error("API error in DELETE /api/categories/[id]:", error);
    return NextResponse.json({ error: "Kategoriyani o'chirishda xatolik yuz berdi." }, { status: 500 });
  }
}
