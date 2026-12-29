import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== "ADMIN") return null;
  return session;
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: showId } = await params;
  const { seasonId, number, title, description, videoUrl } = await req.json();

  if (!title || !number) {
    return NextResponse.json({ error: "Title and number required" }, { status: 400 });
  }

  try {
    const episode = await prisma.episode.create({
      data: {
        showId: seasonId ? null : showId, // attach to show only if no season
        seasonId: seasonId || null,
        number: Number(number),
        title,
        description: description || null,
        videoUrl: videoUrl || null,
      },
    });

    return NextResponse.json(episode);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create episode" }, { status: 500 });
  }
}
