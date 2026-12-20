import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  FileText,
  Tag,
  User,
  CheckCircle2,
  Star,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StatusBadge } from "@/components/StatusBadge";
import { CountdownBadge } from "@/components/CountdownBadge";
import { ChatPanel } from "@/components/ChatPanel";
import { RequestDetailActions } from "@/components/RequestDetailActions";
import { formatINR, formatShortDate } from "@/lib/format";
import { THEME_COLORS, type ProjectStatus, type Role } from "@/lib/constants";
import type { MessageDTO, ProjectRequestDTO } from "@/lib/types";

export default async function RequestDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;
  const sp = await searchParams;

  const row = await prisma.projectRequest.findUnique({
    where: { id },
    include: {
      student: { select: { id: true, name: true, email: true } },
      _count: { select: { messages: true } },
      messages: {
        include: {
          sender: { select: { id: true, name: true, role: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!row) notFound();
  if (session.role !== "ADMIN" && row.studentId !== session.userId) {
    redirect("/student/requests");
  }

  const user = {
    id: session.userId,
    name: session.name,
    email: session.email,
    role: session.role,
  };

  const requestDTO: ProjectRequestDTO = {
    id: row.id,
    studentId: row.studentId,
    topic: row.topic,
    theme: row.theme,
    projectType: row.projectType,
    deadline: row.deadline.toISOString(),
    budgetRange: row.budgetRange,
    estimatedPrice: row.estimatedPrice,
    finalPrice: row.finalPrice,
    couponCode: row.couponCode,
    specialRequirements: row.specialRequirements,
    status: row.status as ProjectStatus,
    deliveryFileUrl: row.deliveryFileUrl,
    deliveryFileName: row.deliveryFileName,
    feedbackRating: row.feedbackRating,
    feedbackComment: row.feedbackComment,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    student: row.student,
    _count: row._count,
  };

  const initialMessages: MessageDTO[] = row.messages.map((m) => ({
    id: m.id,
    projectRequestId: m.projectRequestId,
    senderId: m.senderId,
    content: m.content,
    attachmentUrl: m.attachmentUrl,
    attachmentName: m.attachmentName,
    attachmentType: m.attachmentType,
    createdAt: m.createdAt.toISOString(),
    sender: {
      id: m.sender.id,
      name: m.sender.name,
      role: m.sender.role as Role,
    },
  }));

  const backHref = session.role === "ADMIN" ? "/admin" : "/student/requests";
  const counterpartLabel =
    session.role === "ADMIN" ? row.student.name : "YOUR PE's Admin";
  const themeClass =
    THEME_COLORS[row.theme] ?? "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {session.role === "ADMIN" ? "Admin Dashboard" : "My Requests"}
        </Link>

        {sp.created === "1" && (
          <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>
              Your project request has been submitted! We will confirm your final price within 24 hours.
            </span>
          </div>
        )}

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          {/* Left: Project Summary */}
          <div className="space-y-4 lg:col-span-5">
            <div className="card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={row.status} />
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${themeClass}`}
                >
                  {row.theme}
                </span>
                <CountdownBadge deadline={row.deadline} status={row.status} />
              </div>

              <h1 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900">
                {row.topic}
              </h1>
              <p className="mt-1 text-xs font-semibold text-slate-500">
                Type: {row.projectType} · Submitted {formatShortDate(row.createdAt)}
              </p>

              {/* Pricing Box */}
              <div className="mt-4 rounded-2xl bg-gradient-to-br from-slate-50 to-brand-50/40 p-4">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-slate-500">Preferred Budget</p>
                    <p className="mt-0.5 text-base font-bold text-slate-800">
                      {row.budgetRange}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Final Confirmed Price</p>
                    <p className="mt-0.5 text-base font-extrabold text-brand-600 tabular-nums">
                      {row.finalPrice ? formatINR(row.finalPrice) : "Discuss in chat"}
                    </p>
                  </div>
                </div>
                {row.couponCode && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-200/70 pt-2.5 text-[11px] text-slate-600">
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                      <Tag className="h-3 w-3" />
                      Coupon noted: {row.couponCode}
                    </span>
                  </div>
                )}
              </div>

              {/* Meta Details */}
              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <User className="h-3.5 w-3.5" />
                    Student
                  </span>
                  <span className="font-bold text-slate-800">{row.student.name}</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    Deadline
                  </span>
                  <span className="font-bold text-slate-800">
                    {formatShortDate(row.deadline)}
                  </span>
                </div>
              </div>

              {row.specialRequirements && (
                <div className="mt-4 rounded-xl border border-slate-200/80 p-3.5 text-xs">
                  <p className="mb-1 flex items-center gap-1.5 font-bold text-slate-700">
                    <FileText className="h-3.5 w-3.5 text-brand-500" />
                    Special Requirements
                  </p>
                  <p className="whitespace-pre-wrap leading-relaxed text-slate-600">
                    {row.specialRequirements}
                  </p>
                </div>
              )}

              {row.feedbackRating && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s <= (row.feedbackRating ?? 0)
                            ? "fill-spark-400 text-spark-400"
                            : "text-slate-300"
                        }`}
                      />
                    ))}
                    <span className="ml-1.5 font-bold text-amber-800">
                      Student Review
                    </span>
                  </div>
                  {row.feedbackComment && (
                    <p className="mt-1 text-slate-700">
                      &ldquo;{row.feedbackComment}&rdquo;
                    </p>
                  )}
                </div>
              )}

              <div className="mt-4">
                <RequestDetailActions request={requestDTO} role={session.role} />
              </div>
            </div>
          </div>

          {/* Right: Built-in Real-time Chat */}
          <div className="lg:col-span-7">
            <ChatPanel
              projectRequestId={row.id}
              currentUser={user}
              initialMessages={initialMessages}
              counterpartLabel={counterpartLabel}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
