import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "";
    const priority = searchParams.get("priority") || "";
    const assignedToId = searchParams.get("assignedToId");
    const filter = searchParams.get("filter") || ""; // "today", "upcoming", "completed"

    const where: any = {};
    if (status && status !== "ALL") where.status = status;
    if (priority && priority !== "ALL") where.priority = priority;
    if (assignedToId) where.assignedToId = Number(assignedToId);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    if (filter === "today") {
      where.dueDate = {
        gte: startOfToday,
        lte: endOfToday,
      };
    } else if (filter === "upcoming") {
      where.dueDate = {
        gt: endOfToday,
      };
      where.status = { not: "COMPLETED" };
    } else if (filter === "completed") {
      where.status = "COMPLETED";
    }

    const tasks = await prisma.task.findMany({
      where,
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        customer: { select: { id: true, name: true, company: true } },
        lead: { select: { id: true, name: true } },
      },
    });

    const allTasks = await prisma.task.findMany();
    const pendingCount = allTasks.filter((t) => t.status === "PENDING").length;
    const inProgressCount = allTasks.filter((t) => t.status === "IN_PROGRESS").length;
    const completedCount = allTasks.filter((t) => t.status === "COMPLETED").length;
    const highPriorityCount = allTasks.filter((t) => (t.priority === "HIGH" || t.priority === "URGENT") && t.status !== "COMPLETED").length;

    return NextResponse.json({
      tasks,
      metrics: {
        total: allTasks.length,
        pending: pendingCount,
        inProgress: inProgressCount,
        completed: completedCount,
        urgentOrHigh: highPriorityCount,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching tasks";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const body = await req.json();

    if (!body.title) {
      return NextResponse.json({ error: "Task title is required" }, { status: 400 });
    }

    const task = await prisma.task.create({
      data: {
        title: body.title,
        description: body.description || null,
        status: body.status || "PENDING",
        priority: body.priority || "MEDIUM",
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        assignedToId: body.assignedToId ? Number(body.assignedToId) : null,
        customerId: body.customerId ? Number(body.customerId) : null,
        leadId: body.leadId ? Number(body.leadId) : null,
      },
      include: {
        assignedTo: true,
        customer: true,
      },
    });

    await prisma.activity.create({
      data: {
        title: "New Task Created",
        description: `Task "${task.title}" was assigned. Priority: ${task.priority}`,
        type: "NOTE",
        userId: session?.id || null,
        customerId: task.customerId || null,
      },
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error creating task";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

