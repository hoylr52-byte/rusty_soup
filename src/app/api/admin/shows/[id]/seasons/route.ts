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
  const { number, title } = await req.json();

  if (!number) {
    return NextResponse.json({ error: "Season number required" }, { status: 400 });
  }

  try {
    const season = await prisma.season.create({
      data: {
        showId,
        number: Number(number),
        title: title || null,
      },
    });

    return NextResponse.json(season);
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "Season number already exists" }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: "Failed to create season" }, { status: 500 });
  }
}
