
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  User,
  Settings,
  X,
  Users,
  Target,
  Handshake,
  CheckSquare,
  Plus,
  Command,
  ArrowUpRight,
} from "lucide-react";

interface HeaderProps {
  onMenuClick: () => void;
}

interface SearchResults {
  customers: { id: number; name: string; company: string | null; status: string }[];
  leads: { id: number; name: string; company: string | null; status: string; value: number }[];
  deals: { id: number; title: string; stage: string; value: number }[];
  tasks: { id: number; title: string; status: string; priority: string }[];
}

interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: string;
  department?: string | null;
  avatar?: string | null;
}

const notifications = [
  {
    id: 1,
    title: "Deal Won: Reliance Digital",
    desc: "₹6,80,000 corporate agreement finalized.",
    time: "12m ago",
    read: false,
  },
  {
    id: 2,
    title: "New Inbound Lead",
    desc: "Rahul Sharma registered via Website inquiry.",
    time: "42m ago",
    read: false,
  },
  {
    id: 3,
    title: "Task Approaching Due Date",
    desc: "Review ERP proposal with TCS due today.",
    time: "2h ago",
    read: true,
  },
];

export default function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);
  const quickCreateRef = useRef<HTMLDivElement>(null);

  // Fetch logged-in user details, including avatar.
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await fetch("/api/auth/me");

        if (!res.ok) {
          setCurrentUser({
            id: 1,
            name: "Admin User",
            email: "admin@mycrm.com",
            role: "ADMIN",
            department: "Executive",
            avatar: null,
          });
          return;
        }

        const data = await res.json();

        if (data?.user) {
          setCurrentUser({
            ...data.user,
            avatar: data.user.avatar || null,
          });
        } else {
          setCurrentUser({
            id: 1,
            name: "Admin User",
            email: "admin@mycrm.com",
            role: "ADMIN",
            department: "Executive",
            avatar: null,
          });
        }
      } catch (error) {
        console.error("Unable to fetch current user:", error);
      }
    };

    fetchCurrentUser();

    // Refresh avatar when another component uploads or removes it.
    const handleProfileUpdate = () => fetchCurrentUser();

    window.addEventListener("profile-updated", handleProfileUpdate);

    return () => {
      window.removeEventListener("profile-updated", handleProfileUpdate);
    };
  }, []);

  // Keyboard shortcut for search.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setShowSearchModal(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Global search.
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults(null);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchLoading(true);

      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(searchQuery)}`
        );

        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results);
        }
      } catch (error) {
        console.error("Search error", error);
      } finally {
        setSearchLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close dropdowns when clicking outside.
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (searchRef.current && !searchRef.current.contains(target)) {
        setShowSearchModal(false);
      }

      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserDropdownOpen(false);
      }

      if (notifMenuRef.current && !notifMenuRef.current.contains(target)) {
        setNotifDropdownOpen(false);
      }

      if (quickCreateRef.current && !quickCreateRef.current.contains(target)) {
        setQuickCreateOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const getInitials = (name?: string) => {
    if (!name) return "AD";

    const parts = name.trim().split(/\s+/);

    return parts.length > 1
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();
  };

  // Reusable profile image / initials.
  const ProfileAvatar = ({
    size = "small",
  }: {
    size?: "small" | "large";
  }) => {
    const isLarge = size === "large";

    return (
      <span
        className={`relative grid shrink-0 place-items-center overflow-hidden rounded-xl bg-[#e8f0e6] font-extrabold text-[#416447] ${isLarge
          ? "h-12 w-12 text-sm"
          : "h-8 w-8 text-[11px]"
          }`}
      >
        {currentUser?.avatar ? (
          <img
            src={currentUser.avatar}
            alt={`${currentUser.name || "User"} profile`}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          getInitials(currentUser?.name)
        )}
      </span>
    );
  };

  const resultGroups = searchResults
    ? [
      {
        title: "Customers",
        href: "/customers",
        icon: Users,
        color: "text-emerald-700 bg-emerald-50",
        items: searchResults.customers.map((item) => ({
          id: item.id,
          title: item.name,
          detail: item.company || item.status,
        })),
      },
      {
        title: "Leads",
        href: "/leads",
        icon: Target,
        color: "text-amber-700 bg-amber-50",
        items: searchResults.leads.map((item) => ({
          id: item.id,
          title: item.name,
          detail: `₹${item.value.toLocaleString("en-IN")}`,
        })),
      },
      {
        title: "Deals",
        href: "/deals",
        icon: Handshake,
        color: "text-teal-700 bg-teal-50",
        items: searchResults.deals.map((item) => ({
          id: item.id,
          title: item.title,
          detail: `₹${item.value.toLocaleString("en-IN")}`,
        })),
      },
      {
        title: "Tasks",
        href: "/tasks",
        icon: CheckSquare,
        color: "text-orange-700 bg-orange-50",
        items: searchResults.tasks.map((item) => ({
          id: item.id,
          title: item.title,
          detail: item.status,
        })),
      },
    ]
    : [];

  const hasSearchMatches = resultGroups.some(
    (group) => group.items.length > 0
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[#e6ebe5] bg-[#fbfcfa]/95 backdrop-blur-xl">
      <div className="flex h-[76px] items-center justify-between gap-3 px-4 sm:px-6 xl:px-8">

        {/* Left: navigation and global search */}
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-5">
          <button
            onClick={onMenuClick}
            aria-label="Toggle navigation"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#e3e9e1] bg-white text-[#536458] transition hover:border-[#b9cbbb] hover:bg-[#f2f7f1] lg:hidden"
          >
            <Menu size={19} />
          </button>

          <div className="hidden min-w-0 md:block">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a998c]">
              Workspace
            </p>
            <p className="mt-0.5 text-sm font-bold tracking-tight text-[#24372a]">
              Overview{" "}
              <span className="ml-1 font-normal text-[#9aa69b]">
                / Dashboard
              </span>
            </p>
          </div>

          <div
            ref={searchRef}
            className="relative ml-0 min-w-0 flex-1 md:ml-3 md:max-w-[430px]"
          >
            <div className="flex h-11 items-center gap-3 rounded-2xl border border-[#e4eae2] bg-white px-3.5 shadow-[0_2px_8px_rgba(35,55,42,0.03)] transition focus-within:border-[#9ab69c] focus-within:shadow-[0_0_0_3px_rgba(119,155,122,0.10)]">
              <Search size={17} className="shrink-0 text-[#87968a]" />

              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchModal(true);
                }}
                onFocus={() => setShowSearchModal(true)}
                placeholder="Search customers, leads, deals..."
                className="w-full min-w-0 bg-transparent text-xs font-medium text-[#304335] outline-none placeholder:text-[#a0aaa1]"
              />

              {searchQuery ? (
                <button
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="rounded-md p-1 text-[#9aa69b] hover:bg-[#f1f5ef] hover:text-[#405c46]"
                >
                  <X size={14} />
                </button>
              ) : (
                <span className="hidden shrink-0 items-center gap-1 rounded-lg border border-[#e8ede6] bg-[#f8faf7] px-2 py-1 text-[10px] font-semibold text-[#9aa69b] sm:flex">
                  <Command size={11} /> K
                </span>
              )}
            </div>

            {showSearchModal && searchQuery.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-full mt-2 max-h-[min(70vh,440px)] overflow-y-auto rounded-2xl border border-[#e4eae2] bg-white p-2.5 shadow-[0_18px_50px_rgba(34,53,39,0.14)]">
                {searchLoading && (
                  <p className="px-3 py-5 text-center text-xs text-[#8b998d]">
                    Searching your workspace...
                  </p>
                )}

                {!searchLoading && searchResults && (
                  <div className="space-y-3">
                    {resultGroups.map((group) =>
                      group.items.length ? (
                        <section key={group.title}>
                          <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#9aa69b]">
                            {group.title}
                          </p>

                          <div className="space-y-0.5">
                            {group.items.map((item) => {
                              const Icon = group.icon;

                              return (
                                <Link
                                  key={item.id}
                                  href={group.href}
                                  onClick={() => setShowSearchModal(false)}
                                  className="flex items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-xs transition hover:bg-[#f5f8f3]"
                                >
                                  <span className="flex min-w-0 items-center gap-2.5 font-semibold text-[#35483a]">
                                    <span
                                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${group.color}`}
                                    >
                                      <Icon size={14} />
                                    </span>

                                    <span className="truncate">
                                      {item.title}
                                    </span>
                                  </span>

                                  <span className="shrink-0 text-[10px] font-medium text-[#94a095]">
                                    {item.detail}
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        </section>
                      ) : null
                    )}

                    {!hasSearchMatches && (
                      <div className="px-3 py-7 text-center">
                        <Search
                          size={20}
                          className="mx-auto mb-2 text-[#b0bbb1]"
                        />
                        <p className="text-xs font-semibold text-[#536458]">
                          No matches found
                        </p>
                        <p className="mt-1 text-[11px] text-[#9aa69b]">
                          Try another name or keyword.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: actions, notifications, profile */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">

          {/* Quick create */}
          <div ref={quickCreateRef} className="relative hidden sm:block">
            <button
              onClick={() => setQuickCreateOpen(!quickCreateOpen)}
              className="flex h-10 items-center gap-2 rounded-xl bg-[#355b40] px-3.5 text-xs font-bold text-white shadow-[0_4px_10px_rgba(53,91,64,0.16)] transition hover:bg-[#294b34]"
            >
              <Plus size={15} />
              <span>Create new</span>
              <ChevronDown
                size={13}
                className={`transition ${quickCreateOpen ? "rotate-180" : ""
                  }`}
              />
            </button>

            {quickCreateOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl border border-[#e4eae2] bg-white p-1.5 shadow-[0_18px_45px_rgba(34,53,39,0.14)]">
                {[
                  {
                    href: "/customers",
                    label: "New Customer",
                    icon: Users,
                    tone: "text-emerald-700 bg-emerald-50",
                  },
                  {
                    href: "/leads",
                    label: "New Lead",
                    icon: Target,
                    tone: "text-amber-700 bg-amber-50",
                  },
                  {
                    href: "/deals",
                    label: "New Deal",
                    icon: Handshake,
                    tone: "text-teal-700 bg-teal-50",
                  },
                  {
                    href: "/tasks",
                    label: "New Task",
                    icon: CheckSquare,
                    tone: "text-orange-700 bg-orange-50",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setQuickCreateOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-xs font-semibold text-[#435448] transition hover:bg-[#f5f8f3]"
                    >
                      <span
                        className={`grid h-8 w-8 place-items-center rounded-lg ${item.tone}`}
                      >
                        <Icon size={15} />
                      </span>

                      {item.label}

                      <ArrowUpRight
                        size={13}
                        className="ml-auto text-[#a4afa4]"
                      />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notifications */}
          <div ref={notifMenuRef} className="relative">
            <button
              onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
              aria-label="View notifications"
              className="relative grid h-10 w-10 place-items-center rounded-xl border border-[#e4eae2] bg-white text-[#657568] transition hover:border-[#c8d7c8] hover:bg-[#f4f8f2]"
            >
              <Bell size={17} />
              <span className="absolute right-[9px] top-[8px] h-2 w-2 rounded-full border-2 border-white bg-[#d78b53]" />
            </button>

            {notifDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-[min(340px,calc(100vw-24px))] rounded-2xl border border-[#e4eae2] bg-white p-3 shadow-[0_18px_50px_rgba(34,53,39,0.14)]">
                <div className="flex items-center justify-between border-b border-[#edf1eb] px-2 pb-3">
                  <div>
                    <p className="text-sm font-bold text-[#2e4233]">
                      Notifications
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#96a197]">
                      Your latest workspace updates
                    </p>
                  </div>

                  <span className="rounded-full bg-[#f8eee4] px-2.5 py-1 text-[10px] font-bold text-[#a86d3e]">
                    2 unread
                  </span>
                </div>

                <div className="divide-y divide-[#f0f3ee]">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className="flex gap-3 rounded-xl px-2 py-3 transition hover:bg-[#f8faf7]"
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notification.read
                          ? "bg-[#d8dfd7]"
                          : "bg-[#6d9872]"
                          }`}
                      />

                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#3b4d3e]">
                          {notification.title}
                        </p>

                        <p className="mt-1 text-[11px] leading-relaxed text-[#879488]">
                          {notification.desc}
                        </p>

                        <p className="mt-1.5 text-[10px] font-semibold text-[#a4aea4]">
                          {notification.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <Link
                  href="/dashboard"
                  onClick={() => setNotifDropdownOpen(false)}
                  className="mt-2 flex items-center justify-center gap-1 border-t border-[#edf1eb] pt-3 text-xs font-bold text-[#527557] hover:text-[#355b40]"
                >
                  View activity log <ArrowUpRight size={13} />
                </Link>
              </div>
            )}
          </div>

          {/* User profile */}
          <div ref={userMenuRef} className="relative">
            <button
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              aria-expanded={userDropdownOpen}
              className="flex h-10 items-center gap-2 rounded-xl border border-[#e4eae2] bg-white py-1 pl-1 pr-2.5 text-left transition hover:border-[#c8d7c8] hover:bg-[#f9fbf8] sm:gap-2.5 sm:pr-3"
            >
              <ProfileAvatar />

              <span className="hidden text-left sm:block">
                <span className="block max-w-[112px] truncate text-xs font-bold leading-tight text-[#344638]">
                  {currentUser?.name || "Admin"}
                </span>

                <span className="mt-0.5 block text-[10px] font-medium text-[#98a398]">
                  {currentUser?.role || "Admin"}
                </span>
              </span>

              <ChevronDown
                size={13}
                className="hidden text-[#91a092] sm:block"
              />
            </button>

            {userDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-[#e4eae2] bg-white p-1.5 shadow-[0_18px_50px_rgba(34,53,39,0.14)]">

                {/* Profile details with image */}
                <div className="flex items-center gap-3 border-b border-[#edf1eb] px-3 py-3">
                  <ProfileAvatar size="large" />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-[#344638]">
                      {currentUser?.name || "Admin User"}
                    </p>

                    <p className="mt-1 truncate text-[11px] text-[#98a398]">
                      {currentUser?.email}
                    </p>

                    {currentUser?.department && (
                      <span className="mt-2 inline-flex rounded-full bg-[#eef4ec] px-2 py-1 text-[10px] font-semibold text-[#5d7d60]">
                        {currentUser.department}
                      </span>
                    )}
                  </div>
                </div>

                <div className="py-1">
                  <Link
                    href="/settings"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#536458] transition hover:bg-[#f5f8f3]"
                  >
                    <Settings size={15} className="text-[#879889]" />
                    Workspace Settings
                  </Link>

                  <Link
                    href="/employees"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#536458] transition hover:bg-[#f5f8f3]"
                  >
                    <User size={15} className="text-[#879889]" />
                    Team Directory
                  </Link>
                </div>

                <div className="border-t border-[#edf1eb] pt-1">
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#b65d52] transition hover:bg-[#fff4f2]"
                  >
                    <LogOut size={15} />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
