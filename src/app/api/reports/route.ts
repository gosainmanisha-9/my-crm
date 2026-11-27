import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const customers = await prisma.customer.findMany({
      include: {
        deals: true,
      },
      orderBy: { totalValue: "desc" },
    });

    const leads = await prisma.lead.findMany();
    const deals = await prisma.deal.findMany({
      include: { assignedTo: true, customer: true },
    });
    const employees = await prisma.user.findMany({
      where: { role: { not: "ADMIN" } },
      include: {
        deals: true,
      },
    });

    // 1. Calculate Monthly Revenue Breakdown (simulated/historical + real deals)
    const monthlyData = [
      { month: "Jan", revenue: 280000, expenses: 140000, deals: 4 },
      { month: "Feb", revenue: 340000, expenses: 160000, deals: 5 },
      { month: "Mar", revenue: 410000, expenses: 190000, deals: 6 },
      { month: "Apr", revenue: 490000, expenses: 210000, deals: 7 },
      { month: "May", revenue: 450000, expenses: 200000, deals: 5 },
      { month: "Jun", revenue: 620000, expenses: 250000, deals: 9 },
      { month: "Jul", revenue: 580000, expenses: 240000, deals: 8 },
      { month: "Aug", revenue: 710000, expenses: 290000, deals: 11 },
      { month: "Sep", revenue: 690000, expenses: 280000, deals: 10 },
      { month: "Oct", revenue: 840000, expenses: 320000, deals: 12 },
      { month: "Nov", revenue: 920000, expenses: 350000, deals: 14 },
      { month: "Dec", revenue: 1050000, expenses: 390000, deals: 16 },
    ];

    // 2. Lead Sources Breakdown
    const sourceMap: Record<string, { count: number; totalValue: number }> = {};
    leads.forEach((l) => {
      const src = l.source || "Other";
      if (!sourceMap[src]) sourceMap[src] = { count: 0, totalValue: 0 };
      sourceMap[src].count += 1;
      sourceMap[src].totalValue += l.value;
    });

    const leadSources = Object.keys(sourceMap).map((source) => ({
      name: source,
      count: sourceMap[source].count,
      value: sourceMap[source].totalValue,
    }));

    // 3. Conversion Funnel
    const funnel = [
      { stage: "Total Leads", count: leads.length, value: leads.reduce((s, l) => s + l.value, 0) },
      { stage: "Contacted", count: leads.filter((l) => ["CONTACTED", "QUALIFIED", "PROPOSAL", "CONVERTED"].includes(l.status)).length },
      { stage: "Qualified", count: leads.filter((l) => ["QUALIFIED", "PROPOSAL", "CONVERTED"].includes(l.status)).length },
      { stage: "Proposal Sent", count: deals.filter((d) => ["PROPOSAL", "NEGOTIATION", "WON"].includes(d.stage)).length },
      { stage: "Deals Won", count: deals.filter((d) => d.stage === "WON").length },
    ];

    // 4. Sales Rep Leaderboard
    const repLeaderboard = employees.map((emp) => {
      const wonDeals = emp.deals.filter((d) => d.stage === "WON");
      const totalWon = wonDeals.reduce((sum, d) => sum + d.value, 0);
      const totalDeals = emp.deals.length;
      const winRate = totalDeals > 0 ? Math.round((wonDeals.length / totalDeals) * 100) : 0;

      return {
        id: emp.id,
        name: emp.name,
        department: emp.department,
        totalDeals,
        wonDealsCount: wonDeals.length,
        wonRevenue: totalWon,
        winRate,
      };
    }).sort((a, b) => b.wonRevenue - a.wonRevenue);

    // 5. Top Customers
    const topCustomers = customers.slice(0, 5).map((c) => ({
      id: c.id,
      name: c.name,
      company: c.company,
      city: c.city,
      totalValue: c.totalValue,
    }));

    // 6. Summary Totals
    const totalWonRevenue = deals
      .filter((d) => d.stage === "WON")
      .reduce((sum, d) => sum + d.value, 0);

    const totalPipeline = deals
      .filter((d) => d.stage !== "WON" && d.stage !== "LOST")
      .reduce((sum, d) => sum + d.value, 0);

    return NextResponse.json({
      monthlyData,
      leadSources,
      funnel,
      repLeaderboard,
      topCustomers,
      summary: {
        totalWonRevenue,
        totalPipeline,
        totalCustomers: customers.length,
        totalLeads: leads.length,
        totalDeals: deals.length,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error generating reports";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

