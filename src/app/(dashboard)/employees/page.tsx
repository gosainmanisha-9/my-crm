
"use client";

import { useState, useEffect } from "react";
import {
  UserRoundCog,
  Plus,
  Mail,
  Phone,
  Briefcase,
  Users,
  Target,
  CheckSquare,
  Handshake,
  Edit2,
  Trash2,
  X,
  Search,
  ShieldCheck,
  UserCheck,
  Building2,
  ArrowUpRight,
  Camera,
  Filter,
} from "lucide-react";

interface Employee {
  id: number;
  name: string;
  email: string;
  role: string;
  department: string | null;
  phone: string | null;
  avatar: string | null;
  status: string;
  createdAt: string;
  _count: {
    customers: number;
    leads: number;
    tasks: number;
    deals: number;
  };
}

const inputClass =
  "mt-1.5 w-full rounded-xl border border-[#dfe8e0] bg-[#f9fbf9] px-3.5 py-2.5 text-sm text-[#183b2f] outline-none transition placeholder:text-[#a0ada4] focus:border-[#315f4d] focus:bg-white focus:ring-2 focus:ring-[#315f4d]/10";

// Helper: Resizes and optimizes profile photos to high-clarity 400x400 avatars (<100KB)
function compressImage(file: File, maxDim = 400, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new window.Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        let { width, height } = img;
        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressedBase64 = canvas.toDataURL("image/jpeg", quality);
        resolve(compressedBase64);
      };
      img.onerror = () => resolve(event.target?.result as string);
    };
    reader.onerror = () => reject(new Error("Failed to read image file"));
  });
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    managers: 0,
    salesReps: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);

  const [formData, setFormData] = useState<any>({
    name: "",
    email: "",
    password: "",
    role: "EMPLOYEE",
    department: "Sales",
    phone: "",
    avatar: "",
    status: "ACTIVE",
  });

  const [saving, setSaving] = useState(false);

  const fetchEmployees = async () => {
    try {
      const res = await fetch("/api/employees");
      if (res.ok) {
        const json = await res.json();
        setEmployees(json.employees);
        setStats(json.stats);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsAddOpen(false);
        resetForm();
        fetchEmployees();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;

    setSaving(true);

    try {
      const res = await fetch(`/api/employees/${selectedEmp.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsEditOpen(false);
        setSelectedEmp(null);
        resetForm();
        fetchEmployees();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to deactivate this team member?")) return;

    try {
      const res = await fetch(`/api/employees/${id}`, {
        method: "DELETE",
      });

      if (res.ok) fetchEmployees();
    } catch (e) {
      console.error(e);
    }
  };

  const openEdit = (emp: Employee) => {
    setSelectedEmp(emp);
    setFormData({
      name: emp.name,
      email: emp.email,
      role: emp.role,
      department: emp.department || "Sales",
      phone: emp.phone || "",
      avatar: emp.avatar || "",
      status: emp.status,
    });
    setIsEditOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "EMPLOYEE",
      department: "Sales",
      phone: "",
      avatar: "",
      status: "ACTIVE",
    });
  };

  const closeModal = () => {
    setIsAddOpen(false);
    setIsEditOpen(false);
    setSelectedEmp(null);
  };

  const getInitials = (name: string) => {
    const parts = name.split(" ");
    return parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();
  };

  const filteredEmployees = employees.filter((e) => {
    const matchesSearch =
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()) ||
      (e.department &&
        e.department.toLowerCase().includes(search.toLowerCase()));

    const matchesRole =
      roleFilter === "ALL" || e.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="min-h-screen space-y-6 bg-[#f7f9f6] pb-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#84958a]">
            <Users size={14} />
            Organization
            <span>/</span>
            <span className="text-[#315f4d]">Team Members</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#183b2f] sm:text-3xl">
            Team & Sales Organization
          </h1>

          <p className="mt-1 text-sm text-[#89998e]">
            Manage your people, departments and team performance.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setIsAddOpen(true);
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#315f4d] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#315f4d]/15 transition hover:bg-[#264d3d]"
        >
          <Plus size={17} />
          Add Team Member
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          {
            label: "Total Members",
            value: stats.total,
            icon: Users,
            note: "Registered team",
          },
          {
            label: "Active Members",
            value: stats.active,
            icon: UserCheck,
            note: "Currently active",
          },
          {
            label: "Sales Division",
            value: stats.salesReps,
            icon: Target,
            note: "Sales representatives",
          },
          {
            label: "Leadership",
            value: stats.managers,
            icon: ShieldCheck,
            note: "Team leadership",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-[#e2eae2] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#89998e]">
                    {item.label}
                  </p>
                  <h3 className="mt-2 text-3xl font-bold tracking-tight text-[#183b2f]">
                    {item.value}
                  </h3>
                </div>

                <div className="rounded-xl bg-[#edf4ef] p-3 text-[#315f4d]">
                  <Icon size={20} />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-[#84958a]">
                <ArrowUpRight size={14} className="text-[#648b73]" />
                {item.note}
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and toolbar */}
      <div className="rounded-2xl border border-[#e2eae2] bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#183b2f]">
              Team Directory
            </h2>
            <p className="mt-0.5 text-xs text-[#89998e]">
              View and manage your organization members ({filteredEmployees.length} of {employees.length})
            </p>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#91a096]"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email or department..."
              className="w-full rounded-xl border border-[#e2eae2] bg-[#f8faf8] py-2.5 pl-10 pr-4 text-sm text-[#183b2f] outline-none transition placeholder:text-[#a0ada4] focus:border-[#315f4d] focus:bg-white"
            />
          </div>
        </div>

        {/* 5-Role Filter Toolbar */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#edf1ed] pt-3">
          <span className="mr-1 flex items-center gap-1 text-xs font-semibold text-[#89998e]">
            <Filter size={13} />
            Filter Role:
          </span>
          {[
            { id: "ALL", label: "All Members" },
            { id: "ADMIN", label: "Admin" },
            { id: "MANAGER", label: "Manager" },
            { id: "EMPLOYEE", label: "Employee" },
            { id: "SUPPORT", label: "Support" },
            { id: "ANALYST", label: "Analyst" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                roleFilter === tab.id
                  ? "bg-[#315f4d] text-white shadow-sm shadow-[#315f4d]/20"
                  : "bg-[#f4f7f4] text-[#637d6e] hover:bg-[#e8f0e9] hover:text-[#183b2f]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Employee cards */}
      {loading ? (
        <div className="rounded-2xl border border-[#e2eae2] bg-white py-16 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#dfe8e0] border-t-[#315f4d]" />
          <p className="mt-3 text-sm font-medium text-[#84958a]">
            Loading team members...
          </p>
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d6e2d8] bg-white py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf4ef] text-[#315f4d]">
            <Users size={25} />
          </div>
          <h3 className="mt-4 text-base font-bold text-[#183b2f]">
            No team members found
          </h3>
          <p className="mt-1 text-sm text-[#89998e]">
            Try another search or add a new team member.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredEmployees.map((emp) => (
            <div
              key={emp.id}
              className="group flex flex-col justify-between rounded-2xl border border-[#e2eae2] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#c7d9ca] hover:shadow-lg"
            >
              <div>
                {/* Profile */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {emp.avatar ? (
                      <img
                        src={emp.avatar}
                        alt={emp.name}
                        className="h-12 w-12 shrink-0 rounded-2xl border border-[#e2eae2] object-cover shadow-sm"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#315f4d] text-sm font-bold text-white shadow-md shadow-[#315f4d]/15">
                        {getInitials(emp.name)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-[#183b2f]">
                        {emp.name}
                      </h3>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-[#89998e]">
                        <Building2 size={12} />
                        {emp.department || "General"}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-lg border px-2.5 py-1 text-[10px] font-bold ${
                      emp.role === "ADMIN"
                        ? "border-[#e6d9ed] bg-[#f6eff9] text-[#80509a]"
                        : emp.role === "MANAGER"
                          ? "border-[#d9e5dc] bg-[#edf4ef] text-[#315f4d]"
                          : emp.role === "EMPLOYEE"
                            ? "border-[#d0e6d6] bg-[#eef7f0] text-[#2e7d4d]"
                            : emp.role === "SUPPORT"
                              ? "border-[#f5e3cc] bg-[#fef6eb] text-[#b46b1c]"
                              : emp.role === "ANALYST"
                                ? "border-[#cde7f0] bg-[#eef8fb] text-[#1b7694]"
                                : "border-[#e2eae2] bg-[#f7f9f6] text-[#718177]"
                    }`}
                  >
                    {emp.role}
                  </span>
                </div>

                {/* Contact information */}
                <div className="mt-5 space-y-3 border-t border-[#edf1ed] pt-4">
                  <div className="flex min-w-0 items-center gap-2.5 text-xs text-[#718177]">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#edf4ef] text-[#648b73]">
                      <Mail size={13} />
                    </div>
                    <span className="truncate">{emp.email}</span>
                  </div>

                  {emp.phone && (
                    <div className="flex items-center gap-2.5 text-xs text-[#718177]">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#edf4ef] text-[#648b73]">
                        <Phone size={13} />
                      </div>
                      {emp.phone}
                    </div>
                  )}
                </div>

                {/* Workload statistics */}
                <div className="mt-5 grid grid-cols-4 gap-2 rounded-xl border border-[#e5ece5] bg-[#f8faf8] p-3">
                  {[
                    {
                      label: "Clients",
                      value: emp._count.customers,
                      icon: Users,
                    },
                    {
                      label: "Leads",
                      value: emp._count.leads,
                      icon: Target,
                    },
                    {
                      label: "Deals",
                      value: emp._count.deals,
                      icon: Handshake,
                    },
                    {
                      label: "Tasks",
                      value: emp._count.tasks,
                      icon: CheckSquare,
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div key={item.label} className="text-center">
                        <Icon
                          size={14}
                          className="mx-auto mb-1.5 text-[#789482]"
                        />
                        <p className="text-base font-bold text-[#214534]">
                          {item.value}
                        </p>
                        <p className="mt-0.5 text-[10px] font-medium text-[#89998e]">
                          {item.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer */}
              <div className="mt-5 flex items-center justify-between border-t border-[#edf1ed] pt-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${emp.status === "ACTIVE"
                        ? "bg-[#4d9a69]"
                        : "bg-[#aab5ac]"
                      }`}
                  />
                  <span
                    className={`text-xs font-semibold ${emp.status === "ACTIVE"
                        ? "text-[#43815a]"
                        : "text-[#89998e]"
                      }`}
                  >
                    {emp.status.replace("_", " ")}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(emp)}
                    title="Edit member"
                    className="rounded-lg p-2 text-[#89998e] transition hover:bg-[#edf4ef] hover:text-[#315f4d]"
                  >
                    <Edit2 size={15} />
                  </button>

                  {emp.role !== "ADMIN" && (
                    <button
                      onClick={() => handleDelete(emp.id)}
                      title="Deactivate member"
                      className="rounded-lg p-2 text-[#89998e] transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {(isAddOpen || isEditOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10251c]/50 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#e2eae2] bg-white shadow-2xl">

            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#edf1ed] bg-white px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf4ef] text-[#315f4d]">
                  <UserRoundCog size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#183b2f]">
                    {isAddOpen ? "Add Team Member" : "Edit Team Member"}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#89998e]">
                    {isAddOpen
                      ? "Create a new organization account"
                      : "Update member information"}
                  </p>
                </div>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-[#89998e] transition hover:bg-[#f1f5f1] hover:text-[#315f4d]"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={isAddOpen ? handleCreate : handleUpdate}
              className="space-y-5 p-6"
            >
              {/* Personal details */}
              <div>
                <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#64816e]">
                  Personal Information
                </h4>

                <div className="space-y-4">
                  {/* Avatar Upload */}
                  <div>
                    <label className="text-xs font-semibold text-[#315344]">
                      Profile Photo
                    </label>
                    <div className="mt-2 flex items-center gap-4">
                      {formData.avatar ? (
                        <img
                          src={formData.avatar}
                          alt="Preview"
                          className="h-16 w-16 shrink-0 rounded-2xl border border-[#dfe8e0] object-cover shadow-sm"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-[#dfe8e0] bg-[#f9fbf9] text-xs font-bold text-[#89998e]">
                          No Photo
                        </div>
                      )}
                      <div className="space-y-1.5">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#dfe8e0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#315f4d] shadow-sm transition hover:bg-[#edf4ef]">
                          <Camera size={14} />
                          {formData.avatar ? "Change Photo" : "Upload Photo"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                if (file.size > 10 * 1024 * 1024) {
                                  alert("Image size should be less than 10MB");
                                  return;
                                }
                                try {
                                  const optimized = await compressImage(file, 400, 0.88);
                                  setFormData((prev: any) => ({
                                    ...prev,
                                    avatar: optimized,
                                  }));
                                } catch {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    setFormData((prev: any) => ({
                                      ...prev,
                                      avatar: reader.result as string,
                                    }));
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }
                            }}
                          />
                        </label>
                        {formData.avatar && (
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev: any) => ({
                                ...prev,
                                avatar: "",
                              }))
                            }
                            className="block text-xs font-semibold text-rose-600 hover:underline"
                          >
                            Remove Photo
                          </button>
                        )}
                        <p className="text-[11px] text-[#89998e]">
                          JPG, PNG, or WebP up to 5MB (saved to database)
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#315344]">
                      Full Name *
                    </label>
                    <input
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="Enter full name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#315344]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="name@company.com"
                      className={inputClass}
                    />
                  </div>

                  {isAddOpen && (
                    <div>
                      <label className="text-xs font-semibold text-[#315344]">
                        Initial Password
                      </label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            password: e.target.value,
                          })
                        }
                        placeholder="Leave empty for default password123"
                        className={inputClass}
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-semibold text-[#315344]">
                      Phone Number
                    </label>
                    <input
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="+91 98765 43210"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-[#edf1ed]" />

              {/* Work details */}
              <div>
                <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#64816e]">
                  Work & Account Details
                </h4>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-[#315344]">
                      Role & Permissions
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) =>
                        setFormData({ ...formData, role: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="ADMIN">ADMIN — Super Admin (Full Access)</option>
                      <option value="MANAGER">MANAGER — Sales Lead / Manager</option>
                      <option value="EMPLOYEE">EMPLOYEE — Sales Representative</option>
                      <option value="SUPPORT">SUPPORT — Customer Support</option>
                      <option value="ANALYST">ANALYST — Financial & BI Analyst</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#315344]">
                      Department
                    </label>
                    <select
                      value={formData.department}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          department: e.target.value,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="Executive">Executive</option>
                      <option value="Sales">Sales</option>
                      <option value="Support">Support</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Finance">Finance</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-[#315344]">
                      Account Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="ON_LEAVE">ON LEAVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse gap-2 border-t border-[#edf1ed] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-[#dfe8e0] px-5 py-2.5 text-sm font-semibold text-[#587064] transition hover:bg-[#f7f9f6]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#315f4d] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#264d3d] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : isAddOpen
                      ? "Create Member"
                      : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
