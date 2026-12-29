import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== "ADMIN") {
    return null;
  }
  return session;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const shows = await prisma.show.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      seasons: {
        include: { episodes: true },
      },
      episodes: true,
    },
  });

  return NextResponse.json(shows);
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { title, description, type, posterUrl } = await req.json();

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const show = await prisma.show.create({
      data: {
        title,
        description: description || null,
        type: type || "SHOW",
        posterUrl: posterUrl || null,
      },
    });

    return NextResponse.json(show);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create show" }, { status: 500 });
  }
}
