import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const employeeId = Number(id);
    const body = await req.json();

    const existing = await prisma.user.findUnique({ where: { id: employeeId } });
    if (!existing) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    const data: any = {
      name: body.name ?? existing.name,
      email: body.email ?? existing.email,
      role: body.role ?? existing.role,
      department: body.department ?? existing.department,
      phone: body.phone !== undefined ? body.phone : existing.phone,
      avatar: body.avatar !== undefined ? body.avatar : existing.avatar,
      status: body.status ?? existing.status,
    };

    if (body.password) {
      data.password = hashPassword(body.password);
    }

    const updated = await prisma.user.update({
      where: { id: employeeId },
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
        createdAt: true,
      },
    });

    return NextResponse.json({ employee: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error updating employee";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const employeeId = Number(id);

    // Set employee inactive rather than hard cascade delete to preserve customer history
    await prisma.user.update({
      where: { id: employeeId },
      data: { status: "INACTIVE" },
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error deactivating employee";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

