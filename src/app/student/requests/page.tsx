import Link from "next/link";
import { redirect } from "next/navigation";
import { PlusCircle } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StudentRequestsClient } from "@/components/StudentRequestsClient";
import type { ProjectRequestDTO } from "@/lib/types";
import type { ProjectStatus } from "@/lib/constants";

export default async function StudentRequestsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "ADMIN") redirect("/admin");

  const rows = await prisma.projectRequest.findMany({
    where: { studentId: session.userId },
    include: {
      student: { select: { id: true, name: true, email: true } },
      _count: { select: { messages: true } },
    },
    orderBy: { createdAt: "desc" },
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
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              My Requests
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Track status, chat with Admin, download final files, and leave feedback.
            </p>
          </div>
          <Link href="/student/new" className="btn-primary shrink-0">
            <PlusCircle className="h-4 w-4" />
            New Project Request
          </Link>
        </div>

        <StudentRequestsClient initialRequests={initialRequests} />
      </main>

      <Footer />
    </div>
  );
}
