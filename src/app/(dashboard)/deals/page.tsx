
"use client";

import { useState, useEffect } from "react";
import {
  Handshake,
  Plus,
  Calendar,
  Building2,
  Edit2,
  Trash2,
  X,
  TrendingUp,
  Percent,
  IndianRupee,
  Target,
  Users,
  ArrowUpRight,
  BriefcaseBusiness,
} from "lucide-react";

interface Deal {
  id: number;
  title: string;
  value: number;
  stage: string;
  probability: number;
  expectedCloseDate: string | null;
  customerId: number | null;
  customer?: { id: number; name: string; company: string | null } | null;
  assignedToId: number | null;
  assignedTo?: { id: number; name: string; email: string } | null;
  notes: string | null;
}

interface Customer {
  id: number;
  name: string;
  company: string | null;
}

interface Employee {
  id: number;
  name: string;
}

const STAGES = [
  { key: "PROSPECT", label: "Prospecting", dot: "bg-slate-400", light: "bg-slate-100 text-slate-600" },
  { key: "QUALIFIED", label: "Qualified", dot: "bg-sky-500", light: "bg-sky-50 text-sky-700" },
  { key: "PROPOSAL", label: "Proposal", dot: "bg-violet-500", light: "bg-violet-50 text-violet-700" },
  { key: "NEGOTIATION", label: "Negotiation", dot: "bg-amber-500", light: "bg-amber-50 text-amber-700" },
  { key: "WON", label: "Closed Won", dot: "bg-[#39845f]", light: "bg-[#eaf4ed] text-[#286044]" },
  { key: "LOST", label: "Closed Lost", dot: "bg-rose-500", light: "bg-rose-50 text-rose-700" },
];

const initialForm = {
  title: "",
  value: 0,
  stage: "PROSPECT",
  probability: 20,
  expectedCloseDate: "",
  customerId: "",
  assignedToId: "",
  notes: "",
};

const formatCurrency = (value: number) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

const formatLakhs = (value: number) =>
  `₹${(Number(value || 0) / 100000).toFixed(1)}L`;

const inputClass =
  "mt-1.5 w-full rounded-xl border border-[#dfe8e0] bg-[#fbfcfa] px-3.5 py-2.5 text-sm text-[#254438] outline-none transition placeholder:text-[#a1afa5] focus:border-[#56866c] focus:bg-white focus:ring-3 focus:ring-[#315f4d]/10";

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [metrics, setMetrics] = useState({
    totalPipeline: 0,
    wonValue: 0,
    winRate: 0,
    dealCount: 0,
  });
  const [loading, setLoading] = useState(true);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);

  const [formData, setFormData] = useState<any>(initialForm);
  const [saving, setSaving] = useState(false);

  const fetchDeals = async () => {
    try {
      const res = await fetch("/api/deals");
      if (res.ok) {
        const json = await res.json();
        setDeals(json.deals);
        setMetrics(json.metrics);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchRelated = async () => {
    try {
      const [cRes, eRes] = await Promise.all([
        fetch("/api/customers"),
        fetch("/api/employees"),
      ]);

      if (cRes.ok) {
        const cJson = await cRes.json();
        setCustomers(cJson.customers);
      }

      if (eRes.ok) {
        const eJson = await eRes.json();
        setEmployees(eJson.employees);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchDeals();
    fetchRelated();
  }, []);

  const handleStageChange = async (dealId: number, nextStage: string) => {
    try {
      const res = await fetch(`/api/deals/${dealId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: nextStage }),
      });

      if (res.ok) fetchDeals();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch("/api/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsAddOpen(false);
        resetForm();
        fetchDeals();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeal) return;

    setSaving(true);

    try {
      const res = await fetch(`/api/deals/${selectedDeal.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsEditOpen(false);
        setSelectedDeal(null);
        resetForm();
        fetchDeals();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDeal = async (id: number) => {
    if (!confirm("Are you sure you want to delete this deal?")) return;

    try {
      const res = await fetch(`/api/deals/${id}`, { method: "DELETE" });
      if (res.ok) fetchDeals();
    } catch (e) {
      console.error(e);
    }
  };

  const openEdit = (deal: Deal) => {
    setSelectedDeal(deal);

    setFormData({
      title: deal.title,
      value: deal.value,
      stage: deal.stage,
      probability: deal.probability,
      expectedCloseDate: deal.expectedCloseDate
        ? new Date(deal.expectedCloseDate).toISOString().slice(0, 10)
        : "",
      customerId: deal.customerId ? String(deal.customerId) : "",
      assignedToId: deal.assignedToId ? String(deal.assignedToId) : "",
      notes: deal.notes || "",
    });

    setIsEditOpen(true);
  };

  const resetForm = () => setFormData({ ...initialForm });

  const closeModal = () => {
    setIsAddOpen(false);
    setIsEditOpen(false);
    setSelectedDeal(null);
    resetForm();
  };

  const wonDeals = deals.filter((deal) => deal.stage === "WON").length;
  const activeDeals = deals.filter(
    (deal) => !["WON", "LOST"].includes(deal.stage)
  ).length;

  return (
    <div className="min-h-screen space-y-6 bg-[#f7f9f6] pb-8 text-[#254438]">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#668675]">
            <BriefcaseBusiness size={14} />
            <span>Sales Management</span>
            <span className="text-[#b0beb4]">/</span>
            <span>Deals</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#183b2f] sm:text-3xl">
            Deals & Pipeline
          </h1>

          <p className="mt-1 text-sm text-[#84958a]">
            Track opportunities, manage sales stages and grow your revenue.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setIsAddOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#315f4d] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#315f4d]/15 transition hover:-translate-y-0.5 hover:bg-[#264d3d]"
        >
          <Plus size={17} />
          Create Deal
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-[#e2eae2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf4ef] text-[#315f4d]">
              <TrendingUp size={21} />
            </div>
            <span className="rounded-full bg-[#edf4ef] px-2.5 py-1 text-[10px] font-bold text-[#47785d]">
              PIPELINE
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-[#89998e]">
            Active Pipeline Value
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#214534]">
            {formatLakhs(metrics.totalPipeline)}
          </h2>
          <p className="mt-1 text-[11px] text-[#9aa89e]">
            Total active opportunity value
          </p>
        </div>

        <div className="rounded-2xl border border-[#e2eae2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf4ed] text-[#39845f]">
              <IndianRupee size={21} />
            </div>
            <span className="rounded-full bg-[#eaf4ed] px-2.5 py-1 text-[10px] font-bold text-[#39845f]">
              REVENUE
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-[#89998e]">
            Closed Won Revenue
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#286044]">
            {formatLakhs(metrics.wonValue)}
          </h2>
          <p className="mt-1 text-[11px] text-[#9aa89e]">
            Successfully closed deals
          </p>
        </div>

        <div className="rounded-2xl border border-[#e2eae2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f1f0e8] text-[#8b7945]">
              <Percent size={21} />
            </div>
            <span className="rounded-full bg-[#f5f2e9] px-2.5 py-1 text-[10px] font-bold text-[#917b3f]">
              PERFORMANCE
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-[#89998e]">
            Win Rate
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#214534]">
            {metrics.winRate}%
          </h2>
          <p className="mt-1 text-[11px] text-[#9aa89e]">
            Deal conversion performance
          </p>
        </div>

        <div className="rounded-2xl border border-[#e2eae2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf1f6] text-[#54718c]">
              <Handshake size={21} />
            </div>
            <span className="rounded-full bg-[#edf1f6] px-2.5 py-1 text-[10px] font-bold text-[#54718c]">
              OVERVIEW
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-[#89998e]">
            Total Pipeline Deals
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#214534]">
            {metrics.dealCount}
          </h2>
          <p className="mt-1 text-[11px] text-[#9aa89e]">
            {activeDeals} active · {wonDeals} won
          </p>
        </div>
      </div>

      {/* Pipeline Heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-lg font-bold text-[#214534]">
            Sales Pipeline
          </h2>
          <p className="mt-1 text-xs text-[#89998e]">
            View and manage your deals across every sales stage.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#e2eae2] bg-white px-3.5 py-2 text-xs text-[#718579] shadow-sm">
          <Target size={15} className="text-[#56866c]" />
          <span>{deals.length} opportunities tracked</span>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {STAGES.map((stage) => {
          const stageDeals = deals.filter((d) => d.stage === stage.key);
          const stageTotal = stageDeals.reduce((sum, d) => sum + Number(d.value || 0), 0);

          return (
            <div
              key={stage.key}
              className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#e1e9e1] bg-[#f0f4ef] p-3"
            >
              {/* Stage Header */}
              <div className="mb-3 rounded-xl border border-[#e5ebe4] bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${stage.dot}`} />
                    <h3 className="truncate text-[11px] font-bold uppercase tracking-wide text-[#365847]">
                      {stage.label}
                    </h3>
                  </div>

                  <span className="flex h-6 min-w-6 items-center justify-center rounded-lg bg-[#edf4ef] px-1.5 text-[11px] font-bold text-[#315f4d]">
                    {stageDeals.length}
                  </span>
                </div>

                <p className="mt-2 text-sm font-bold text-[#315f4d]">
                  {formatLakhs(stageTotal)}
                </p>
                <p className="text-[10px] text-[#9aa89e]">Stage value</p>
              </div>

              {/* Deal Cards */}
              <div className="max-h-[650px] flex-1 space-y-3 overflow-y-auto pr-0.5">
                {stageDeals.map((deal) => (
                  <div
                    key={deal.id}
                    className="group rounded-xl border border-[#e1e9e1] bg-white p-3.5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#b9d0bd] hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold leading-relaxed text-[#254638]">
                        {deal.title}
                      </h4>
                      <span className={`h-2 w-2 shrink-0 rounded-full ${stage.dot}`} />
                    </div>

                    <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#91a096]">
                      <Building2 size={12} className="shrink-0" />
                      <span className="truncate">
                        {deal.customer?.name || "Direct Client"}
                      </span>
                    </div>

                    <div className="mt-3 rounded-lg bg-[#f5f8f4] p-2.5">
                      <p className="text-[10px] font-medium text-[#91a096]">
                        Deal value
                      </p>
                      <p className="mt-0.5 text-base font-bold text-[#315f4d]">
                        {formatCurrency(deal.value)}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-medium text-[#91a096]">
                        Win probability
                      </span>
                      <span className="rounded-lg bg-[#edf4ef] px-2 py-1 text-[10px] font-bold text-[#47785d]">
                        {deal.probability}%
                      </span>
                    </div>

                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#edf1eb]">
                      <div
                        className="h-full rounded-full bg-[#6d9a78] transition-all"
                        style={{
                          width: `${Math.min(100, Math.max(0, Number(deal.probability) || 0))}%`,
                        }}
                      />
                    </div>

                    {deal.expectedCloseDate && (
                      <p className="mt-3 flex items-center gap-1.5 text-[10px] text-[#89998e]">
                        <Calendar size={11} />
                        Close: {new Date(deal.expectedCloseDate).toLocaleDateString("en-IN")}
                      </p>
                    )}

                    {deal.assignedTo && (
                      <p className="mt-2 flex items-center gap-1.5 truncate text-[10px] text-[#89998e]">
                        <Users size={11} />
                        {deal.assignedTo.name}
                      </p>
                    )}

                    <div className="mt-3 border-t border-[#edf1eb] pt-3">
                      <select
                        value={deal.stage}
                        onChange={(e) => handleStageChange(deal.id, e.target.value)}
                        className="w-full rounded-lg border border-[#e1e9e1] bg-[#f8faf7] px-2 py-2 text-[10px] font-semibold text-[#476653] outline-none transition focus:border-[#6c9478]"
                      >
                        {STAGES.map((s) => (
                          <option key={s.key} value={s.key}>
                            {s.label}
                          </option>
                        ))}
                      </select>

                      <div className="mt-2 flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEdit(deal)}
                          title="Edit deal"
                          className="rounded-lg p-2 text-[#819388] transition hover:bg-[#edf4ef] hover:text-[#315f4d]"
                        >
                          <Edit2 size={14} />
                        </button>

                        <button
                          onClick={() => handleDeleteDeal(deal.id)}
                          title="Delete deal"
                          className="rounded-lg p-2 text-[#a2aaa3] transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {stageDeals.length === 0 && (
                  <div className="flex min-h-28 flex-col items-center justify-center rounded-xl border border-dashed border-[#d5e1d5] bg-white/60 px-3 text-center">
                    <Handshake size={20} className="mb-2 text-[#b2c3b4]" />
                    <p className="text-[11px] font-semibold text-[#829589]">
                      No deals yet
                    </p>
                    <p className="mt-1 text-[10px] text-[#a1afa5]">
                      Deals will appear here
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Loading / Empty state */}
      {loading && (
        <div className="rounded-2xl border border-[#e2eae2] bg-white py-10 text-center text-sm text-[#819388]">
          Loading sales pipeline...
        </div>
      )}

      {!loading && deals.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#d5e1d5] bg-white py-8 text-center">
          <Handshake size={28} className="mx-auto text-[#9bb3a0]" />
          <p className="mt-3 text-sm font-semibold text-[#365847]">
            No deals found
          </p>
          <p className="mt-1 text-xs text-[#91a096]">
            Create your first deal to start tracking your sales pipeline.
          </p>
          <button
            onClick={() => {
              resetForm();
              setIsAddOpen(true);
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#315f4d] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#264d3d]"
          >
            <Plus size={14} />
            Create your first deal
          </button>
        </div>
      )}

      {/* Add / Edit Deal Modal */}
      {(isAddOpen || isEditOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14291f]/50 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#e1e9e1] bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e8eee7] bg-white px-6 py-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#73917d]">
                  <Handshake size={15} />
                  Sales Management
                </div>
                <h3 className="mt-1 text-lg font-bold text-[#214534]">
                  {isAddOpen ? "Create New Deal" : "Edit Deal"}
                </h3>
                <p className="mt-0.5 text-xs text-[#94a197]">
                  Add opportunity details and manage its sales progress.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-xl bg-[#f2f6f1] p-2 text-[#718579] transition hover:bg-[#e8eee7] hover:text-[#315f4d]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={isAddOpen ? handleCreateDeal : handleUpdateDeal}
              className="space-y-4 px-6 py-5"
            >
              <div>
                <label className="text-xs font-semibold text-[#476653]">
                  Deal Title <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="e.g. Cloud ERP Enterprise Rollout"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#476653]">
                    Deal Value (₹) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.value}
                    onChange={(e) =>
                      setFormData({ ...formData, value: e.target.value })
                    }
                    placeholder="350000"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#476653]">
                    Sales Stage
                  </label>
                  <select
                    value={formData.stage}
                    onChange={(e) =>
                      setFormData({ ...formData, stage: e.target.value })
                    }
                    className={inputClass}
                  >
                    {STAGES.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#476653]">
                    Win Probability (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.probability}
                    onChange={(e) =>
                      setFormData({ ...formData, probability: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#476653]">
                    Expected Close Date
                  </label>
                  <input
                    type="date"
                    value={formData.expectedCloseDate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        expectedCloseDate: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#476653]">
                    Customer Account
                  </label>
                  <select
                    value={formData.customerId}
                    onChange={(e) =>
                      setFormData({ ...formData, customerId: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="">No direct customer</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.company || "Individual"})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#476653]">
                    Deal Owner / Rep
                  </label>
                  <select
                    value={formData.assignedToId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        assignedToId: e.target.value,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="">Unassigned</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#476653]">
                  Notes & Milestones
                </label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  placeholder="Key milestones, pricing terms, SLA clauses..."
                  className={inputClass}
                />
              </div>

              {/* Form Actions */}
              <div className="flex flex-col-reverse justify-end gap-2 border-t border-[#edf1eb] pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-[#dfe8e0] px-5 py-2.5 text-xs font-semibold text-[#668071] transition hover:bg-[#f5f8f4]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#315f4d] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#264d3d] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    "Saving..."
                  ) : (
                    <>
                      <Plus size={14} />
                      {isAddOpen ? "Create Deal" : "Save Changes"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
