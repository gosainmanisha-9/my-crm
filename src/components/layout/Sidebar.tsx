
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Target,
  Handshake,
  CheckSquare,
  UserRoundCog,
  ChartNoAxesCombined,
  Settings,
  X,
  Sparkles,
  ChevronRight,
  Terminal,
  Activity,
} from "lucide-react";

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const navSections = [
  {
    title: "Workspace",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { name: "Analytics & Reports", href: "/reports", icon: ChartNoAxesCombined },
    ],
  },
  {
    title: "Customer Management",
    items: [
      { name: "Customers", href: "/customers", icon: Users },
      { name: "Leads", href: "/leads", icon: Target },
      { name: "Deals & Funnel", href: "/deals", icon: Handshake },
    ],
  },
  {
    title: "Team & Operations",
    items: [
      { name: "Tasks & Actions", href: "/tasks", icon: CheckSquare },
      { name: "Team Organization", href: "/employees", icon: UserRoundCog },
    ],
  },
  {
    title: "Preferences",
    items: [
      { name: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export default function Sidebar({
  mobileOpen,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-[#e8ece7] bg-[#fbfcfa] text-[#34443a] shadow-xl shadow-slate-900/5 transition-transform duration-300 ease-in-out lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        {/* Brand */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-[#edf0eb] px-5">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="group flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#214b37] text-white shadow-md shadow-[#214b37]/15 transition-transform group-hover:scale-105">
              <Sparkles size={19} strokeWidth={2.2} />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[17px] font-extrabold tracking-tight text-[#203b2d]">
                  MyCRM
                </span>
                <span className="rounded-md bg-[#e9f1eb] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#37694c]">
                  PRO
                </span>
              </div>

              <p className="mt-0.5 text-[11px] font-medium text-[#89958b]">
                Enterprise Workspace
              </p>
            </div>
          </Link>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#89958b] transition hover:bg-[#edf2ed] hover:text-[#214b37] lg:hidden"
            aria-label="Close Sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Workspace Switcher */}
        <div className="px-4 pt-5">
          <div className="flex items-center gap-3 rounded-xl border border-[#e9eee8] bg-white px-3 py-3 shadow-sm shadow-slate-900/[0.02]">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf3ed] text-[#37694c]">
              <Activity size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium text-[#929d93]">
                Current workspace
              </p>
              <p className="truncate text-xs font-bold text-[#304638]">
                My Organization
              </p>
            </div>

            <ChevronRight size={15} className="text-[#9aa69b]" />
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
          {navSections.map((section) => (
            <div key={section.title}>
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.13em] text-[#9aa59a]">
                {section.title}
              </p>

              <nav className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  const active =
                    pathname === item.href ||
                    (item.href !== "/dashboard" &&
                      pathname.startsWith(item.href + "/"));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-3 text-[12px] font-semibold transition-all duration-200 ${active
                          ? "bg-[#eaf1eb] text-[#214b37]"
                          : "text-[#78857a] hover:bg-[#f0f4ef] hover:text-[#304e3b]"
                        }`}
                    >
                      {active && (
                        <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#37694c]" />
                      )}

                      <Icon
                        size={17}
                        strokeWidth={active ? 2.3 : 1.8}
                        className={`shrink-0 transition-colors ${active
                            ? "text-[#37694c]"
                            : "text-[#98a398] group-hover:text-[#37694c]"
                          }`}
                      />

                      <span className="flex-1">{item.name}</span>

                      {active && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#37694c]" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Bottom Section */}
        <div className="shrink-0 border-t border-[#e9eee8] p-4">
          {/* Database Status */}
          <div className="rounded-xl border border-[#e5ece5] bg-white p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                  <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
                </span>

                <span className="text-[11px] font-bold text-[#405548]">
                  MySQL Database
                </span>
              </div>

              <span className="rounded-md bg-[#eaf4ec] px-2 py-1 text-[9px] font-bold text-[#39734e]">
                ONLINE
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#f0f2ee] pt-3">
              <span className="flex items-center gap-1.5 text-[10px] font-medium text-[#99a399]">
                <Terminal size={12} />
                Version 2.4
              </span>

              <kbd className="rounded-md border border-[#e8ece7] bg-[#f7f9f6] px-2 py-1 text-[10px] font-semibold text-[#718073]">
                /
              </kbd>
            </div>
          </div>

          <p className="mt-4 text-center text-[10px] font-medium text-[#a5aea5]">
            © 2026 MyCRM. All rights reserved.
          </p>
        </div>
      </aside>
    </>
  );
}
