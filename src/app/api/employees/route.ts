import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function GET() {
  try {
    const employees = await prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        phone: true,
        avatar: true,
        status: true,
        createdAt: true,
        _count: {
          select: {
            customers: true,
            leads: true,
            tasks: true,
            deals: true,
          },
        },
      },
    });

    const activeCount = employees.filter((e) => e.status === "ACTIVE").length;
    const managersCount = employees.filter((e) => e.role === "MANAGER" || e.role === "ADMIN").length;
    const salesCount = employees.filter((e) => e.department === "Sales").length;

    return NextResponse.json({
      employees,
      stats: {
        total: employees.length,
        active: activeCount,
        managers: managersCount,
        salesReps: salesCount,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching employees";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.name || !body.email) {
      return NextResponse.json({ error: "Name and email are required" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (existing) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 400 });
    }

    const passwordHash = hashPassword(body.password || "password123");

    const employee = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        password: passwordHash,
        role: body.role || "EMPLOYEE",
        department: body.department || "Sales",
        phone: body.phone || null,
        avatar: body.avatar || null,
        status: body.status || "ACTIVE",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        phone: true,
        avatar: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ employee }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error creating employee";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

