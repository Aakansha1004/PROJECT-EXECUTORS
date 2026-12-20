import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import type { ProjectRequestDTO } from "@/lib/types";
import type { ProjectStatus } from "@/lib/constants";

export default async function AdminDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN") redirect("/student");

  const rows = await prisma.projectRequest.findMany({
    include: {
      student: { select: { id: true, name: true, email: true } },
      _count: { select: { messages: true } },
    },
    orderBy: [{ deadline: "asc" }, { createdAt: "desc" }],
  });

  const initialRequests: ProjectRequestDTO[] = rows.map((r) => ({
    ...r,
    status: r.status as ProjectStatus,
    deadline: r.deadline.toISOString(),
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));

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
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 border border-amber-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Workspace
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Project Requests Console
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review briefs, confirm final INR prices, upload deliverables, and chat with students.
            </p>
          </div>
        </div>

        <AdminDashboardClient initialRequests={initialRequests} />
      </main>

      <Footer />
    </div>
  );
}
