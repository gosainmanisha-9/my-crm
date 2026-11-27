import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const stage = searchParams.get("stage") || "";
    const customerId = searchParams.get("customerId");
    const assignedToId = searchParams.get("assignedToId");

    const where: any = {};
    if (stage && stage !== "ALL") where.stage = stage;
    if (customerId) where.customerId = Number(customerId);
    if (assignedToId) where.assignedToId = Number(assignedToId);

    const deals = await prisma.deal.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { id: true, name: true, company: true } },
        lead: { select: { id: true, name: true } },
        assignedTo: { select: { id: true, name: true, email: true } },
      },
    });

    // Pipeline metrics
    const allDeals = await prisma.deal.findMany();
    const totalPipeline = allDeals
      .filter((d) => d.stage !== "WON" && d.stage !== "LOST")
      .reduce((acc, d) => acc + d.value, 0);

    const wonValue = allDeals
      .filter((d) => d.stage === "WON")
      .reduce((acc, d) => acc + d.value, 0);

    const wonCount = allDeals.filter((d) => d.stage === "WON").length;
    const closedCount = allDeals.filter((d) => d.stage === "WON" || d.stage === "LOST").length;
    const winRate = closedCount > 0 ? Math.round((wonCount / closedCount) * 100) : 0;

    return NextResponse.json({
      deals,
      metrics: {
        totalPipeline,
        wonValue,
        winRate,
        dealCount: allDeals.length,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching deals";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const body = await req.json();

    if (!body.title || body.value === undefined) {
      return NextResponse.json({ error: "Title and Value are required" }, { status: 400 });
    }

    const deal = await prisma.deal.create({
      data: {
        title: body.title,
        value: parseFloat(body.value),
        stage: body.stage || "PROSPECT",
        probability: body.probability !== undefined ? parseInt(body.probability) : 20,
        expectedCloseDate: body.expectedCloseDate ? new Date(body.expectedCloseDate) : null,
        customerId: body.customerId ? Number(body.customerId) : null,
        leadId: body.leadId ? Number(body.leadId) : null,
        assignedToId: body.assignedToId ? Number(body.assignedToId) : null,
        notes: body.notes || null,
      },
      include: {
        customer: true,
        assignedTo: true,
      },
    });

    await prisma.activity.create({
      data: {
        title: "New Deal Created",
        description: `Deal "${deal.title}" worth ₹${deal.value.toLocaleString("en-IN")} was created.`,
        type: deal.stage === "WON" ? "DEAL_WON" : "NOTE",
        userId: session?.id || null,
        customerId: deal.customerId || null,
      },
    });

    return NextResponse.json({ deal }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error creating deal";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

