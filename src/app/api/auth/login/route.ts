import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password, quickLoginId } = await req.json();

    let user;

    if (quickLoginId) {
      if (quickLoginId === 1) {
        user = (await prisma.user.findFirst({ where: { role: "ADMIN" } })) || (await prisma.user.findUnique({ where: { id: 1 } }));
      } else if (quickLoginId === 2) {
        user = (await prisma.user.findFirst({ where: { role: "MANAGER" } })) || (await prisma.user.findUnique({ where: { id: 2 } }));
      } else if (quickLoginId === 3) {
        user = (await prisma.user.findFirst({ where: { role: "EMPLOYEE" } })) || (await prisma.user.findUnique({ where: { id: 3 } }));
      } else {
        user = await prisma.user.findUnique({
          where: { id: Number(quickLoginId) },
        });
      }
    } else {
      if (!email || !password) {
        return NextResponse.json(
          { error: "Email and password are required" },
          { status: 400 }
        );
      }

      user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user || !verifyPassword(password, user.password)) {
        return NextResponse.json(
          { error: "Invalid email or password" },
          { status: 401 }
        );
      }
    }

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Account is inactive. Please contact your administrator." },
        { status: 403 }
      );
    }

    await setSessionCookie({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

