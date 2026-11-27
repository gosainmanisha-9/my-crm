
"use client";

import { useState, useEffect } from "react";
import {
  Target,
  Search,
  Plus,
  LayoutGrid,
  List,
  UserCheck,
  Phone,
  Mail,
  Building,
  Edit2,
  Trash2,
  X,
  IndianRupee,
  Users,
  Wallet,
  UserPlus,
  ChevronRight,
  BriefcaseBusiness,
  CalendarDays,
  ArrowRight,
  CheckCircle2,
  Globe,
  Filter,
} from "lucide-react";

interface Lead {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  source: string;
  status: string;
  value: number;
  notes: string | null;
  assignedToId: number | null;
  assignedTo?: { id: number; name: string; email: string } | null;
  createdAt: string;
}

interface Employee {
  id: number;
  name: string;
  email: string;
}

const STAGES = [
  {
    key: "NEW",
    label: "New Prospects",
    shortLabel: "New",
    accent: "bg-[#829b82]",
    dot: "bg-[#829b82]",
    color: "text-[#527653]",
    soft: "bg-[#edf4eb]",
    border: "border-[#dce8da]",
  },
  {
    key: "CONTACTED",
    label: "In Contact",
    shortLabel: "Contacted",
    accent: "bg-[#b39a5d]",
    dot: "bg-[#b39a5d]",
    color: "text-[#92783e]",
    soft: "bg-[#f7f3e8]",
    border: "border-[#eee5cb]",
  },
  {
    key: "QUALIFIED",
    label: "Qualified",
    shortLabel: "Qualified",
    accent: "bg-[#82916b]",
    dot: "bg-[#82916b]",
    color: "text-[#687b4e]",
    soft: "bg-[#f0f3e9]",
    border: "border-[#dfe7d3]",
  },
  {
    key: "PROPOSAL",
    label: "Proposal Sent",
    shortLabel: "Proposal",
    accent: "bg-[#708b79]",
    dot: "bg-[#708b79]",
    color: "text-[#52725b]",
    soft: "bg-[#edf3ee]",
    border: "border-[#dce8df]",
  },
  {
    key: "CONVERTED",
    label: "Converted",
    shortLabel: "Converted",
    accent: "bg-[#477b54]",
    dot: "bg-[#477b54]",
    color: "text-[#397447]",
    soft: "bg-[#eaf4eb]",
    border: "border-[#c8dfca]",
  },
];

const initialFormData = {
  name: "",
  email: "",
  phone: "",
  company: "",
  source: "Website",
  status: "NEW",
  value: 0,
  notes: "",
  assignedToId: "",
};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-[#e2e9e2] bg-[#f8faf7] px-3.5 py-2.5 text-sm text-[#263c2d] outline-none transition placeholder:text-[#a0ada2] focus:border-[#64866a] focus:bg-white focus:ring-2 focus:ring-[#64866a]/10";

const labelClass = "text-xs font-semibold text-[#526656]";

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  accent,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: any;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-[#e6ece5] bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#cbdacb] hover:shadow-lg hover:shadow-[#304b35]/5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-[#7b8b7d]">{title}</p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#263c2d]">
            {value}
          </h3>
          <p className="mt-1.5 text-[11px] text-[#91a092]">
            {description}
          </p>
        </div>

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
          <Icon size={19} />
        </div>
      </div>
    </div>
  );
}

function StageBadge({ status }: { status: string }) {
  const stage = STAGES.find((item) => item.key === status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold ${stage
        ? `${stage.soft} ${stage.color} ${stage.border}`
        : "border-[#e5e7e5] bg-[#f3f4f3] text-[#7b847c]"
        }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${stage?.dot || "bg-gray-400"}`} />
      {status}
    </span>
  );
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    contacted: 0,
    qualified: 0,
    converted: 0,
  });

  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const [formData, setFormData] = useState<any>(initialFormData);
  const [saving, setSaving] = useState(false);
  const [convertingId, setConvertingId] = useState<number | null>(null);

  const fetchLeads = async () => {
    try {
      let url = `/api/leads?search=${encodeURIComponent(search)}`;

      if (sourceFilter !== "ALL") {
        url += `&source=${encodeURIComponent(sourceFilter)}`;
      }

      if (statusFilter !== "ALL") {
        url += `&status=${encodeURIComponent(statusFilter)}`;
      }

      const res = await fetch(url);

      if (res.ok) {
        const json = await res.json();
        setLeads(json.leads);
        setStats(json.stats);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await fetch("/api/employees");

      if (res.ok) {
        const json = await res.json();
        setEmployees(json.employees);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchLeads();
    fetchEmployees();
  }, [search, sourceFilter, statusFilter]);

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsAddOpen(false);
        resetForm();
        fetchLeads();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateLead = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedLead) return;

    setSaving(true);

    try {
      const res = await fetch(`/api/leads/${selectedLead.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsEditOpen(false);
        setSelectedLead(null);
        resetForm();
        fetchLeads();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatusMove = async (
    leadId: number,
    nextStatus: string
  ) => {
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) fetchLeads();
    } catch (e) {
      console.error(e);
    }
  };

  const handleConvertToCustomer = async (leadId: number) => {
    if (
      !confirm(
        "Convert this Lead into an active Customer and create an initial deal?"
      )
    ) {
      return;
    }

    setConvertingId(leadId);

    try {
      const res = await fetch(`/api/leads/${leadId}/convert`, {
        method: "POST",
      });

      if (res.ok) fetchLeads();
    } catch (e) {
      console.error(e);
    } finally {
      setConvertingId(null);
    }
  };

  const handleDeleteLead = async (leadId: number) => {
    if (!confirm("Are you sure you want to delete this lead?")) return;

    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: "DELETE",
      });

      if (res.ok) fetchLeads();
    } catch (e) {
      console.error(e);
    }
  };

  const openEdit = (lead: Lead) => {
    setSelectedLead(lead);

    setFormData({
      name: lead.name,
      email: lead.email || "",
      phone: lead.phone || "",
      company: lead.company || "",
      source: lead.source,
      status: lead.status,
      value: lead.value,
      notes: lead.notes || "",
      assignedToId: lead.assignedToId
        ? String(lead.assignedToId)
        : "",
    });

    setIsEditOpen(true);
  };

  const resetForm = () => {
    setFormData({ ...initialFormData });
  };

  const totalLeadValue = leads.reduce(
    (acc, lead) => acc + Number(lead.value || 0),
    0
  );

  const formatCurrency = (value: number) =>
    `₹${Number(value || 0).toLocaleString("en-IN")}`;

  return (
    <div className="min-h-screen space-y-6 bg-[#f7f9f6] pb-10 text-[#263c2d]">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#819482]">
            <Target size={14} />
            <span>CRM MANAGEMENT</span>
            <ChevronRight size={13} />
            <span className="text-[#4c7053]">Leads</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#263c2d] sm:text-3xl">
            Leads Pipeline
          </h1>

          <p className="mt-1 text-sm text-[#879589]">
            Track prospects, manage opportunities, and grow your customer base.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View switcher */}
          <div className="flex items-center rounded-xl border border-[#e1e9df] bg-white p-1 shadow-sm">
            <button
              onClick={() => setViewMode("kanban")}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${viewMode === "kanban"
                ? "bg-[#315b3a] text-white shadow-sm"
                : "text-[#728474] hover:bg-[#f2f6f0]"
                }`}
            >
              <LayoutGrid size={14} />
              Kanban
            </button>

            <button
              onClick={() => setViewMode("table")}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${viewMode === "table"
                ? "bg-[#315b3a] text-white shadow-sm"
                : "text-[#728474] hover:bg-[#f2f6f0]"
                }`}
            >
              <List size={14} />
              Table
            </button>
          </div>

          <button
            onClick={() => {
              resetForm();
              setIsAddOpen(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-[#315b3a] px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-[#315b3a]/15 transition hover:bg-[#254a2e]"
          >
            <Plus size={16} />
            Add Lead
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Leads"
          value={stats.total}
          description="All incoming prospects"
          icon={Users}
          accent="bg-[#edf4eb] text-[#527b55]"
        />

        <StatCard
          title="Qualified Leads"
          value={stats.qualified}
          description="Potential business opportunities"
          icon={Target}
          accent="bg-[#f0f3e9] text-[#84904f]"
        />

        <StatCard
          title="Converted Leads"
          value={stats.converted}
          description="Successfully acquired customers"
          icon={UserCheck}
          accent="bg-[#eaf4eb] text-[#438052]"
        />

        <StatCard
          title="Pipeline Value"
          value={`₹${(totalLeadValue / 100000).toFixed(1)}L`}
          description="Combined estimated value"
          icon={Wallet}
          accent="bg-[#edf2e9] text-[#647b4c]"
        />
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-[#e5ebe3] bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-md">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9aa99b]"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search lead name, company, email or phone..."
              className="w-full rounded-xl border border-[#e5ebe3] bg-[#f8faf7] py-2.5 pl-10 pr-4 text-sm text-[#344b38] outline-none transition placeholder:text-[#a0ada2] focus:border-[#769779] focus:bg-white focus:ring-2 focus:ring-[#769779]/10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-[#91a092]">
              <Filter size={14} />
              <span className="text-[11px] font-semibold">Filters</span>
            </div>

            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="rounded-xl border border-[#e5ebe3] bg-[#f8faf7] px-3 py-2.5 text-xs font-semibold text-[#536a56] outline-none focus:border-[#769779]"
            >
              <option value="ALL">All Sources</option>
              <option value="Website">Website</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Facebook">Facebook</option>
              <option value="Instagram">Instagram</option>
              <option value="Referral">Referral</option>
              <option value="Event">Event</option>
              <option value="Other">Other</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[#e5ebe3] bg-[#f8faf7] px-3 py-2.5 text-xs font-semibold text-[#536a56] outline-none focus:border-[#769779]"
            >
              <option value="ALL">All Stages</option>
              {STAGES.map((stage) => (
                <option key={stage.key} value={stage.key}>
                  {stage.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      {viewMode === "kanban" && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#344b38]">
                Sales Pipeline
              </h2>
              <p className="mt-0.5 text-xs text-[#91a092]">
                Track leads as they move through each stage.
              </p>
            </div>

            <span className="rounded-lg bg-[#edf4eb] px-3 py-1.5 text-[11px] font-semibold text-[#527653]">
              {leads.length} Leads
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
            {STAGES.map((stage) => {
              const columnLeads = leads.filter(
                (lead) => lead.status === stage.key
              );

              const columnTotal = columnLeads.reduce(
                (acc, lead) => acc + Number(lead.value || 0),
                0
              );

              return (
                <div
                  key={stage.key}
                  className="flex min-h-[300px] flex-col overflow-hidden rounded-2xl border border-[#e3eae1] bg-[#f0f4ee]"
                >
                  {/* Column header */}
                  <div className="border-b border-[#e0e8de] bg-white p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className={`h-2.5 w-2.5 rounded-full ${stage.dot}`} />

                        <h3 className="text-xs font-bold text-[#405844]">
                          {stage.label}
                        </h3>
                      </div>

                      <span className="flex h-6 min-w-6 items-center justify-center rounded-lg bg-[#edf4eb] px-1.5 text-[10px] font-bold text-[#527653]">
                        {columnLeads.length}
                      </span>
                    </div>

                    <p className="mt-2 text-[11px] font-medium text-[#91a092]">
                      Pipeline value: {formatCurrency(columnTotal)}
                    </p>

                    <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#edf1eb]">
                      <div
                        className={`h-full rounded-full ${stage.accent}`}
                        style={{
                          width: `${leads.length
                            ? (columnLeads.length / leads.length) * 100
                            : 0
                            }%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Lead cards */}
                  <div className="flex-1 space-y-3 overflow-y-auto p-3">
                    {loading ? (
                      <div className="py-12 text-center text-xs text-[#91a092]">
                        Loading leads...
                      </div>
                    ) : (
                      <>
                        {columnLeads.map((lead) => (
                          <div
                            key={lead.id}
                            className="group rounded-xl border border-[#e3eae1] bg-white p-3.5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#cbdacb] hover:shadow-md"
                          >
                            {/* Lead identity */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#edf4eb] text-xs font-bold text-[#527653]">
                                  {lead.name.charAt(0).toUpperCase()}
                                </div>

                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-[#344b38]">
                                    {lead.name}
                                  </p>
                                  <p className="mt-0.5 truncate text-[10px] text-[#94a095]">
                                    {lead.company || "Individual"}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Source */}
                            <div className="mt-3 flex items-center justify-between">
                              <span className="rounded-lg border border-[#e5ebe3] bg-[#f8faf7] px-2 py-1 text-[9px] font-semibold text-[#748575]">
                                {lead.source}
                              </span>

                              <span className="text-[10px] text-[#9aa69b]">
                                {lead.createdAt
                                  ? new Date(lead.createdAt).toLocaleDateString(
                                    "en-IN",
                                    {
                                      day: "2-digit",
                                      month: "short",
                                    }
                                  )
                                  : ""}
                              </span>
                            </div>

                            {/* Value */}
                            <div className="mt-3 flex items-center justify-between rounded-lg bg-[#f5f8f3] px-3 py-2">
                              <span className="text-[10px] font-medium text-[#879589]">
                                Estimated Value
                              </span>

                              <span className="text-xs font-bold text-[#47734c]">
                                {formatCurrency(lead.value)}
                              </span>
                            </div>

                            {/* Assigned employee */}
                            <div className="mt-3 flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#edf2e9] text-[9px] font-bold text-[#638067]">
                                  {lead.assignedTo?.name
                                    ?.charAt(0)
                                    .toUpperCase() || "?"}
                                </div>

                                <span className="text-[10px] font-medium text-[#819082]">
                                  {lead.assignedTo?.name
                                    ? lead.assignedTo.name.split(" ")[0]
                                    : "Unassigned"}
                                </span>
                              </div>
                            </div>

                            {/* Notes */}
                            {lead.notes && (
                              <p className="mt-3 line-clamp-2 rounded-lg border border-[#edf1eb] bg-[#fafbf9] p-2.5 text-[10px] leading-4 text-[#7e8c7f]">
                                {lead.notes}
                              </p>
                            )}

                            {/* Actions */}
                            <div className="mt-3 flex items-center justify-between border-t border-[#edf1eb] pt-2.5">
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => openEdit(lead)}
                                  className="rounded-lg p-1.5 text-[#8a9a8b] transition hover:bg-[#edf4eb] hover:text-[#47734c]"
                                  title="Edit Lead"
                                >
                                  <Edit2 size={13} />
                                </button>

                                <button
                                  onClick={() => handleDeleteLead(lead.id)}
                                  className="rounded-lg p-1.5 text-[#a1aaa1] transition hover:bg-red-50 hover:text-red-600"
                                  title="Delete Lead"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>

                              {lead.status !== "CONVERTED" ? (
                                <button
                                  onClick={() =>
                                    handleConvertToCustomer(lead.id)
                                  }
                                  disabled={convertingId === lead.id}
                                  className="flex items-center gap-1.5 rounded-lg bg-[#eaf4eb] px-2.5 py-1.5 text-[10px] font-bold text-[#397447] transition hover:bg-[#dceedd] disabled:opacity-50"
                                >
                                  {convertingId === lead.id ? (
                                    "Converting..."
                                  ) : (
                                    <>
                                      <UserCheck size={12} />
                                      Convert
                                    </>
                                  )}
                                </button>
                              ) : (
                                <span className="flex items-center gap-1 text-[10px] font-bold text-[#438052]">
                                  <CheckCircle2 size={12} />
                                  Converted
                                </span>
                              )}
                            </div>
                          </div>
                        ))}

                        {columnLeads.length === 0 && (
                          <div className="rounded-xl border border-dashed border-[#d7e2d5] bg-white/60 px-3 py-10 text-center">
                            <Target
                              size={20}
                              className="mx-auto text-[#b1c0b0]"
                            />
                            <p className="mt-2 text-[10px] font-semibold text-[#99a699]">
                              No leads in this stage
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Table View */}
      {viewMode === "table" && (
        <div className="overflow-hidden rounded-2xl border border-[#e5ebe3] bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-[#edf1eb] px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-bold text-[#314a35]">
                Leads Directory
              </h2>
              <p className="mt-0.5 text-xs text-[#94a095]">
                Manage and track all your sales prospects.
              </p>
            </div>

            <span className="w-fit rounded-lg bg-[#edf4eb] px-3 py-1.5 text-[11px] font-semibold text-[#527653]">
              {leads.length} Records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-[#f7f9f5]">
                <tr className="text-[10px] font-bold uppercase tracking-wider text-[#89978a]">
                  <th className="px-5 py-4">Lead & Company</th>
                  <th className="px-5 py-4">Contact Details</th>
                  <th className="px-5 py-4">Source</th>
                  <th className="px-5 py-4">Pipeline Stage</th>
                  <th className="px-5 py-4">Estimated Value</th>
                  <th className="px-5 py-4">Assigned To</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#edf1eb]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center">
                      <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[#dce8dc] border-t-[#47734c]" />
                      <p className="mt-3 text-xs text-[#8a9a8b]">
                        Loading leads...
                      </p>
                    </td>
                  </tr>
                ) : leads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center">
                      <Target
                        size={25}
                        className="mx-auto text-[#a3b2a3]"
                      />
                      <p className="mt-3 text-sm font-bold text-[#405844]">
                        No leads found
                      </p>
                      <p className="mt-1 text-xs text-[#91a092]">
                        Try changing your filters or add a new lead.
                      </p>
                    </td>
                  </tr>
                ) : (
                  leads.map((lead) => (
                    <tr
                      key={lead.id}
                      className="transition hover:bg-[#f8faf7]"
                    >
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf3e9] text-xs font-bold text-[#527653]">
                            {lead.name.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <p className="text-xs font-bold text-[#344b38]">
                              {lead.name}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#91a092]">
                              {lead.company || "Individual"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <p className="flex items-center gap-2 text-xs text-[#536656]">
                          <Mail size={13} className="text-[#91a392]" />
                          {lead.email || "—"}
                        </p>

                        <p className="mt-1.5 flex items-center gap-2 text-xs text-[#91a092]">
                          <Phone size={13} />
                          {lead.phone || "—"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="rounded-lg border border-[#e5ebe3] bg-[#f8faf7] px-2.5 py-1 text-[10px] font-semibold text-[#718373]">
                          {lead.source}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            handleQuickStatusMove(lead.id, e.target.value)
                          }
                          className="rounded-full border border-[#e1e9df] bg-[#f8faf7] px-3 py-1.5 text-[10px] font-bold text-[#536a56] outline-none transition focus:border-[#769779]"
                        >
                          {STAGES.map((stage) => (
                            <option key={stage.key} value={stage.key}>
                              {stage.shortLabel}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <p className="text-xs font-bold text-[#344b38]">
                          {formatCurrency(lead.value)}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f0f4ed] text-[10px] font-bold text-[#638067]">
                            {lead.assignedTo?.name
                              ?.charAt(0)
                              .toUpperCase() || "?"}
                          </div>

                          <span className="text-xs font-medium text-[#536656]">
                            {lead.assignedTo?.name || "Unassigned"}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {lead.status !== "CONVERTED" && (
                            <button
                              onClick={() =>
                                handleConvertToCustomer(lead.id)
                              }
                              disabled={convertingId === lead.id}
                              className="rounded-lg bg-[#eaf4eb] px-2.5 py-1.5 text-[10px] font-bold text-[#397447] transition hover:bg-[#dceedd] disabled:opacity-50"
                            >
                              {convertingId === lead.id
                                ? "Converting..."
                                : "Convert"}
                            </button>
                          )}

                          <button
                            onClick={() => openEdit(lead)}
                            className="rounded-lg p-2 text-[#819482] transition hover:bg-[#edf4eb] hover:text-[#47734c]"
                            title="Edit Lead"
                          >
                            <Edit2 size={14} />
                          </button>

                          <button
                            onClick={() => handleDeleteLead(lead.id)}
                            className="rounded-lg p-2 text-[#a1aaa1] transition hover:bg-red-50 hover:text-red-600"
                            title="Delete Lead"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && leads.length > 0 && (
            <div className="flex flex-col justify-between gap-2 border-t border-[#edf1eb] bg-[#fbfcfa] px-5 py-3 sm:flex-row sm:items-center">
              <p className="text-[11px] text-[#94a095]">
                Showing {leads.length} lead records
              </p>
              <p className="text-[11px] font-medium text-[#718373]">
                Total pipeline: {formatCurrency(totalLeadValue)}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Lead Modal */}
      {(isAddOpen || isEditOpen) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17291c]/45 p-3 backdrop-blur-[3px] sm:p-5"
          onClick={() => {
            setIsAddOpen(false);
            setIsEditOpen(false);
          }}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#e2eae0] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e9eee7] bg-white px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf4eb] text-[#527653]">
                  {isAddOpen ? (
                    <UserPlus size={19} />
                  ) : (
                    <Edit2 size={18} />
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#344b38]">
                    {isAddOpen ? "Add New Lead" : "Edit Lead Details"}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#94a095]">
                    {isAddOpen
                      ? "Enter prospect details to create a new lead."
                      : "Update your lead information."}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsAddOpen(false);
                  setIsEditOpen(false);
                }}
                className="rounded-lg p-2 text-[#8b9a8c] transition hover:bg-[#f1f5ef] hover:text-[#344b38]"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={
                isAddOpen ? handleCreateLead : handleUpdateLead
              }
              className="space-y-5 p-5 sm:p-7"
            >
              {/* Basic details */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Building size={15} className="text-[#648469]" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#526956]">
                    Prospect Information
                  </h4>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Lead Name *</label>
                    <input
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          name: e.target.value,
                        })
                      }
                      placeholder="e.g. Ramesh Patel"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Company Name</label>
                    <input
                      value={formData.company}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          company: e.target.value,
                        })
                      }
                      placeholder="e.g. Patel Logistics"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Email Address</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          email: e.target.value,
                        })
                      }
                      placeholder="contact@company.com"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Phone Number</label>
                    <input
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          phone: e.target.value,
                        })
                      }
                      placeholder="+91 98765 43210"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-[#edf1eb]" />

              {/* Pipeline details */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Target size={15} className="text-[#648469]" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#526956]">
                    Pipeline Information
                  </h4>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Lead Source</label>
                    <select
                      value={formData.source}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          source: e.target.value,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="Website">Website</option>
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="Facebook">Facebook</option>
                      <option value="Instagram">Instagram</option>
                      <option value="Referral">Referral</option>
                      <option value="Event">Event</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Pipeline Stage</label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          status: e.target.value,
                        })
                      }
                      className={inputClass}
                    >
                      {STAGES.map((stage) => (
                        <option key={stage.key} value={stage.key}>
                          {stage.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Estimated Value (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.value}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          value: e.target.value,
                        })
                      }
                      placeholder="120000"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Assigned Account Manager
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
                          {emp.name} ({emp.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>
                      Notes & Requirements
                    </label>
                    <textarea
                      rows={3}
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          notes: e.target.value,
                        })
                      }
                      placeholder="Customer requirements, budget, conversation history..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>
              </div>

              {/* Form actions */}
              <div className="flex flex-col-reverse gap-2 border-t border-[#edf1eb] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddOpen(false);
                    setIsEditOpen(false);
                  }}
                  className="rounded-xl border border-[#dfe8de] px-5 py-2.5 text-xs font-semibold text-[#637665] transition hover:bg-[#f5f8f3]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#315b3a] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#254a2e] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={15} />
                      {isAddOpen ? "Create Lead" : "Save Changes"}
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
