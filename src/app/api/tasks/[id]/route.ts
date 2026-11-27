import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const { id } = await params;
    const taskId = Number(id);
    const body = await req.json();

    const existing = await prisma.task.findUnique({ where: { id: taskId } });
    if (!existing) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const updated = await prisma.task.update({
      where: { id: taskId },
      data: {
        title: body.title ?? existing.title,
        description: body.description !== undefined ? body.description : existing.description,
        status: body.status ?? existing.status,
        priority: body.priority ?? existing.priority,
        dueDate: body.dueDate !== undefined ? (body.dueDate ? new Date(body.dueDate) : null) : existing.dueDate,
        assignedToId: body.assignedToId !== undefined ? (body.assignedToId ? Number(body.assignedToId) : null) : existing.assignedToId,
        customerId: body.customerId !== undefined ? (body.customerId ? Number(body.customerId) : null) : existing.customerId,
        leadId: body.leadId !== undefined ? (body.leadId ? Number(body.leadId) : null) : existing.leadId,
      },
      include: { assignedTo: true, customer: true, lead: true },
    });

    if (body.status === "COMPLETED" && existing.status !== "COMPLETED") {
      await prisma.activity.create({
        data: {
          title: "Task Completed",
          description: `Task "${updated.title}" was marked as completed.`,
          type: "TASK_COMPLETED",
          userId: session?.id || null,
          customerId: updated.customerId,
        },
      });
    }

    return NextResponse.json({ task: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error updating task";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const taskId = Number(id);

    await prisma.task.delete({ where: { id: taskId } });
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error deleting task";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

