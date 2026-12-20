"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MessageSquareText,
  SlidersHorizontal,
  User,
  Download,
  Star,
  Inbox,
  Hammer,
  CheckCircle2,
  IndianRupee,
  Trash2,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { CountdownBadge } from "./CountdownBadge";
import { AdminRequestModal } from "./AdminRequestModal";
import { THEME_COLORS, THEMES } from "@/lib/constants";
import { formatINR, formatShortDate } from "@/lib/format";
import type { ProjectRequestDTO } from "@/lib/types";

type AdminTab = "NEW" | "IN_PROGRESS" | "COMPLETED";

export function AdminDashboardClient({
  initialRequests,
}: {
  initialRequests: ProjectRequestDTO[];
}) {
  const [requests, setRequests] = useState<ProjectRequestDTO[]>(initialRequests);
  const [activeTab, setActiveTab] = useState<AdminTab>("NEW");
  const [search, setSearch] = useState("");
  const [themeFilter, setThemeFilter] = useState<string>("ALL");
  const [selectedRequest, setSelectedRequest] =
    useState<ProjectRequestDTO | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string, topic: string) {
    if (!confirm(`Delete "${topic}"? This will also remove all its chat messages.`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/requests/${id}`, { method: "DELETE" });
      if (res.ok) {
        setRequests((prev) => prev.filter((item) => item.id !== id));
        if (selectedRequest?.id === id) setSelectedRequest(null);
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error ?? "Failed to delete request.");
      }
    } finally {
      setDeletingId(null);
    }
  }

  const counts = useMemo(() => {
    const newCount = requests.filter((r) => r.status === "NEW").length;
    const inProgressCount = requests.filter(
      (r) => r.status === "CONFIRMED" || r.status === "IN_PROGRESS"
    ).length;
    const completedCount = requests.filter(
      (r) => r.status === "DELIVERED"
    ).length;
    const confirmedRevenue = requests.reduce(
      (sum, r) => sum + (r.finalPrice ?? 0),
      0
    );
    return { newCount, inProgressCount, completedCount, totalRevenue: confirmedRevenue };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      const tabMatch =
        activeTab === "NEW"
          ? r.status === "NEW"
          : activeTab === "IN_PROGRESS"
          ? r.status === "CONFIRMED" || r.status === "IN_PROGRESS"
          : r.status === "DELIVERED";

      const themeMatch = themeFilter === "ALL" || r.theme === themeFilter;

      const q = search.trim().toLowerCase();
      const searchMatch =
        !q ||
        r.topic.toLowerCase().includes(q) ||
        (r.student?.name.toLowerCase().includes(q) ?? false) ||
        r.theme.toLowerCase().includes(q) ||
        r.projectType.toLowerCase().includes(q);

      return tabMatch && themeMatch && searchMatch;
    });
  }, [requests, activeTab, themeFilter, search]);

  const tabs: { key: AdminTab; label: string; count: number; icon: typeof Inbox }[] = [
    { key: "NEW", label: "New Requests", count: counts.newCount, icon: Inbox },
    {
      key: "IN_PROGRESS",
      label: "In Progress",
      count: counts.inProgressCount,
      icon: Hammer,
    },
    {
      key: "COMPLETED",
      label: "Completed",
      count: counts.completedCount,
      icon: CheckCircle2,
    },
  ];

  return (
    <div>
      {/* KPI Strip */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500">New Requests</p>
            <Inbox className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-sky-600 tabular-nums">
            {counts.newCount}
          </p>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500">Active / Confirmed</p>
            <Hammer className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-indigo-600 tabular-nums">
            {counts.inProgressCount}
          </p>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500">Completed</p>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-600 tabular-nums">
            {counts.completedCount}
          </p>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500">Confirmed Value</p>
            <IndianRupee className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900 tabular-nums">
            {formatINR(counts.totalRevenue)}
          </p>
        </div>
      </div>

      {/* Tabs + Search/Filter */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "border-brand-500 bg-brand-500 text-white shadow-glow"
                    : "border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:text-brand-600"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search topic or student..."
              className="input-field py-2 pl-9 text-xs sm:w-56"
            />
          </div>
          <select
            value={themeFilter}
            onChange={(e) => setThemeFilter(e.target.value)}
            className="input-field py-2 text-xs sm:w-44"
          >
            <option value="ALL">All Themes</option>
            {THEMES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Request Cards */}
      {filteredRequests.length === 0 ? (
        <div className="card py-14 text-center">
          <p className="text-sm font-bold text-slate-700">
            No requests in this view
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Switch tabs or clear your search filter to see other project requests.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredRequests.map((req) => {
            const themeClass =
              THEME_COLORS[req.theme] ?? "bg-slate-100 text-slate-700 border-slate-200";
            return (
              <div
                key={req.id}
                className="card flex flex-col justify-between p-5 transition-all hover:border-brand-200"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={req.status} />
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${themeClass}`}
                      >
                        {req.theme}
                      </span>
                    </div>
                    <CountdownBadge deadline={req.deadline} status={req.status} />
                  </div>

                  <h3 className="mt-3 text-base font-bold text-slate-900">
                    {req.topic}
                  </h3>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      {req.student?.name ?? "Student"}
                    </span>
                    <span>{req.projectType}</span>
                    <span>Due {formatShortDate(req.deadline)}</span>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                    <div>
                      <p className="text-[11px] text-slate-500">
                        {req.finalPrice ? "Final Price" : "Preferred Budget"}
                      </p>
                      <p className="text-sm font-extrabold text-slate-900 tabular-nums">
                        {req.finalPrice ? (
                          formatINR(req.finalPrice)
                        ) : (
                          <span>
                            {req.budgetRange}{" "}
                            <span className="text-[11px] font-medium text-amber-600">
                              · Pending quote
                            </span>
                          </span>
                        )}
                      </p>
                    </div>
                    {req.couponCode && (
                      <span className="rounded-lg bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                        {req.couponCode}
                      </span>
                    )}
                    {req.feedbackRating && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700">
                        <Star className="h-3 w-3 fill-spark-400 text-spark-400" />
                        {req.feedbackRating}/5
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                  <button
                    onClick={() => setSelectedRequest(req)}
                    className="btn-primary flex-1 py-2 text-xs"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Manage Request
                  </button>
                  <Link
                    href={`/requests/${req.id}`}
                    className="btn-secondary flex-1 py-2 text-xs"
                  >
                    <MessageSquareText className="h-3.5 w-3.5" />
                    Chat ({req._count?.messages ?? 0})
                  </Link>
                  {req.deliveryFileUrl && (
                    <a
                      href={req.deliveryFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      title="Open attached deliverable"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    onClick={() => handleDelete(req.id, req.topic)}
                    disabled={deletingId === req.id}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                    title="Delete request"
                    aria-label="Delete request"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedRequest && (
        <AdminRequestModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onUpdated={(updated) => {
            setRequests((prev) =>
              prev.map((item) => (item.id === updated.id ? updated : item))
            );
            setSelectedRequest(updated);
          }}
          onDeleted={(deletedId) => {
            setRequests((prev) => prev.filter((item) => item.id !== deletedId));
            setSelectedRequest(null);
          }}
        />
      )}
    </div>
  );
}
