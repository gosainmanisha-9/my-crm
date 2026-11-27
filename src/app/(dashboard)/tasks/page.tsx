
"use client";

import { useState, useEffect } from "react";
import {
  CheckSquare,
  Plus,
  Calendar,
  AlertCircle,
  Clock,
  User,
  Building,
  CheckCircle2,
  Circle,
  Edit2,
  Trash2,
  X,
  Filter,
  ListTodo,
  CheckCheck,
  AlertTriangle,
  ClipboardList,
  ArrowRight,
} from "lucide-react";

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  assignedToId: number | null;
  assignedTo?: { id: number; name: string; email: string } | null;
  customerId: number | null;
  customer?: { id: number; name: string; company: string | null } | null;
  leadId: number | null;
  lead?: { id: number; name: string } | null;
}

interface Employee {
  id: number;
  name: string;
}

interface Customer {
  id: number;
  name: string;
}

const initialForm = {
  title: "",
  description: "",
  priority: "MEDIUM",
  status: "PENDING",
  dueDate: "",
  assignedToId: "",
  customerId: "",
};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-[#dfe8e0] bg-[#fbfcfa] px-3.5 py-2.5 text-sm text-[#254438] outline-none transition placeholder:text-[#a1afa5] focus:border-[#56866c] focus:bg-white focus:ring-3 focus:ring-[#315f4d]/10";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  const [metrics, setMetrics] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    urgentOrHigh: 0,
  });

  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<
    "all" | "today" | "upcoming" | "completed"
  >("all");

  const [priorityFilter, setPriorityFilter] = useState("ALL");

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const [formData, setFormData] = useState<any>({ ...initialForm });
  const [saving, setSaving] = useState(false);

  const fetchTasks = async () => {
    try {
      let url = `/api/tasks?filter=${activeTab}`;

      if (priorityFilter !== "ALL") {
        url += `&priority=${priorityFilter}`;
      }

      const res = await fetch(url);

      if (res.ok) {
        const json = await res.json();
        setTasks(json.tasks);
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
      const [eRes, cRes] = await Promise.all([
        fetch("/api/employees"),
        fetch("/api/customers"),
      ]);

      if (eRes.ok) {
        const eJson = await eRes.json();
        setEmployees(eJson.employees);
      }

      if (cRes.ok) {
        const cJson = await cRes.json();
        setCustomers(cJson.customers);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchTasks();
  }, [activeTab, priorityFilter]);

  useEffect(() => {
    fetchRelated();
  }, []);

  const handleToggleComplete = async (task: Task) => {
    const nextStatus =
      task.status === "COMPLETED" ? "PENDING" : "COMPLETED";

    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) fetchTasks();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsAddOpen(false);
        resetForm();
        fetchTasks();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;

    setSaving(true);

    try {
      const res = await fetch(`/api/tasks/${selectedTask.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsEditOpen(false);
        setSelectedTask(null);
        resetForm();
        fetchTasks();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async (id: number) => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
      });

      if (res.ok) fetchTasks();
    } catch (e) {
      console.error(e);
    }
  };

  const openEdit = (task: Task) => {
    setSelectedTask(task);

    setFormData({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().slice(0, 10)
        : "",
      assignedToId: task.assignedToId
        ? String(task.assignedToId)
        : "",
      customerId: task.customerId
        ? String(task.customerId)
        : "",
    });

    setIsEditOpen(true);
  };

  const resetForm = () => setFormData({ ...initialForm });

  const closeModal = () => {
    setIsAddOpen(false);
    setIsEditOpen(false);
    setSelectedTask(null);
    resetForm();
  };

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case "URGENT":
        return "border-rose-200 bg-rose-50 text-rose-700";
      case "HIGH":
        return "border-amber-200 bg-amber-50 text-amber-700";
      case "MEDIUM":
        return "border-[#d8e6d9] bg-[#edf4ef] text-[#47785d]";
      default:
        return "border-slate-200 bg-slate-100 text-slate-600";
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-[#eaf4ed] text-[#39845f]";
      case "IN_PROGRESS":
        return "bg-sky-50 text-sky-700";
      default:
        return "bg-amber-50 text-amber-700";
    }
  };

  const isDueToday = (d: string | null) => {
    if (!d) return false;

    return (
      new Date(d).toDateString() === new Date().toDateString()
    );
  };

  const isOverdue = (d: string | null, status: string) => {
    if (!d || status === "COMPLETED") return false;

    const due = new Date(d);
    const today = new Date();

    due.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    return due < today;
  };

  const tabs = [
    { id: "all", label: "All Tasks", icon: ClipboardList },
    { id: "today", label: "Due Today", icon: Calendar },
    { id: "upcoming", label: "Upcoming", icon: Clock },
    { id: "completed", label: "Completed", icon: CheckCheck },
  ] as const;

  const completedPercent =
    metrics.total > 0
      ? Math.round((metrics.completed / metrics.total) * 100)
      : 0;

  return (
    <div className="min-h-screen space-y-6 bg-[#f7f9f6] pb-8 text-[#254438]">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#668675]">
            <CheckSquare size={14} />
            <span>Workspace</span>
            <span className="text-[#b0beb4]">/</span>
            <span>Tasks</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#183b2f] sm:text-3xl">
            Tasks & Action Items
          </h1>

          <p className="mt-1 text-sm text-[#84958a]">
            Organize work, manage priorities and stay on top of deadlines.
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
          Create Task
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-[#e2eae2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf4ef] text-[#315f4d]">
              <ListTodo size={21} />
            </div>
            <span className="rounded-full bg-[#edf4ef] px-2.5 py-1 text-[10px] font-bold text-[#47785d]">
              OVERVIEW
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-[#89998e]">
            Total Tasks
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#214534]">
            {metrics.total}
          </h2>
          <p className="mt-1 text-[11px] text-[#9aa89e]">
            Tasks in your workspace
          </p>
        </div>

        <div className="rounded-2xl border border-[#e2eae2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f8f2e8] text-[#aa8343]">
              <Clock size={21} />
            </div>
            <span className="rounded-full bg-[#f8f2e8] px-2.5 py-1 text-[10px] font-bold text-[#98763d]">
              PENDING
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-[#89998e]">
            Pending Tasks
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#98763d]">
            {metrics.pending}
          </h2>
          <p className="mt-1 text-[11px] text-[#9aa89e]">
            Waiting to be completed
          </p>
        </div>

        <div className="rounded-2xl border border-[#e2eae2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle size={21} />
            </div>
            <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-600">
              PRIORITY
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-[#89998e]">
            Urgent / High Priority
          </p>
          <h2 className="mt-1 text-2xl font-bold text-rose-600">
            {metrics.urgentOrHigh}
          </h2>
          <p className="mt-1 text-[11px] text-[#9aa89e]">
            Tasks needing attention
          </p>
        </div>

        <div className="rounded-2xl border border-[#e2eae2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf4ed] text-[#39845f]">
              <CheckCircle2 size={21} />
            </div>
            <span className="rounded-full bg-[#eaf4ed] px-2.5 py-1 text-[10px] font-bold text-[#39845f]">
              COMPLETED
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-[#89998e]">
            Completed Tasks
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#286044]">
            {metrics.completed}
          </h2>
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#edf1eb]">
              <div
                className="h-full rounded-full bg-[#6d9a78]"
                style={{ width: `${completedPercent}%` }}
              />
            </div>
            <span className="text-[10px] font-bold text-[#6d9077]">
              {completedPercent}%
            </span>
          </div>
        </div>
      </div>

      {/* Task Management Toolbar */}
      <div className="rounded-2xl border border-[#e2eae2] bg-white p-4 shadow-sm">
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">

          <div>
            <h2 className="text-base font-bold text-[#214534]">
              Task Management
            </h2>
            <p className="mt-1 text-xs text-[#89998e]">
              Manage and track your daily activities.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

            {/* Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-[#f3f6f2] p-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      activeTab === tab.id
                        ? "bg-[#315f4d] text-white shadow-sm"
                        : "text-[#728579] hover:bg-white hover:text-[#315f4d]"
                    }`}
                  >
                    <Icon size={13} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Priority Filter */}
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#819388]">
                <Filter size={14} />
                Priority
              </span>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="rounded-xl border border-[#dfe8e0] bg-[#fbfcfa] px-3 py-2 text-xs font-semibold text-[#476653] outline-none focus:border-[#56866c]"
              >
                <option value="ALL">All Priorities</option>
                <option value="URGENT">Urgent</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Task List Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#214534]">
            {tabs.find((tab) => tab.id === activeTab)?.label}
          </h2>
          <p className="mt-1 text-xs text-[#89998e]">
            {tasks.length} tasks displayed
          </p>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">

        {loading && (
          <div className="rounded-2xl border border-[#e2eae2] bg-white py-12 text-center text-sm text-[#819388]">
            Loading tasks...
          </div>
        )}

        {!loading && tasks.map((task) => {
          const isCompleted = task.status === "COMPLETED";
          const overdue = isOverdue(task.dueDate, task.status);
          const dueToday = isDueToday(task.dueDate);

          return (
            <div
              key={task.id}
              className={`group rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5 ${
                isCompleted
                  ? "border-[#e2eae2] bg-[#fbfcfa]"
                  : overdue
                  ? "border-rose-200"
                  : "border-[#e2eae2] hover:border-[#c4d8c7]"
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">

                {/* Completion Button */}
                <button
                  onClick={() => handleToggleComplete(task)}
                  title={isCompleted ? "Mark as pending" : "Mark as completed"}
                  className="mt-0.5 shrink-0 transition hover:scale-105"
                >
                  {isCompleted ? (
                    <CheckCircle2
                      size={23}
                      className="text-[#39845f]"
                    />
                  ) : (
                    <Circle
                      size={23}
                      className="text-[#b1c0b3] hover:text-[#315f4d]"
                    />
                  )}
                </button>

                {/* Task Details */}
                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`text-sm font-bold ${
                        isCompleted
                          ? "text-[#9aa89e] line-through"
                          : "text-[#254638]"
                      }`}
                    >
                      {task.title}
                    </h3>

                    <span
                      className={`rounded-lg border px-2 py-1 text-[10px] font-bold ${getPriorityStyle(
                        task.priority
                      )}`}
                    >
                      {task.priority}
                    </span>

                    <span
                      className={`rounded-lg px-2 py-1 text-[10px] font-bold ${getStatusStyle(
                        task.status
                      )}`}
                    >
                      {task.status.replace("_", " ")}
                    </span>

                    {overdue && (
                      <span className="flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-600">
                        <AlertCircle size={11} />
                        Overdue
                      </span>
                    )}

                    {dueToday && !isCompleted && (
                      <span className="flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                        <Clock size={11} />
                        Due Today
                      </span>
                    )}
                  </div>

                  {task.description && (
                    <p className="mt-2 max-w-3xl text-xs leading-relaxed text-[#89998e]">
                      {task.description}
                    </p>
                  )}

                  {/* Task Metadata */}
                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">

                    {task.customer && (
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#718579]">
                        <Building size={13} className="text-[#8ba092]" />
                        {task.customer.name}
                      </span>
                    )}

                    {task.assignedTo && (
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#718579]">
                        <User size={13} className="text-[#8ba092]" />
                        {task.assignedTo.name}
                      </span>
                    )}

                    {task.lead && (
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#718579]">
                        <ArrowRight size={13} className="text-[#8ba092]" />
                        {task.lead.name}
                      </span>
                    )}

                    {task.dueDate && (
                      <span className={`flex items-center gap-1.5 text-[11px] font-medium ${
                        overdue ? "text-rose-600" : "text-[#718579]"
                      }`}>
                        <Calendar size={13} />
                        {new Date(task.dueDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center justify-end gap-1 border-t border-[#edf1eb] pt-3 sm:border-0 sm:pt-0">
                  <button
                    onClick={() => openEdit(task)}
                    title="Edit task"
                    className="rounded-xl p-2.5 text-[#819388] transition hover:bg-[#edf4ef] hover:text-[#315f4d]"
                  >
                    <Edit2 size={15} />
                  </button>

                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    title="Delete task"
                    className="rounded-xl p-2.5 text-[#a2aaa3] transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {!loading && tasks.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#d5e1d5] bg-white py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf4ef] text-[#668b70]">
              <CheckSquare size={26} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-[#365847]">
              No tasks found
            </h3>

            <p className="mx-auto mt-1 max-w-sm text-xs text-[#91a096]">
              There are no tasks matching your current filters. Create a new
              task or try changing the selected filters.
            </p>

            <button
              onClick={() => {
                resetForm();
                setIsAddOpen(true);
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#315f4d] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#264d3d]"
            >
              <Plus size={14} />
              Create New Task
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Task Modal */}
      {(isAddOpen || isEditOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14291f]/50 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#e1e9e1] bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e8eee7] bg-white px-6 py-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#73917d]">
                  <CheckSquare size={15} />
                  Task Management
                </div>

                <h3 className="mt-1 text-lg font-bold text-[#214534]">
                  {isAddOpen ? "Create New Task" : "Edit Task"}
                </h3>

                <p className="mt-0.5 text-xs text-[#94a197]">
                  Add task details, assign ownership and set a deadline.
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
              onSubmit={isAddOpen ? handleCreateTask : handleUpdateTask}
              className="space-y-4 px-6 py-5"
            >
              <div>
                <label className="text-xs font-semibold text-[#476653]">
                  Task Title <span className="text-rose-500">*</span>
                </label>

                <input
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="e.g. Follow up with customer"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#476653]">
                  Description & Context
                </label>

                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  placeholder="Add task instructions, meeting notes or details..."
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#476653]">
                    Priority
                  </label>

                  <select
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        priority: e.target.value,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="URGENT">Urgent</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#476653]">
                    Status
                  </label>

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
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#476653]">
                    Due Date
                  </label>

                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        dueDate: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#476653]">
                    Assigned To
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
                  Customer Account
                </label>

                <select
                  value={formData.customerId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      customerId: e.target.value,
                    })
                  }
                  className={inputClass}
                >
                  <option value="">None / Internal Task</option>

                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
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
                      {isAddOpen ? "Create Task" : "Save Changes"}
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
