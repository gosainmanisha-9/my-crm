import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const customerId = Number(id);

    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      include: {
        assignedTo: {
          select: { id: true, name: true, email: true, phone: true },
        },
        deals: {
          orderBy: { createdAt: "desc" },
        },
        tasks: {
          orderBy: { dueDate: "asc" },
        },
        activities: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json({ customer });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching customer";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const { id } = await params;
    const customerId = Number(id);
    const body = await req.json();

    const existing = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!existing) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    const updated = await prisma.customer.update({
      where: { id: customerId },
      data: {
        name: body.name ?? existing.name,
        email: body.email !== undefined ? body.email : existing.email,
        phone: body.phone !== undefined ? body.phone : existing.phone,
        company: body.company !== undefined ? body.company : existing.company,
        status: body.status ?? existing.status,
        industry: body.industry !== undefined ? body.industry : existing.industry,
        city: body.city !== undefined ? body.city : existing.city,
        address: body.address !== undefined ? body.address : existing.address,
        notes: body.notes !== undefined ? body.notes : existing.notes,
        totalValue: body.totalValue !== undefined ? parseFloat(body.totalValue) : existing.totalValue,
        assignedToId: body.assignedToId !== undefined ? (body.assignedToId ? Number(body.assignedToId) : null) : existing.assignedToId,
      },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
      },
    });

    if (body.status && body.status !== existing.status) {
      await prisma.activity.create({
        data: {
          title: "Customer Status Updated",
          description: `${updated.name}'s status was changed from ${existing.status} to ${body.status}.`,
          type: "STATUS_CHANGE",
          userId: session?.id || null,
          customerId: updated.id,
        },
      });
    }

    return NextResponse.json({ customer: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error updating customer";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const customerId = Number(id);

    await prisma.customer.delete({
      where: { id: customerId },
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error deleting customer";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

