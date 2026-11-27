import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const assignedToId = searchParams.get("assignedToId");

    const where: any = {};

    if (status && status !== "ALL") {
      where.status = status;
    }

    if (assignedToId) {
      where.assignedToId = Number(assignedToId);
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { company: { contains: search } },
        { city: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    const customers = await prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        assignedTo: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { deals: true, tasks: true },
        },
      },
    });

    const totalCount = await prisma.customer.count();
    const activeCount = await prisma.customer.count({ where: { status: "ACTIVE" } });
    const newCount = await prisma.customer.count({ where: { status: "NEW" } });

    return NextResponse.json({
      customers,
      stats: {
        total: totalCount,
        active: activeCount,
        new: newCount,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching customers";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const body = await req.json();

    if (!body.name) {
      return NextResponse.json({ error: "Customer name is required" }, { status: 400 });
    }

    const customer = await prisma.customer.create({
      data: {
        name: body.name,
        email: body.email || null,
        phone: body.phone || null,
        company: body.company || null,
        status: body.status || "ACTIVE",
        industry: body.industry || null,
        city: body.city || null,
        address: body.address || null,
        notes: body.notes || null,
        totalValue: body.totalValue ? parseFloat(body.totalValue) : 0,
        assignedToId: body.assignedToId ? Number(body.assignedToId) : null,
      },
      include: {
        assignedTo: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // Log Activity
    await prisma.activity.create({
      data: {
        title: "New Customer Added",
        description: `${customer.name} (${customer.company || "Individual"}) was added to customers.`,
        type: "NOTE",
        userId: session?.id || null,
        customerId: customer.id,
      },
    });

    return NextResponse.json({ customer }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error creating customer";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

