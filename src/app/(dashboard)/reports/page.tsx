"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  IndianRupee,
  Users,
  Target,
  Handshake,
  ChartNoAxesCombined,
  TrendingUp,
  Wallet,
  Building2,
  RefreshCw,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ReportData {
  monthlyData: {
    month: string;
    revenue: number;
    expenses: number;
    deals: number;
  }[];
  leadSources: { name: string; count: number; value: number }[];
  funnel: { stage: string; count: number; value?: number }[];
  repLeaderboard: {
    id: number;
    name: string;
    department: string | null;
    totalDeals: number;
    wonDealsCount: number;
    wonRevenue: number;
    winRate: number;
  }[];
  topCustomers: {
    id: number;
    name: string;
    company: string | null;
    city: string | null;
    totalValue: number;
  }[];
  summary: {
    totalWonRevenue: number;
    totalPipeline: number;
    totalCustomers: number;
    totalLeads: number;
    totalDeals: number;
  };
}

const CHART_COLORS = ["#315c43", "#789b7d", "#b5c9b5", "#d5a65b", "#9cae9f", "#647b68"];

const money = (value: number) =>
  `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const compactMoney = (value: number) => {
  const amount = Number(value || 0);
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}k`;
  return money(amount);
};

function Panel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-[#e7ece5] bg-white p-5 shadow-[0_3px_14px_rgba(31,55,38,0.035)] sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#829384]">
            {eyebrow}
          </p>
        )}
        <h2 className="text-[15px] font-bold tracking-tight text-[#263d2e]">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-xs leading-5 text-[#89958b]">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;

    fetch("/api/reports")
      .then((res) => {
        if (!res.ok) throw new Error("Unable to load reports");
        return res.json();
      })
      .then((json) => {
        if (mounted) setData(json);
      })
      .catch((err) => {
        console.error(err);
        if (mounted) setError(true);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const averageDealSize = useMemo(() => {
    if (!data?.summary.totalDeals) return 0;
    return (
      (data.summary.totalWonRevenue + data.summary.totalPipeline) /
      data.summary.totalDeals
    );
  }, [data]);

  const topLeadSource = useMemo(() => {
    if (!data?.leadSources?.length) return "No data yet";
    return [...data.leadSources].sort((a, b) => b.count - a.count)[0]?.name || "No data yet";
  }, [data]);

  const kpis = [
    {
      label: "Recognized revenue",
      value: compactMoney(data?.summary.totalWonRevenue || 0),
      note: "Revenue from closed deals",
      icon: Wallet,
      tone: "green",
    },
    {
      label: "Active pipeline",
      value: compactMoney(data?.summary.totalPipeline || 0),
      note: "Value of open opportunities",
      icon: TrendingUp,
      tone: "sage",
    },
    {
      label: "Total customers",
      value: (data?.summary.totalCustomers || 0).toLocaleString("en-IN"),
      note: "Accounts in your portfolio",
      icon: Users,
      tone: "sand",
    },
    {
      label: "Average deal size",
      value: compactMoney(averageDealSize),
      note: "Across all opportunities",
      icon: Handshake,
      tone: "olive",
    },
  ];

  return (
    <div className="min-h-full space-y-6 bg-[#f7f9f6] pb-8 text-[#304638]">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#78917d]">
            <ChartNoAxesCombined size={13} />
            Business intelligence
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#203b2d] sm:text-[28px]">
            Reports & Analytics
          </h1>
          <p className="mt-1 text-xs text-[#89958b] sm:text-sm">
            Track revenue, understand your sales funnel, and monitor team performance.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-[#dfe8df] bg-white px-4 py-2.5 text-xs font-bold text-[#365640] shadow-sm transition hover:border-[#b9cbb9] hover:bg-[#f2f6f1]"
        >
          <Download size={15} />
          Print / Export
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-36 animate-pulse rounded-2xl border border-[#e7ece5] bg-white" />
          ))}
        </div>
      ) : error ? (
        <Panel className="flex flex-col items-center justify-center py-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#f0f4ef] text-[#66816b]">
            <RefreshCw size={20} />
          </div>
          <h2 className="text-sm font-bold text-[#304638]">Unable to load reports</h2>
          <p className="mt-1 max-w-sm text-xs text-[#89958b]">
            Please check your connection and try refreshing the page.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-[#315c43] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#264a35]"
          >
            Retry
          </button>
        </Panel>
      ) : (
        <>
          {/* KPI cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map((item) => {
              const Icon = item.icon;
              const iconTone =
                item.tone === "sand"
                  ? "bg-[#f7f0e4] text-[#a47a39]"
                  : item.tone === "sage"
                    ? "bg-[#edf3ed] text-[#66866b]"
                    : item.tone === "olive"
                      ? "bg-[#eff1e8] text-[#78834e]"
                      : "bg-[#eaf2eb] text-[#315c43]";

              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[#e7ece5] bg-white p-5 shadow-[0_3px_14px_rgba(31,55,38,0.035)]"
                >
                  <div className="flex items-start justify-between">
                    <p className="text-[11px] font-semibold text-[#829084]">{item.label}</p>
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconTone}`}>
                      <Icon size={17} />
                    </div>
                  </div>
                  <p className="mt-4 text-[25px] font-extrabold tracking-tight text-[#263d2e]">
                    {item.value}
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-[#9aa49a]">{item.note}</p>
                </div>
              );
            })}
          </div>

          {/* Revenue and lead channels */}
          <div className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
            <Panel>
              <SectionHeading
                eyebrow="Financial overview"
                title="Revenue vs expenses"
                description="Monthly financial performance across the reporting period."
                action={
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#dce9dd] bg-[#f0f6f0] px-3 py-1.5 text-[10px] font-bold text-[#47714f]">
                    <TrendingUp size={12} />
                    Monthly trend
                  </span>
                }
              />
              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.monthlyData || []} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revenueFillGreen" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#477653" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#477653" stopOpacity={0.01} />
                      </linearGradient>
                      <linearGradient id="expenseFillSand" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#c9a66b" stopOpacity={0.16} />
                        <stop offset="95%" stopColor="#c9a66b" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#edf1eb" strokeDasharray="3 5" vertical={false} />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#89958b", fontSize: 10 }}
                      dy={8}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#89958b", fontSize: 10 }}
                      tickFormatter={compactMoney}
                      width={55}
                    />
                    <Tooltip
                      formatter={(value, name) => [money(Number(value)), name === "revenue" ? "Revenue" : "Expenses"]}
                      contentStyle={{
                        border: "1px solid #e5ece4",
                        borderRadius: "12px",
                        boxShadow: "0 8px 24px rgba(31,55,38,0.08)",
                        fontSize: "11px",
                      }}
                    />
                    <Legend
                      iconType="circle"
                      iconSize={7}
                      wrapperStyle={{ fontSize: "11px", paddingTop: "12px", color: "#718174" }}
                      formatter={(value) => value === "revenue" ? "Revenue" : "Expenses"}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#315c43"
                      strokeWidth={2.5}
                      fill="url(#revenueFillGreen)"
                      activeDot={{ r: 5, strokeWidth: 0 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="expenses"
                      stroke="#c49a5a"
                      strokeWidth={2}
                      fill="url(#expenseFillSand)"
                      activeDot={{ r: 4, strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel className="flex flex-col">
              <SectionHeading
                eyebrow="Acquisition"
                title="Lead source channels"
                description="Where your leads are coming from."
              />
              <div className="min-h-[230px] flex-1">
                {data?.leadSources?.length ? (
                  <ResponsiveContainer width="100%" height={230}>
                    <PieChart>
                      <Pie
                        data={data.leadSources}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="48%"
                        innerRadius={57}
                        outerRadius={83}
                        paddingAngle={3}
                        stroke="white"
                        strokeWidth={3}
                      >
                        {data.leadSources.map((item, index) => (
                          <Cell key={`${item.name}-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          border: "1px solid #e5ece4",
                          borderRadius: "12px",
                          fontSize: "11px",
                        }}
                      />
                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                        iconSize={7}
                        formatter={(value) => (
                          <span className="text-[10px] font-medium text-[#718174]">{value}</span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-[230px] items-center justify-center text-xs text-[#9aa49a]">
                    No lead source data available
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#edf1eb] pt-4 text-xs">
                <span className="text-[#89958b]">Leading channel</span>
                <span className="font-bold text-[#315c43]">{topLeadSource}</span>
              </div>
            </Panel>
          </div>

          {/* Funnel and leaderboard */}
          <div className="grid gap-5 xl:grid-cols-2">
            <Panel>
              <SectionHeading
                eyebrow="Sales pipeline"
                title="Conversion funnel"
                description="Track prospects as they progress through your sales stages."
              />
              {data?.funnel?.length ? (
                <div className="space-y-5 pt-1">
                  {data.funnel.map((item, index) => {
                    const maxCount = Math.max(data.funnel[0]?.count || 0, 1);
                    const pct = Math.min(100, Math.round((item.count / maxCount) * 100));
                    return (
                      <div key={item.stage}>
                        <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f0f4ef] text-[10px] font-bold text-[#56745c]">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className="font-semibold text-[#405548]">{item.stage}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-[#304638]">{item.count.toLocaleString("en-IN")}</span>
                            <span className="ml-1.5 text-[10px] text-[#9aa49a]">{pct}%</span>
                          </div>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-[#edf1eb]">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.max(pct, item.count > 0 ? 3 : 0)}%`,
                              backgroundColor: CHART_COLORS[index % CHART_COLORS.length],
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="py-12 text-center text-xs text-[#9aa49a]">No funnel data available</p>
              )}
            </Panel>

            <Panel>
              <SectionHeading
                eyebrow="Team performance"
                title="Sales leaderboard"
                description="Team members ranked by won deal revenue."
                action={<Award size={21} className="text-[#bd9658]" />}
              />
              {data?.repLeaderboard?.length ? (
                <div className="divide-y divide-[#edf1eb]">
                  {data.repLeaderboard.map((rep, index) => (
                    <div key={rep.id} className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${index === 0
                            ? "bg-[#f5ecd9] text-[#9b7334]"
                            : index === 1
                              ? "bg-[#edf0ed] text-[#68766b]"
                              : "bg-[#f4eee7] text-[#98704b]"
                            }`}
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#344b39]">{rep.name}</p>
                          <p className="mt-0.5 truncate text-[10px] text-[#929d93]">
                            {rep.department || "Sales"} · {rep.wonDealsCount} won · {rep.winRate}% win rate
                          </p>
                        </div>
                      </div>
                      <p className="shrink-0 text-xs font-extrabold text-[#315c43]">
                        {money(rep.wonRevenue)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-12 text-center text-xs text-[#9aa49a]">No team performance data available</p>
              )}
            </Panel>
          </div>

          {/* Top customers */}
          {Boolean(data?.topCustomers?.length) && (
            <Panel>
              <SectionHeading
                eyebrow="Customer portfolio"
                title="Top customers"
                description="Customers ranked by total business value."
                action={
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#829384]">
                    <Building2 size={13} />
                    Highest value accounts
                  </span>
                }
              />
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left">
                  <thead>
                    <tr className="border-b border-[#edf1eb] text-[10px] font-bold uppercase tracking-wider text-[#94a094]">
                      <th className="pb-3 pr-4">Customer</th>
                      <th className="pb-3 pr-4">Company</th>
                      <th className="pb-3 pr-4">Location</th>
                      <th className="pb-3 text-right">Total value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f3ef]">
                    {data?.topCustomers?.map((customer) => (
                      <tr key={customer.id} className="text-xs">
                        <td className="py-3 pr-4 font-bold text-[#3c5141]">{customer.name}</td>
                        <td className="py-3 pr-4 text-[#78867a]">{customer.company || "—"}</td>
                        <td className="py-3 pr-4 text-[#78867a]">{customer.city || "—"}</td>
                        <td className="py-3 text-right font-bold text-[#315c43]">{money(customer.totalValue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}

          {/* Summary footer */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#dfe9df] bg-[#edf4ed] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold text-[#365640]">Your sales overview</p>
              <p className="mt-1 text-[10px] text-[#7d907f]">
                A snapshot of your current customer and opportunity activity.
              </p>
            </div>
            <div className="flex flex-wrap gap-5">
              <div>
                <p className="text-[10px] text-[#829384]">Total leads</p>
                <p className="mt-0.5 text-sm font-extrabold text-[#315c43]">
                  {(data?.summary.totalLeads || 0).toLocaleString("en-IN")}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#829384]">Total deals</p>
                <p className="mt-0.5 text-sm font-extrabold text-[#315c43]">
                  {(data?.summary.totalDeals || 0).toLocaleString("en-IN")}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#829384]">Customers</p>
                <p className="mt-0.5 text-sm font-extrabold text-[#315c43]">
                  {(data?.summary.totalCustomers || 0).toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
