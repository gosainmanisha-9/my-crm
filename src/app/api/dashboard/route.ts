import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [
      totalCustomers,
      totalLeads,
      totalEmployees,
      deals,
      recentLeads,
      recentActivities,
      pendingTasksCount,
    ] = await Promise.all([
      prisma.customer.count(),
      prisma.lead.count(),
      prisma.user.count(),
      prisma.deal.findMany({ select: { value: true, stage: true } }),
      prisma.lead.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          source: true,
          status: true,
          value: true,
        },
      }),
      prisma.activity.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
      }),
      prisma.task.count({ where: { status: { not: "COMPLETED" } } }),
    ]);

    const wonRevenue = deals
      .filter((d) => d.stage === "WON")
      .reduce((sum, d) => sum + d.value, 0);

    const pipelineRevenue = deals
      .filter((d) => d.stage !== "WON" && d.stage !== "LOST")
      .reduce((sum, d) => sum + d.value, 0);

    const chartData = [
      { month: "Jan", revenue: 280000, expenses: 140000 },
      { month: "Feb", revenue: 340000, expenses: 160000 },
      { month: "Mar", revenue: 410000, expenses: 190000 },
      { month: "Apr", revenue: 490000, expenses: 210000 },
      { month: "May", revenue: 450000, expenses: 200000 },
      { month: "Jun", revenue: 620000, expenses: 250000 },
      { month: "Jul", revenue: 580000, expenses: 240000 },
      { month: "Aug", revenue: 710000, expenses: 290000 },
      { month: "Sep", revenue: 690000, expenses: 280000 },
      { month: "Oct", revenue: 840000, expenses: 320000 },
      { month: "Nov", revenue: 920000, expenses: 350000 },
      { month: "Dec", revenue: wonRevenue > 0 ? wonRevenue : 1050000, expenses: 390000 },
    ];

    const stats = [
      {
        title: "Total Customers",
        value: totalCustomers.toLocaleString("en-IN"),
        change: "+14.2%",
        positive: true,
        type: "customers",
      },
      {
        title: "Total Leads",
        value: totalLeads.toLocaleString("en-IN"),
        change: "+8.5%",
        positive: true,
        type: "leads",
      },
      {
        title: "Total Pipeline",
        value: `₹${(pipelineRevenue / 100000).toFixed(1)}L`,
        change: "+18.3%",
        positive: true,
        type: "pipeline",
      },
      {
        title: "Won Revenue",
        value: `₹${(wonRevenue / 100000).toFixed(1)}L`,
        change: "+24.8%",
        positive: true,
        type: "revenue",
      },
    ];

    return NextResponse.json({
      stats,
      chartData,
      recentLeads,
      recentActivities,
      counts: {
        customers: totalCustomers,
        leads: totalLeads,
        employees: totalEmployees,
        pendingTasks: pendingTasksCount,
        wonRevenue,
        pipelineRevenue,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching dashboard data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

