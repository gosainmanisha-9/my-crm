
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
  ArrowRight,
  Sparkles,
  Eye,
  EyeOff,
  Users,
  TrendingUp,
  ChartNoAxesCombined,
  CheckCircle2,
  Loader2,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (
    e?: FormEvent,
    quickLoginId?: number
  ) => {
    if (e) e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const payload = quickLoginId
        ? { quickLoginId }
        : { email, password };

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong";

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    {
      id: 1,
      name: "Super Admin",
      email: "admin@mycrm.com",
      role: "Full Executive Access",
      icon: ShieldCheck,
      color: "bg-[#edf3e9] text-[#41684a]",
      hover: "hover:border-[#9bb99b]",
    },
    {
      id: 2,
      name: "Sales Manager",
      email: "pooja@mycrm.com",
      role: "Team Lead Access",
      icon: Users,
      color: "bg-[#f0f0e8] text-[#777a45]",
      hover: "hover:border-[#b6b58b]",
    },
    {
      id: 3,
      name: "Sales Representative",
      email: "vikram@mycrm.com",
      role: "Representative Access",
      icon: UserCheck,
      color: "bg-[#eaf3ef] text-[#39745c]",
      hover: "hover:border-[#8ebba4]",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f5f7f3] p-3 font-sans sm:p-5 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-[1500px] overflow-hidden rounded-[28px] border border-[#e3eae1] bg-white shadow-[0_20px_80px_rgba(36,65,44,0.08)] sm:min-h-[calc(100vh-40px)] lg:grid-cols-[1.05fr_0.95fr]">

        {/* LEFT BRAND SECTION */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#183b2f] p-10 text-white lg:flex xl:p-14">

          {/* Background decoration */}
          <div className="pointer-events-none absolute -right-40 -top-40 h-[550px] w-[550px] rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-[400px] w-[400px] rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute -bottom-48 -left-40 h-[500px] w-[500px] rounded-full bg-[#6d9872]/20 blur-[100px]" />
          <div className="pointer-events-none absolute right-0 top-1/2 h-72 w-72 rounded-full bg-[#9ebc86]/10 blur-[100px]" />

          {/* Brand */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e5efe2] text-[#244b37] shadow-lg">
              <Sparkles size={23} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                MyCRM
              </h1>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#b8cfb7]">
                Enterprise Suite
              </p>
            </div>
          </div>

          {/* Main content */}
          <div className="relative z-10 my-12 max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2 text-[11px] font-semibold text-[#d5e7d2] backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#a8d18d]" />
              Your business, connected
            </div>

            <h2 className="text-4xl font-bold leading-[1.2] tracking-tight xl:text-[54px]">
              Build stronger
              <br />
              relationships.
              <br />
              <span className="text-[#b6d19d]">
                Grow smarter.
              </span>
            </h2>

            <p className="mt-6 max-w-md text-sm leading-7 text-[#c1d0c4]">
              Everything your team needs to manage customers,
              organize leads, close deals, and build lasting
              business relationships — all in one workspace.
            </p>

            {/* Feature cards */}
            <div className="mt-10 grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md">
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#c6dda9]">
                  <Users size={18} />
                </div>
                <p className="text-xl font-bold">360°</p>
                <p className="mt-1 text-[10px] text-[#c0d0c2]">
                  Customer View
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md">
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#c6dda9]">
                  <TrendingUp size={18} />
                </div>
                <p className="text-xl font-bold">Growth</p>
                <p className="mt-1 text-[10px] text-[#c0d0c2]">
                  Sales Pipeline
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md">
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#c6dda9]">
                  <ChartNoAxesCombined size={18} />
                </div>
                <p className="text-xl font-bold">Insights</p>
                <p className="mt-1 text-[10px] text-[#c0d0c2]">
                  Smart Reports
                </p>
              </div>
            </div>

            {/* Bottom floating card */}
            <div className="mt-8 flex max-w-md items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.08] p-4 backdrop-blur-lg">
              <div className="flex -space-x-2">
                <div className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#315b45] bg-[#e9c8a8] text-[10px] font-bold text-[#5e4935]">
                  A
                </div>
                <div className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#315b45] bg-[#c6d8b5] text-[10px] font-bold text-[#38523b]">
                  P
                </div>
                <div className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#315b45] bg-[#e5d4bc] text-[10px] font-bold text-[#69543c]">
                  V
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-white">
                  One workspace. One team.
                </p>
                <p className="mt-1 text-[10px] text-[#c1d0c4]">
                  Work together and achieve more.
                </p>
              </div>

              <CheckCircle2
                size={20}
                className="ml-auto shrink-0 text-[#b6d19d]"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-[10px] text-[#b3c5b6]">
            <span>© 2026 MyCRM Enterprise. All rights reserved.</span>
            <span className="font-semibold tracking-wider">
              SECURE WORKSPACE
            </span>
          </div>
        </section>

        {/* RIGHT LOGIN SECTION */}
        <section className="flex items-center justify-center bg-white px-5 py-10 sm:px-10 lg:px-12 xl:px-16">

          <div className="w-full max-w-[420px]">

            {/* Mobile brand */}
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#183b2f] text-white">
                <Sparkles size={21} />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-[#183b2f]">
                  MyCRM
                </h1>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#829486]">
                  Enterprise Suite
                </p>
              </div>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf4ed] text-[#315f4d]">
                <Lock size={22} />
              </div>

              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#7b987f]">
                Welcome back
              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-[#183b2f] sm:text-[34px]">
                Sign in to your
                <br />
                workspace.
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#89978b]">
                Enter your account details to continue managing
                your business.
              </p>
            </div>

            {/* Error message */}
            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-red-600">
                <span className="mt-0.5">!</span>
                <p>{error}</p>
              </div>
            )}

            {/* Login form */}
            <form
              onSubmit={(e) => handleLogin(e)}
              className="space-y-5"
            >
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#506354]"
                >
                  Email Address
                </label>

                <div className="group relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9aa99b] transition group-focus-within:text-[#315f4d]"
                  />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@mycrm.com"
                    required
                    autoComplete="email"
                    className="h-[50px] w-full rounded-xl border border-[#e2eae2] bg-[#fafcf9] pl-11 pr-4 text-sm font-medium text-[#304335] outline-none transition placeholder:text-[#a9b4aa] hover:border-[#cbd9ca] focus:border-[#759879] focus:bg-white focus:ring-4 focus:ring-[#315f4d]/[0.07]"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#506354]"
                  >
                    Password
                  </label>
                </div>

                <div className="group relative">
                  <Lock
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9aa99b] transition group-focus-within:text-[#315f4d]"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    className="h-[50px] w-full rounded-xl border border-[#e2eae2] bg-[#fafcf9] pl-11 pr-12 text-sm font-medium text-[#304335] outline-none transition placeholder:text-[#a9b4aa] hover:border-[#cbd9ca] focus:border-[#759879] focus:bg-white focus:ring-4 focus:ring-[#315f4d]/[0.07]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9aa99b] transition hover:text-[#315f4d]"
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group flex h-[51px] w-full items-center justify-center gap-2 rounded-xl bg-[#315f4d] text-sm font-bold text-white shadow-[0_8px_20px_rgba(49,95,77,0.16)] transition hover:-translate-y-0.5 hover:bg-[#264d3d] hover:shadow-[0_10px_24px_rgba(49,95,77,0.22)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    Sign In to Workspace
                    <ArrowRight
                      size={17}
                      className="transition group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-8 flex items-center justify-center">
              <div className="w-full border-t border-[#e9eee7]" />
              <span className="absolute bg-white px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#9ba79c]">
                Or continue with demo
              </span>
            </div>

            {/* Demo accounts */}
            <div className="space-y-2.5">
              {demoAccounts.map((account) => {
                const Icon = account.icon;

                return (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() => handleLogin(undefined, account.id)}
                    disabled={loading}
                    className={`group flex w-full items-center justify-between gap-3 rounded-xl border border-[#e5ebe3] bg-white p-3 text-left transition hover:bg-[#fafcf9] disabled:cursor-not-allowed disabled:opacity-50 ${account.hover}`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${account.color}`}
                      >
                        <Icon size={19} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#344638]">
                          {account.name}
                        </p>
                        <p className="mt-1 truncate text-[10px] text-[#929f93]">
                          {account.email}
                        </p>
                        <p className="mt-0.5 text-[9px] font-medium text-[#a2ada3]">
                          {account.role}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#f0f5ef] px-2.5 py-2 text-[10px] font-bold text-[#527557] transition group-hover:bg-[#e5efe3]">
                      Connect
                      <ArrowRight size={12} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="mt-9 border-t border-[#edf1eb] pt-5 text-center">
              <div className="flex items-center justify-center gap-2 text-[10px] font-medium text-[#98a599]">
                <ShieldCheck size={14} className="text-[#6f9274]" />
                Your workspace is protected and secure.
              </div>

              <p className="mt-3 text-[10px] text-[#b0bab1]">
                © 2026 MyCRM Enterprise. All rights reserved.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
