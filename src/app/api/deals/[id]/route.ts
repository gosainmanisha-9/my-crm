import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const dealId = Number(id);

    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      include: {
        customer: true,
        lead: true,
        assignedTo: true,
      },
    });

    if (!deal) {
      return NextResponse.json({ error: "Deal not found" }, { status: 404 });
    }

    return NextResponse.json({ deal });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching deal";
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
    const dealId = Number(id);
    const body = await req.json();

    const existing = await prisma.deal.findUnique({ where: { id: dealId } });
    if (!existing) {
      return NextResponse.json({ error: "Deal not found" }, { status: 404 });
    }

    const updated = await prisma.deal.update({
      where: { id: dealId },
      data: {
        title: body.title ?? existing.title,
        value: body.value !== undefined ? parseFloat(body.value) : existing.value,
        stage: body.stage ?? existing.stage,
        probability: body.probability !== undefined ? parseInt(body.probability) : existing.probability,
        expectedCloseDate: body.expectedCloseDate !== undefined ? (body.expectedCloseDate ? new Date(body.expectedCloseDate) : null) : existing.expectedCloseDate,
        customerId: body.customerId !== undefined ? (body.customerId ? Number(body.customerId) : null) : existing.customerId,
        assignedToId: body.assignedToId !== undefined ? (body.assignedToId ? Number(body.assignedToId) : null) : existing.assignedToId,
        notes: body.notes !== undefined ? body.notes : existing.notes,
      },
      include: { customer: true, assignedTo: true },
    });

    if (body.stage && body.stage !== existing.stage) {
      const isWon = body.stage === "WON";
      await prisma.activity.create({
        data: {
          title: isWon ? `Deal Won: ${updated.title}` : `Deal Stage: ${body.stage}`,
          description: isWon
            ? `Deal worth ₹${updated.value.toLocaleString("en-IN")} was closed as WON!`
            : `Deal "${updated.title}" progressed from ${existing.stage} to ${body.stage}.`,
          type: isWon ? "DEAL_WON" : "STATUS_CHANGE",
          userId: session?.id || null,
          customerId: updated.customerId,
        },
      });
    }

    return NextResponse.json({ deal: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error updating deal";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const dealId = Number(id);

    await prisma.deal.delete({ where: { id: dealId } });
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error deleting deal";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

