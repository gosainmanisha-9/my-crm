import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const source = searchParams.get("source") || "";
    const assignedToId = searchParams.get("assignedToId");

    const where: any = {};

    if (status && status !== "ALL") {
      where.status = status;
    }

    if (source && source !== "ALL") {
      where.source = source;
    }

    if (assignedToId) {
      where.assignedToId = Number(assignedToId);
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { company: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    const leads = await prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        assignedTo: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    const totalCount = await prisma.lead.count();
    const qualifiedCount = await prisma.lead.count({ where: { status: "QUALIFIED" } });
    const contactedCount = await prisma.lead.count({ where: { status: "CONTACTED" } });
    const newCount = await prisma.lead.count({ where: { status: "NEW" } });
    const convertedCount = await prisma.lead.count({ where: { status: "CONVERTED" } });

    return NextResponse.json({
      leads,
      stats: {
        total: totalCount,
        new: newCount,
        contacted: contactedCount,
        qualified: qualifiedCount,
        converted: convertedCount,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching leads";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const body = await req.json();

    if (!body.name) {
      return NextResponse.json({ error: "Lead name is required" }, { status: 400 });
    }

    const lead = await prisma.lead.create({
      data: {
        name: body.name,
        email: body.email || null,
        phone: body.phone || null,
        company: body.company || null,
        source: body.source || "Website",
        status: body.status || "NEW",
        value: body.value ? parseFloat(body.value) : 0,
        notes: body.notes || null,
        assignedToId: body.assignedToId ? Number(body.assignedToId) : null,
      },
      include: {
        assignedTo: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    await prisma.activity.create({
      data: {
        title: "New Lead Added",
        description: `${lead.name} from ${lead.source} was added with ₹${lead.value.toLocaleString("en-IN")} potential value.`,
        type: "NOTE",
        userId: session?.id || null,
      },
    });

    return NextResponse.json({ lead }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error creating lead";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

