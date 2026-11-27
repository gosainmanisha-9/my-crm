import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const leadId = Number(id);

    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
      include: {
        assignedTo: {
          select: { id: true, name: true, email: true, phone: true },
        },
        tasks: {
          orderBy: { dueDate: "asc" },
        },
        deals: true,
      },
    });

    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    return NextResponse.json({ lead });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching lead";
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
    const leadId = Number(id);
    const body = await req.json();

    const existing = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!existing) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const updated = await prisma.lead.update({
      where: { id: leadId },
      data: {
        name: body.name ?? existing.name,
        email: body.email !== undefined ? body.email : existing.email,
        phone: body.phone !== undefined ? body.phone : existing.phone,
        company: body.company !== undefined ? body.company : existing.company,
        source: body.source ?? existing.source,
        status: body.status ?? existing.status,
        value: body.value !== undefined ? parseFloat(body.value) : existing.value,
        notes: body.notes !== undefined ? body.notes : existing.notes,
        assignedToId: body.assignedToId !== undefined ? (body.assignedToId ? Number(body.assignedToId) : null) : existing.assignedToId,
      },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
      },
    });

    if (body.status && body.status !== existing.status) {
      await prisma.activity.create({
        data: {
          title: "Lead Status Updated",
          description: `${updated.name} moved from ${existing.status} to ${body.status}.`,
          type: "STATUS_CHANGE",
          userId: session?.id || null,
        },
      });
    }

    return NextResponse.json({ lead: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error updating lead";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const leadId = Number(id);

    await prisma.lead.delete({
      where: { id: leadId },
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error deleting lead";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

