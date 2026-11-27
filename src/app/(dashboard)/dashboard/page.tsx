"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Target,
  Handshake,
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Activity,
  CalendarDays,
  X,
  Building2,
  UserRound,
  BriefcaseBusiness,
  ChevronRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DashboardData {
  stats: {
    title: string;
    value: string;
    change: string;
    positive: boolean;
    type: string;
  }[];
  chartData: { month: string; revenue: number; expenses: number }[];
  recentLeads: {
    id: number;
    name: string;
    email: string | null;
    source: string;
    status: string;
    value: number;
  }[];
  recentActivities: {
    id: number;
    title: string;
    description: string;
    type: string;
    createdAt: string;
  }[];
  counts: {
    customers: number;
    leads: number;
    employees: number;
    pendingTasks: number;
    wonRevenue: number;
    pipelineRevenue: number;
  };
}

type ModalType = "customer" | "lead" | "deal" | null;

const statConfig: Record<string, { icon: typeof Users; tone: string; iconTone: string }> = {
  customers: { icon: Users, tone: "bg-blue-50", iconTone: "text-blue-600" },
  leads: { icon: Target, tone: "bg-violet-50", iconTone: "text-violet-600" },
  pipeline: { icon: Handshake, tone: "bg-amber-50", iconTone: "text-amber-600" },
  revenue: { icon: IndianRupee, tone: "bg-emerald-50", iconTone: "text-emerald-600" },
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [modalForm, setModalForm] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      const res = await fetch("/api/dashboard");
      if (!res.ok) throw new Error("Unable to load dashboard data.");
      setData(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const openModal = (type: Exclude<ModalType, null>) => {
    setError("");
    setModalForm(
      type === "customer"
        ? { status: "ACTIVE" }
        : type === "lead"
          ? { status: "NEW", source: "Website" }
          : { stage: "PROSPECT", probability: "20" }
    );
    setModalType(type);
  };

  const handleQuickSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!modalType) return;
    setSubmitting(true);
    setError("");

    const endpoint = {
      customer: "/api/customers",
      lead: "/api/leads",
      deal: "/api/deals",
    }[modalType];

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(modalForm),
      });
      if (!res.ok) {
        const result = await res.json().catch(() => null);
        throw new Error(result?.message || "Could not create the record. Please try again.");
      }
      setModalType(null);
      setModalForm({});
      await fetchDashboardData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const formatRelativeTime = (dateStr: string) => {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const mins = Math.max(0, Math.floor(diffMs / 60000));
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const statusClass = (status: string) => {
    switch (status) {
      case "QUALIFIED":
        return "bg-violet-50 text-violet-700 ring-violet-600/15";
      case "CONTACTED":
        return "bg-blue-50 text-blue-700 ring-blue-600/15";
      case "PROPOSAL":
        return "bg-indigo-50 text-indigo-700 ring-indigo-600/15";
      case "WON":
        return "bg-emerald-50 text-emerald-700 ring-emerald-600/15";
      default:
        return "bg-amber-50 text-amber-700 ring-amber-600/15";
    }
  };

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10";

  return (
    <main className="min-h-screen space-y-6 bg-[#f3f5f4] p-4 text-[#172321] sm:p-6 lg:p-8">
      <header className="flex flex-col justify-between gap-4 border-b border-[#dce4e0] pb-5 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#71827b]">NORTHSTAR CRM / OVERVIEW</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-[#172321] sm:text-4xl">Your business, <span className="text-[#16856f]">in motion.</span></h1>
          <p className="mt-2 text-sm text-[#71827b]">A clear view of customers, opportunities and revenue.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => openModal("customer")} className="rounded-full border border-[#cbd8d2] bg-white px-4 py-2.5 text-xs font-bold text-[#31443d] transition hover:border-[#16856f]">＋ Customer</button>
          <button onClick={() => openModal("lead")} className="rounded-full border border-[#cbd8d2] bg-white px-4 py-2.5 text-xs font-bold text-[#31443d] transition hover:border-[#16856f]">＋ Lead</button>
          <button onClick={() => openModal("deal")} className="rounded-full bg-[#16856f] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-900/10 transition hover:bg-[#116b59]">＋ Create deal</button>
        </div>
      </header>

      <section className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-[#172d29] p-6 text-white sm:p-8">
          <div className="relative z-10 max-w-xl">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a9dfca]">Executive snapshot</span>
            <h2 className="mt-5 text-2xl font-bold leading-tight sm:text-3xl">Good things happen when every opportunity gets attention.</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-[#c2d4cd]">Sales velocity is up <strong className="text-[#8de0bd]">+24.8%</strong> this quarter. You currently have <strong className="text-white">{data?.counts.pendingTasks ?? 3} pending tasks</strong> to review.</p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold"><span className="rounded-lg bg-white/10 px-3 py-2">{data?.counts.customers ?? 0} customers</span><span className="rounded-lg bg-white/10 px-3 py-2">{data?.counts.leads ?? 0} leads</span><span className="rounded-lg bg-white/10 px-3 py-2">{data?.counts.employees ?? 0} team members</span></div>
          </div>
          <div className="pointer-events-none absolute -right-12 -top-16 h-72 w-72 rounded-full border-[42px] border-[#54b99a]/10" />
          <div className="pointer-events-none absolute -bottom-28 right-24 h-64 w-64 rounded-full bg-[#16856f]/30 blur-3xl" />
        </div>
        <div className="flex flex-col justify-between rounded-[1.75rem] border border-[#dce4e0] bg-[#e4eee9] p-6">
          <div><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#16856f]"><TrendingUp size={21} /></div><p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-[#71827b]">Pipeline value</p><p className="mt-2 text-3xl font-black tracking-tight">₹{Number(data?.counts.pipelineRevenue ?? 0).toLocaleString("en-IN")}</p><p className="mt-2 text-xs text-[#71827b]">Potential revenue across active opportunities</p></div>
          <Link href="/reports" className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-[#16856f] hover:text-[#105c4d]">Explore performance <ArrowUpRight size={15} /></Link>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(data?.stats ?? []).map((stat, index) => {
          const config = statConfig[stat.type] ?? statConfig.revenue;
          const Icon = config.icon;
          const accents = ["#16856f", "#d18a36", "#4779a8", "#8068a9"];
          return <article key={stat.title} className="group rounded-2xl border border-[#dce4e0] bg-white p-5 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-[#203d32]/5">
            <div className="flex items-center justify-between"><span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#82918b]">{stat.title}</span><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f1f5f2]" style={{ color: accents[index % accents.length] }}><Icon size={19} /></span></div>
            <div className="mt-5 flex items-end justify-between gap-2"><p className="text-3xl font-black tracking-tight text-[#172321]">{loading ? "—" : stat.value}</p><span className={`mb-1 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${stat.positive ? "bg-[#e4f4ec] text-[#16856f]" : "bg-rose-50 text-rose-600"}`}>{stat.positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{stat.change}</span></div>
            <div className="mt-4 h-1 overflow-hidden rounded-full bg-[#edf1ee]"><div className="h-full rounded-full" style={{ width: `${Math.min(100, 38 + index * 13)}%`, backgroundColor: accents[index % accents.length] }} /></div>
          </article>;
        })}
        {!loading && !data?.stats?.length && <div className="col-span-full rounded-2xl border border-dashed border-[#cbd8d2] bg-white p-8 text-center text-sm text-[#71827b]">No performance data available yet.</div>}
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]">
        <article className="min-w-0 rounded-[1.6rem] border border-[#dce4e0] bg-white p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#16856f]">Financial pulse</p><h2 className="mt-1 text-xl font-black text-[#172321]">Revenue & expenses</h2><p className="mt-1 text-xs text-[#82918b]">Monthly business performance · FY 2026</p></div><div className="flex gap-4 pt-2 text-[10px] font-bold text-[#71827b]"><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-[#16856f]" /> Revenue</span><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-[#e5b36c]" /> Expenses</span></div></div>
          <div className="h-[290px] w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data?.chartData ?? []} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><defs><linearGradient id="altRevenue" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#16856f" stopOpacity={0.25} /><stop offset="100%" stopColor="#16856f" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid stroke="#edf1ee" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#82918b", fontSize: 11 }} dy={9} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#82918b", fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} /><Tooltip formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")}`, "Amount"]} contentStyle={{ borderRadius: 14, border: "1px solid #dce4e0", fontSize: 12 }} /><Area type="monotone" dataKey="revenue" stroke="#16856f" strokeWidth={3} fill="url(#altRevenue)" /><Area type="monotone" dataKey="expenses" stroke="#e5b36c" strokeWidth={2.5} fill="transparent" /></AreaChart></ResponsiveContainer></div>
        </article>
        <article className="rounded-[1.6rem] border border-[#dce4e0] bg-white p-5 sm:p-6">
          <div className="mb-6 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#16856f]">What's happening</p><h2 className="mt-1 text-xl font-black text-[#172321]">Activity stream</h2></div><span className="h-2 w-2 rounded-full bg-[#16856f] ring-4 ring-[#e4f4ec]" /></div>
          <div className="space-y-5">{data?.recentActivities?.length ? data.recentActivities.slice(0, 6).map((activity, index) => <div key={activity.id} className="flex gap-3"><div className="flex flex-col items-center"><span className={`mt-1 h-2.5 w-2.5 rounded-full ${index === 0 ? "bg-[#16856f]" : "bg-[#c5d3cc]"}`} />{index !== Math.min(data.recentActivities.length, 6) - 1 && <span className="mt-1 h-full w-px bg-[#e7eeea]" />}</div><div className="min-w-0 flex-1 pb-1"><p className="text-xs font-bold text-[#263a33]">{activity.title}</p><p className="mt-1 text-[11px] leading-5 text-[#71827b]">{activity.description}</p><p className="mt-1.5 text-[10px] font-semibold text-[#9aa8a1]">{formatRelativeTime(activity.createdAt)}</p></div></div>) : <p className="py-8 text-center text-xs text-[#82918b]">No recent activity to show.</p>}</div>
          <Link href="/reports" className="mt-4 flex items-center justify-between border-t border-[#edf1ee] pt-4 text-xs font-bold text-[#16856f]">View activity report <ArrowRight size={14} /></Link>
        </article>
      </section>

      <section className="overflow-hidden rounded-[1.6rem] border border-[#dce4e0] bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-[#e8eeea] px-5 py-5 sm:flex-row sm:items-center sm:px-6"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#16856f]">Growth opportunities</p><h2 className="mt-1 text-xl font-black text-[#172321]">Latest leads</h2><p className="mt-1 text-xs text-[#82918b]">Keep track of your newest prospects and follow-ups.</p></div><Link href="/leads" className="inline-flex items-center gap-2 self-start rounded-full bg-[#e4f4ec] px-4 py-2.5 text-xs font-bold text-[#16856f] hover:bg-[#d5ecdf]">Open leads board <ArrowUpRight size={14} /></Link></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left"><thead className="bg-[#f7f9f7] text-[10px] font-bold uppercase tracking-[0.14em] text-[#82918b]"><tr><th className="px-6 py-4">Contact</th><th className="px-6 py-4">Channel</th><th className="px-6 py-4">Stage</th><th className="px-6 py-4">Opportunity value</th><th className="px-6 py-4 text-right">Next step</th></tr></thead><tbody className="divide-y divide-[#edf1ee]">{data?.recentLeads?.length ? data.recentLeads.map((lead) => <tr key={lead.id} className="transition hover:bg-[#f8faf8]"><td className="whitespace-nowrap px-6 py-4"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e4eee9] text-xs font-black text-[#16856f]">{lead.name?.slice(0, 2).toUpperCase()}</span><span><span className="block text-xs font-bold text-[#263a33]">{lead.name}</span><span className="mt-1 block text-[11px] text-[#9aa8a1]">{lead.email || "No email provided"}</span></span></div></td><td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-[#71827b]">{lead.source}</td><td className="whitespace-nowrap px-6 py-4"><span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold ring-1 ring-inset ${statusClass(lead.status)}`}>{lead.status}</span></td><td className="whitespace-nowrap px-6 py-4 text-xs font-black text-[#263a33]">₹{Number(lead.value || 0).toLocaleString("en-IN")}</td><td className="whitespace-nowrap px-6 py-4 text-right"><Link href="/leads" className="text-xs font-bold text-[#16856f] hover:text-[#105c4d]">Review <ArrowUpRight className="ml-1 inline" size={13} /></Link></td></tr>) : <tr><td colSpan={5} className="px-6 py-12 text-center text-sm text-[#82918b]">{loading ? "Loading leads..." : "No leads found. Add your first lead to get started."}</td></tr>}</tbody></table></div>
      </section>

      {modalType && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10221d]/60 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget && !submitting) setModalType(null); }}><div className="my-8 w-full max-w-lg overflow-hidden rounded-[1.5rem] bg-white shadow-2xl"><div className="border-b border-[#e8eeea] bg-[#f7f9f7] px-6 py-5"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#16856f]">Create new record</p><h3 className="mt-1 text-xl font-black capitalize text-[#172321]">Add {modalType}</h3><p className="mt-1 text-xs text-[#82918b]">Fill in the details to add it to your workspace.</p></div><form onSubmit={handleQuickSubmit} className="space-y-4 px-6 py-5">{modalType === "customer" && <><div><label className="text-xs font-bold text-[#31443d]">Account / client name *</label><input required placeholder="e.g. Acme Corp India" className={inputClass} value={modalForm.name ?? ""} onChange={(e) => setModalForm({ ...modalForm, name: e.target.value })} /></div><div><label className="text-xs font-bold text-[#31443d]">Email address</label><input type="email" placeholder="contact@company.in" className={inputClass} value={modalForm.email ?? ""} onChange={(e) => setModalForm({ ...modalForm, email: e.target.value })} /></div><div><label className="text-xs font-bold text-[#31443d]">Initial account value (₹)</label><input type="number" min="0" placeholder="250000" className={inputClass} value={modalForm.totalValue ?? ""} onChange={(e) => setModalForm({ ...modalForm, totalValue: e.target.value })} /></div></>}{modalType === "lead" && <><div><label className="text-xs font-bold text-[#31443d]">Lead name *</label><input required placeholder="e.g. Ramesh Saxena" className={inputClass} value={modalForm.name ?? ""} onChange={(e) => setModalForm({ ...modalForm, name: e.target.value })} /></div><div><label className="text-xs font-bold text-[#31443d]">Lead source</label><select className={inputClass} value={modalForm.source ?? "Website"} onChange={(e) => setModalForm({ ...modalForm, source: e.target.value })}><option value="Website">Website</option><option value="LinkedIn">LinkedIn</option><option value="Referral">Referral</option><option value="Event">Event</option></select></div><div><label className="text-xs font-bold text-[#31443d]">Estimated value (₹)</label><input type="number" min="0" placeholder="150000" className={inputClass} value={modalForm.value ?? ""} onChange={(e) => setModalForm({ ...modalForm, value: e.target.value })} /></div></>}{modalType === "deal" && <><div><label className="text-xs font-bold text-[#31443d]">Deal title *</label><input required placeholder="e.g. Cloud ERP Software License" className={inputClass} value={modalForm.title ?? ""} onChange={(e) => setModalForm({ ...modalForm, title: e.target.value })} /></div><div><label className="text-xs font-bold text-[#31443d]">Deal value (₹) *</label><input type="number" min="0" required placeholder="450000" className={inputClass} value={modalForm.value ?? ""} onChange={(e) => setModalForm({ ...modalForm, value: e.target.value })} /></div></>}{error && <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700">{error}</p>}<div className="flex justify-end gap-2 border-t border-[#e8eeea] pt-4"><button type="button" onClick={() => setModalType(null)} disabled={submitting} className="rounded-full border border-[#dce4e0] px-5 py-2.5 text-xs font-bold text-[#71827b] hover:bg-[#f7f9f7]">Cancel</button><button type="submit" disabled={submitting} className="rounded-full bg-[#16856f] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#116b59] disabled:opacity-60">{submitting ? "Saving..." : "Create record"}</button></div></form></div></div>}
    </main>
  );
}
