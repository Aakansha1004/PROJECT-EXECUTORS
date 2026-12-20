import Link from "next/link";
import { redirect } from "next/navigation";
import {
  PlusCircle,
  FolderKanban,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  MessageSquareText,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StatusBadge } from "@/components/StatusBadge";
import { CountdownBadge } from "@/components/CountdownBadge";
import WarpText from "@/components/WarpText";
import { formatINR } from "@/lib/format";

export default async function StudentDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "ADMIN") redirect("/admin");

  const requests = await prisma.projectRequest.findMany({
    where: { studentId: session.userId },
    include: { _count: { select: { messages: true } } },
    orderBy: { createdAt: "desc" },
  });

  const activeCount = requests.filter((r) => r.status !== "DELIVERED").length;
  const deliveredCount = requests.filter((r) => r.status === "DELIVERED").length;
  const confirmedTotal = requests.reduce(
    (sum, r) => sum + (r.finalPrice ?? 0),
    0
  );

  const user = {
    id: session.userId,
    name: session.name,
    email: session.email,
    role: session.role,
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-blue-600 p-6 text-white shadow-glow sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-spark-300" />
                Student Dashboard
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Hey, {session.name.split(" ")[0]}!
              </h1>
              <div className="mt-2 max-w-xl">
                <WarpText
                  text={"Your Idea + Our Execution\n= Your Perfect Project"}
                  color="#FFFFFF"
                  align="left"
                  warpStrength={0.08}
                  warpScale={1.7}
                  speed={0.55}
                  lens="bulge"
                  pointerInfluence={0.42}
                  pointerStrength={0.38}
                  refraction={0.018}
                  chromatic={0.35}
                  idleDrift={0.2}
                  ripple
                  clickRipple
                  intro
                  fontSize="clamp(1.2rem, 2.5vw, 1.75rem)"
                  fontWeight={800}
                  letterSpacing="-0.03em"
                  lineHeight={1.12}
                  style={{ height: "86px" }}
                />
              </div>
              <p className="mt-1 max-w-lg text-xs text-indigo-100 sm:text-sm">
                Submit a new request or check updates on your active projects.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/student/new"
                className="keep-light inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-brand-600 shadow-sm transition hover:bg-spark-50"
              >
                <PlusCircle className="h-4 w-4" />
                Submit New Request
              </Link>
              <Link
                href="/student/requests"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/25"
              >
                <FolderKanban className="h-4 w-4" />
                My Requests
              </Link>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="card p-4">
            <p className="text-xs font-semibold text-slate-500">Total Requests</p>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-900 tabular-nums">
              {requests.length}
            </p>
          </div>
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500">Active</p>
              <Clock className="h-4 w-4 text-indigo-500" />
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-indigo-600 tabular-nums">
              {activeCount}
            </p>
          </div>
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500">Delivered</p>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-emerald-600 tabular-nums">
              {deliveredCount}
            </p>
          </div>
          <div className="card p-4">
            <p className="text-xs font-semibold text-slate-500">Confirmed Total</p>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-900 tabular-nums">
              {formatINR(confirmedTotal)}
            </p>
          </div>
        </div>

        {/* Recent Requests */}
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Recent Requests</h2>
            <Link
              href="/student/requests"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {requests.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-sm font-semibold text-slate-700">
                You haven&apos;t submitted any projects yet.
              </p>
              <Link href="/student/new" className="btn-primary mt-4">
                <PlusCircle className="h-4 w-4" />
                Submit Your First Request
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.slice(0, 4).map((req) => (
                <div
                  key={req.id}
                  className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={req.status} />
                      <CountdownBadge deadline={req.deadline} status={req.status} />
                      <span className="text-xs font-medium text-slate-400">
                        {req.theme} · {req.projectType}
                      </span>
                    </div>
                    <Link
                      href={`/requests/${req.id}`}
                      className="mt-1.5 block truncate text-sm font-bold text-slate-900 hover:text-brand-600"
                    >
                      {req.topic}
                    </Link>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="text-[11px] text-slate-500">
                        {req.finalPrice ? "Confirmed Price" : "Price"}
                      </p>
                      <p className="text-sm font-extrabold text-slate-900 tabular-nums">
                        {req.finalPrice ? formatINR(req.finalPrice) : "Chat to quote"}
                      </p>
                    </div>
                    <Link
                      href={`/requests/${req.id}`}
                      className="btn-secondary py-2 px-3.5 text-xs"
                    >
                      <MessageSquareText className="h-3.5 w-3.5" />
                      Chat ({req._count.messages})
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
