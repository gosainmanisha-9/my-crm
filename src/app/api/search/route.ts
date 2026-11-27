import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";

    if (!q || q.trim().length < 2) {
      return NextResponse.json({ results: { customers: [], leads: [], deals: [], tasks: [] } });
    }

    const query = q.trim();

    const [customers, leads, deals, tasks] = await Promise.all([
      prisma.customer.findMany({
        where: {
          OR: [
            { name: { contains: query } },
            { company: { contains: query } },
            { email: { contains: query } },
            { city: { contains: query } },
          ],
        },
        take: 4,
        select: { id: true, name: true, company: true, status: true },
      }),
      prisma.lead.findMany({
        where: {
          OR: [
            { name: { contains: query } },
            { company: { contains: query } },
            { email: { contains: query } },
            { source: { contains: query } },
          ],
        },
        take: 4,
        select: { id: true, name: true, company: true, status: true, value: true },
      }),
      prisma.deal.findMany({
        where: {
          OR: [
            { title: { contains: query } },
            { customer: { name: { contains: query } } },
          ],
        },
        take: 4,
        select: { id: true, title: true, stage: true, value: true },
      }),
      prisma.task.findMany({
        where: {
          OR: [
            { title: { contains: query } },
            { description: { contains: query } },
          ],
        },
        take: 4,
        select: { id: true, title: true, status: true, priority: true },
      }),
    ]);

    return NextResponse.json({
      results: {
        customers,
        leads,
        deals,
        tasks,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error executing search";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

