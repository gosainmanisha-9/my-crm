
"use client";

import { useState, useEffect } from "react";
import {
  Users,
  Search,
  Plus,
  Download,
  Mail,
  Phone,
  MapPin,
  X,
  Edit2,
  Trash2,
  ExternalLink,
  IndianRupee,
  Building2,
  BriefcaseBusiness,
  UserRound,
  Wallet,
  UserPlus,
  ArrowUpRight,
  FileText,
  CalendarDays,
  ChevronRight,
} from "lucide-react";

interface Customer {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  status: string;
  industry: string | null;
  city: string | null;
  address: string | null;
  notes: string | null;
  totalValue: number;
  assignedToId: number | null;
  assignedTo?: { id: number; name: string; email: string } | null;
  _count?: { deals: number; tasks: number };
  deals?: any[];
  tasks?: any[];
  activities?: any[];
}

interface Employee {
  id: number;
  name: string;
  email: string;
}

const initialFormData = {
  name: "",
  email: "",
  phone: "",
  company: "",
  status: "ACTIVE",
  industry: "",
  city: "",
  address: "",
  notes: "",
  totalValue: 0,
  assignedToId: "",
};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-[#e2e9e2] bg-[#f8faf7] px-3.5 py-2.5 text-sm text-[#263c2d] outline-none transition placeholder:text-[#a0ada2] focus:border-[#64866a] focus:bg-white focus:ring-2 focus:ring-[#64866a]/10";

const labelClass = "text-xs font-semibold text-[#526656]";

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ACTIVE: "border-[#c8dfca] bg-[#edf6ed] text-[#397447]",
    NEW: "border-[#d6e5d8] bg-[#f1f6ef] text-[#68866b]",
    INACTIVE: "border-[#e5e7e5] bg-[#f3f4f3] text-[#7b847c]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${styles[status] || styles.INACTIVE
        }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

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
    <div className="group rounded-2xl border border-[#e6ece5] bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#cbdacb] hover:shadow-lg hover:shadow-[#304b35]/5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-[#7b8b7d]">{title}</p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#263c2d]">
            {value}
          </h3>
          <p className="mt-1.5 text-[11px] text-[#91a092]">{description}</p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}
        >
          <Icon size={19} />
        </div>
      </div>
    </div>
  );
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, new: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeCustomerDetail, setActiveCustomerDetail] =
    useState<Customer | null>(null);

  const [formData, setFormData] = useState<any>(initialFormData);
  const [saving, setSaving] = useState(false);

  const fetchCustomers = async () => {
    try {
      let url = `/api/customers?search=${encodeURIComponent(search)}`;
      if (statusFilter !== "ALL") url += `&status=${statusFilter}`;

      const res = await fetch(url);

      if (res.ok) {
        const json = await res.json();
        setCustomers(json.customers);
        setStats(json.stats);
      }
    } catch (err) {
      console.error(err);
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
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCustomers();
    fetchEmployees();
  }, [search, statusFilter]);

  const handleOpenDetail = async (id: number) => {
    try {
      const res = await fetch(`/api/customers/${id}`);

      if (res.ok) {
        const data = await res.json();
        setActiveCustomerDetail(data.customer);
        setDrawerOpen(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsAddOpen(false);
        resetForm();
        fetchCustomers();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    setSaving(true);

    try {
      const res = await fetch(`/api/customers/${selectedCustomer.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsEditOpen(false);
        setSelectedCustomer(null);
        resetForm();
        fetchCustomers();

        if (
          drawerOpen &&
          activeCustomerDetail?.id === selectedCustomer.id
        ) {
          handleOpenDetail(selectedCustomer.id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCustomer = async (id: number) => {
    if (!confirm("Are you sure you want to delete this customer?")) return;

    try {
      const res = await fetch(`/api/customers/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        if (drawerOpen && activeCustomerDetail?.id === id) {
          setDrawerOpen(false);
        }

        fetchCustomers();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openEditModal = (customer: Customer) => {
    setSelectedCustomer(customer);

    setFormData({
      name: customer.name,
      email: customer.email || "",
      phone: customer.phone || "",
      company: customer.company || "",
      status: customer.status,
      industry: customer.industry || "",
      city: customer.city || "",
      address: customer.address || "",
      notes: customer.notes || "",
      totalValue: customer.totalValue,
      assignedToId: customer.assignedToId
        ? String(customer.assignedToId)
        : "",
    });

    setIsEditOpen(true);
  };

  const resetForm = () => {
    setFormData({ ...initialFormData });
  };

  const exportCSV = () => {
    if (customers.length === 0) return;

    const headers = [
      "ID",
      "Name",
      "Company",
      "Email",
      "Phone",
      "Status",
      "City",
      "Total Value (INR)",
    ];

    const escapeCSV = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = customers.map((c) =>
      [
        c.id,
        c.name,
        c.company || "",
        c.email || "",
        c.phone || "",
        c.status,
        c.city || "",
        c.totalValue,
      ]
        .map(escapeCSV)
        .join(",")
    );

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows].join("\n");

    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute(
      "download",
      `MyCRM_Customers_${new Date().toISOString().slice(0, 10)}.csv`
    );

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalPortfolioValue = customers.reduce(
    (sum, c) => sum + Number(c.totalValue || 0),
    0
  );

  const formatCurrency = (value: number) =>
    `₹${Number(value || 0).toLocaleString("en-IN")}`;

  return (
    <div className="min-h-screen space-y-6 bg-[#f7f9f6] pb-10 text-[#263c2d]">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#819482]">
            <Users size={14} />
            <span>CRM MANAGEMENT</span>
            <ChevronRight size={13} />
            <span className="text-[#4c7053]">Customers</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#263c2d] sm:text-3xl">
            Customers
          </h1>

          <p className="mt-1 text-sm text-[#879589]">
            Manage your customer relationships and business accounts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={exportCSV}
            disabled={customers.length === 0}
            className="flex items-center gap-2 rounded-xl border border-[#dfe8de] bg-white px-4 py-2.5 text-xs font-semibold text-[#536a56] shadow-sm transition hover:border-[#a9c1aa] hover:bg-[#f3f7f1] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={15} />
            Export CSV
          </button>

          <button
            onClick={() => {
              resetForm();
              setIsAddOpen(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-[#315b3a] px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-[#315b3a]/15 transition hover:bg-[#254a2e]"
          >
            <Plus size={16} />
            Add Customer
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Accounts"
          value={stats.total}
          description="All registered customers"
          icon={Users}
          accent="bg-[#edf4eb] text-[#527b55]"
        />

        <StatCard
          title="Active Clients"
          value={stats.active}
          description="Currently active accounts"
          icon={UserRound}
          accent="bg-[#eaf4eb] text-[#438052]"
        />

        <StatCard
          title="New Customers"
          value={stats.new}
          description="Recently onboarded accounts"
          icon={UserPlus}
          accent="bg-[#f0f3e9] text-[#84904f]"
        />

        <StatCard
          title="Portfolio Value"
          value={`₹${(totalPortfolioValue / 100000).toFixed(1)}L`}
          description="Combined customer value"
          icon={Wallet}
          accent="bg-[#edf2e9] text-[#647b4c]"
        />
      </div>

      {/* Search and filters */}
      <div className="rounded-2xl border border-[#e5ebe3] bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9aa99b]"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, company, email or city..."
              className="w-full rounded-xl border border-[#e5ebe3] bg-[#f8faf7] py-2.5 pl-10 pr-4 text-sm text-[#344b38] outline-none transition placeholder:text-[#a0ada2] focus:border-[#769779] focus:bg-white focus:ring-2 focus:ring-[#769779]/10"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {["ALL", "ACTIVE", "NEW", "INACTIVE"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition ${statusFilter === status
                  ? "bg-[#315b3a] text-white shadow-sm"
                  : "bg-[#f3f6f1] text-[#758477] hover:bg-[#eaf1e8] hover:text-[#315b3a]"
                  }`}
              >
                {status === "ALL" ? "All Customers" : status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Customers table */}
      <div className="overflow-hidden rounded-2xl border border-[#e5ebe3] bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-[#edf1eb] px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-bold text-[#314a35]">
              Customer Directory
            </h2>
            <p className="mt-0.5 text-xs text-[#94a095]">
              View and manage your customer accounts
            </p>
          </div>

          <span className="w-fit rounded-lg bg-[#edf4eb] px-3 py-1.5 text-[11px] font-semibold text-[#527b55]">
            {customers.length} Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-[#f7f9f5]">
              <tr className="text-[10px] font-bold uppercase tracking-wider text-[#89978a]">
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Contact Details</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Account Manager</th>
                <th className="px-5 py-4">Portfolio Value</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#edf1eb]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[#dce8dc] border-t-[#47734c]" />
                    <p className="mt-3 text-xs font-medium text-[#8a9a8b]">
                      Loading customers...
                    </p>
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf4eb] text-[#628166]">
                      <Users size={22} />
                    </div>
                    <p className="mt-3 text-sm font-bold text-[#405844]">
                      No customers found
                    </p>
                    <p className="mt-1 text-xs text-[#91a092]">
                      Try changing your search or add a new customer.
                    </p>
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr
                    key={c.id}
                    className="group transition hover:bg-[#f8faf7]"
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <button
                        onClick={() => handleOpenDetail(c.id)}
                        className="flex items-center gap-3 text-left"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf3e9] text-sm font-bold text-[#527653] transition group-hover:bg-[#dfeadd]">
                          {c.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="text-sm font-bold text-[#344b38] transition group-hover:text-[#47734c]">
                            {c.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#91a092]">
                            {c.company || "Direct Account"}
                          </p>
                        </div>
                      </button>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-2 text-xs text-[#536656]">
                        <Mail size={13} className="text-[#91a392]" />
                        {c.email || "—"}
                      </div>
                      <div className="mt-1.5 flex items-center gap-2 text-xs text-[#91a092]">
                        <Phone size={13} />
                        {c.phone || "—"}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#526656]">
                        <MapPin size={13} className="text-[#91a392]" />
                        {c.city || "—"}
                      </p>
                      <p className="mt-1 pl-5 text-[11px] text-[#9aa69b]">
                        {c.industry || "General Commercial"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <StatusBadge status={c.status} />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f0f4ed] text-[10px] font-bold text-[#638067]">
                          {c.assignedTo?.name?.charAt(0).toUpperCase() || "—"}
                        </div>
                        <span className="text-xs font-medium text-[#536656]">
                          {c.assignedTo?.name || "Unassigned"}
                        </span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="text-sm font-bold text-[#344b38]">
                        {formatCurrency(c.totalValue)}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenDetail(c.id)}
                          className="rounded-lg p-2 text-[#819482] transition hover:bg-[#edf4eb] hover:text-[#47734c]"
                          title="View Profile"
                        >
                          <ExternalLink size={15} />
                        </button>

                        <button
                          onClick={() => openEditModal(c)}
                          className="rounded-lg p-2 text-[#819482] transition hover:bg-[#edf4eb] hover:text-[#47734c]"
                          title="Edit Customer"
                        >
                          <Edit2 size={15} />
                        </button>

                        <button
                          onClick={() => handleDeleteCustomer(c.id)}
                          className="rounded-lg p-2 text-[#a1aaa1] transition hover:bg-red-50 hover:text-red-600"
                          title="Delete Customer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && customers.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t border-[#edf1eb] bg-[#fbfcfa] px-5 py-3 sm:flex-row sm:items-center">
            <p className="text-[11px] text-[#94a095]">
              Showing {customers.length} customer records
            </p>
            <p className="text-[11px] font-medium text-[#718373]">
              Total value: {formatCurrency(totalPortfolioValue)}
            </p>
          </div>
        )}
      </div>

      {/* Customer detail drawer */}
      {drawerOpen && activeCustomerDetail && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#17291c]/45 backdrop-blur-[3px]"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="h-full w-full max-w-xl overflow-y-auto border-l border-[#e3ebe1] bg-[#fbfcfa] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer header */}
            <div className="sticky top-0 z-10 border-b border-[#e7ede5] bg-white/95 px-6 py-5 backdrop-blur sm:px-8">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf4eb] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#527653]">
                    <Building2 size={12} />
                    Customer Profile
                  </span>

                  <h2 className="mt-3 text-xl font-bold text-[#2d4432]">
                    {activeCustomerDetail.name}
                  </h2>

                  <p className="mt-1 text-xs text-[#91a092]">
                    {activeCustomerDetail.company || "Direct Account"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(activeCustomerDetail)}
                    className="rounded-xl border border-[#e1e9df] p-2.5 text-[#68816b] transition hover:bg-[#edf4eb]"
                    title="Edit Customer"
                  >
                    <Edit2 size={16} />
                  </button>

                  <button
                    onClick={() => setDrawerOpen(false)}
                    className="rounded-xl border border-[#e1e9df] p-2.5 text-[#879589] transition hover:bg-[#f1f4ef] hover:text-[#344b38]"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              {/* Summary */}
              <div className="rounded-2xl bg-[#315b3a] p-5 text-white shadow-lg shadow-[#315b3a]/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-white/65">
                      Total Portfolio Value
                    </p>
                    <h3 className="mt-2 text-2xl font-bold">
                      {formatCurrency(activeCustomerDetail.totalValue)}
                    </h3>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                    <Wallet size={22} />
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4">
                  <span className="text-xs text-white/70">Account Status</span>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold text-white">
                    {activeCustomerDetail.status}
                  </span>
                </div>
              </div>

              {/* Account information */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#e5ebe3] bg-white p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#92a092]">
                    Location
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#405844]">
                    {activeCustomerDetail.city || "—"}
                  </p>
                </div>

                <div className="rounded-xl border border-[#e5ebe3] bg-white p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#92a092]">
                    Account Manager
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#405844]">
                    {activeCustomerDetail.assignedTo?.name || "Unassigned"}
                  </p>
                </div>
              </div>

              {/* Contact information */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#edf4eb] text-[#527653]">
                    <UserRound size={15} />
                  </div>
                  <h3 className="text-sm font-bold text-[#344b38]">
                    Contact Information
                  </h3>
                </div>

                <div className="space-y-3 rounded-2xl border border-[#e5ebe3] bg-white p-4">
                  {[
                    {
                      icon: Mail,
                      label: "Email Address",
                      value:
                        activeCustomerDetail.email || "No email provided",
                    },
                    {
                      icon: Phone,
                      label: "Phone Number",
                      value:
                        activeCustomerDetail.phone || "No phone provided",
                    },
                    {
                      icon: MapPin,
                      label: "Address",
                      value:
                        activeCustomerDetail.address || "No address recorded",
                    },
                    {
                      icon: BriefcaseBusiness,
                      label: "Industry",
                      value: activeCustomerDetail.industry || "Not specified",
                    },
                  ].map((item) => (
                    <div key={item.label} className="flex gap-3">
                      <div className="mt-0.5 text-[#8ca18e]">
                        <item.icon size={15} />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-[#9aa69b]">
                          {item.label}
                        </p>
                        <p className="mt-0.5 break-words text-xs font-medium text-[#526656]">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Notes */}
              {activeCustomerDetail.notes && (
                <section>
                  <div className="mb-3 flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f2f3e9] text-[#858a54]">
                      <FileText size={15} />
                    </div>
                    <h3 className="text-sm font-bold text-[#344b38]">
                      Internal Notes
                    </h3>
                  </div>

                  <div className="rounded-2xl border border-[#e7e8d8] bg-[#f8f8ef] p-4 text-xs leading-6 text-[#68704d]">
                    {activeCustomerDetail.notes}
                  </div>
                </section>
              )}

              {/* Deals */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#edf4eb] text-[#527653]">
                      <BriefcaseBusiness size={15} />
                    </div>
                    <h3 className="text-sm font-bold text-[#344b38]">
                      Associated Deals
                    </h3>
                  </div>

                  <span className="rounded-lg bg-[#edf4eb] px-2.5 py-1 text-[10px] font-bold text-[#527653]">
                    {activeCustomerDetail.deals?.length || 0} Deals
                  </span>
                </div>

                <div className="space-y-2">
                  {activeCustomerDetail.deals &&
                    activeCustomerDetail.deals.length > 0 ? (
                    activeCustomerDetail.deals.map((d: any) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#e5ebe3] bg-white p-4"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#405844]">
                            {d.title}
                          </p>
                          <p className="mt-1 text-[10px] text-[#91a092]">
                            Stage: {d.stage}
                          </p>
                        </div>

                        <p className="whitespace-nowrap text-sm font-bold text-[#47734c]">
                          {formatCurrency(d.value)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-xl border border-dashed border-[#dce6da] bg-white p-6 text-center">
                      <BriefcaseBusiness
                        size={22}
                        className="mx-auto text-[#a3b2a3]"
                      />
                      <p className="mt-2 text-xs font-medium text-[#91a092]">
                        No deals recorded for this customer.
                      </p>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit modal */}
      {(isAddOpen || isEditOpen) && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#17291c]/45 p-3 backdrop-blur-[3px] sm:p-5"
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
                  {isAddOpen ? <UserPlus size={19} /> : <Edit2 size={18} />}
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#344b38]">
                    {isAddOpen ? "Add New Customer" : "Edit Customer"}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#94a095]">
                    {isAddOpen
                      ? "Enter the details to create a customer account."
                      : "Update customer account information."}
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
                isAddOpen ? handleCreateCustomer : handleUpdateCustomer
              }
              className="space-y-5 p-5 sm:p-7"
            >
              {/* Basic details */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Building2 size={15} className="text-[#648469]" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#526956]">
                    Basic Information
                  </h4>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Account / Client Name *
                    </label>
                    <input
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          name: e.target.value,
                        })
                      }
                      placeholder="e.g. Reliance Retail"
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
                      placeholder="e.g. Reliance Group"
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
                      placeholder="+91 98765 00000"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-[#edf1eb]" />

              {/* Account details */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Wallet size={15} className="text-[#648469]" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#526956]">
                    Account Details
                  </h4>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Account Status</label>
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
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="NEW">NEW</option>
                      <option value="INACTIVE">INACTIVE</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Portfolio Value (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.totalValue}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          totalValue: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>City</label>
                    <input
                      value={formData.city}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          city: e.target.value,
                        })
                      }
                      placeholder="Mumbai / Bengaluru"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Industry / Sector</label>
                    <input
                      value={formData.industry}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          industry: e.target.value,
                        })
                      }
                      placeholder="FinTech, E-Commerce, Retail"
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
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
                    <label className={labelClass}>Business Address</label>
                    <input
                      value={formData.address}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          address: e.target.value,
                        })
                      }
                      placeholder="Street / Business Park"
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>
                      Notes & Contract Terms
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
                      placeholder="Key deliverables, commercial terms, renewal milestones..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>
              </div>

              {/* Modal actions */}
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
                      {isAddOpen ? "Create Customer" : "Update Customer"}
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
