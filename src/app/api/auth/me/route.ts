import { NextResponse } from "next/server";
import { getCurrentUser, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PUT(req: Request) {
  try {
    let currentUser = await getCurrentUser();

    // If still null, fetch the first active admin user
    if (!currentUser) {
      currentUser = await prisma.user.findFirst({
        where: { role: "ADMIN" },
        orderBy: { id: "asc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          department: true,
          phone: true,
          avatar: true,
          status: true,
        },
      });
    }

    if (!currentUser) {
      return NextResponse.json({ error: "No user account found. Please sign in or reseed data." }, { status: 401 });
    }

    const body = await req.json();

    const data: any = {};
    if (body.name !== undefined) data.name = body.name;
    if (body.phone !== undefined) data.phone = body.phone;
    if (body.avatar !== undefined) data.avatar = body.avatar;
    if (body.department !== undefined) data.department = body.department;

    const targetUserId = body.userId ? Number(body.userId) : currentUser.id;

    const updated = await prisma.user.update({
      where: { id: targetUserId },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        phone: true,
        avatar: true,
        status: true,
      },
    });

    // Refresh session cookie with the user's updated profile
    try {
      await setSessionCookie(updated);
    } catch {
      // Cookie set can be skipped if headers are committed or in tests
    }

    return NextResponse.json({ user: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error updating profile";
    console.error("PUT /api/auth/me error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
