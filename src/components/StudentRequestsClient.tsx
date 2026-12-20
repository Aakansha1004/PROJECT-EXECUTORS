"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MessageSquareText,
  Download,
  Star,
  Calendar,
  PlusCircle,
  Trash2,
  FolderOpen,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { CountdownBadge } from "./CountdownBadge";
import { FeedbackModal } from "./FeedbackModal";
import { THEME_COLORS } from "@/lib/constants";
import { formatINR, formatShortDate } from "@/lib/format";
import type { ProjectRequestDTO } from "@/lib/types";

const FILTER_TABS = [
  { key: "ALL", label: "All" },
  { key: "NEW", label: "New" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "IN_PROGRESS", label: "In Progress" },
  { key: "DELIVERED", label: "Delivered" },
] as const;

export function StudentRequestsClient({
  initialRequests,
}: {
  initialRequests: ProjectRequestDTO[];
}) {
  const [requests, setRequests] = useState<ProjectRequestDTO[]>(initialRequests);
  const [activeTab, setActiveTab] = useState<string>("ALL");
  const [feedbackTarget, setFeedbackTarget] = useState<ProjectRequestDTO | null>(
    null
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered =
    activeTab === "ALL"
      ? requests
      : requests.filter((r) => r.status === activeTab);

  async function handleDelete(id: string, topic: string) {
    if (!confirm(`Delete "${topic}"? This will also remove all its chat messages.`)) return;
    setDeleteError(null);
    setDeletingId(id);
    try {
      const res = await fetch(`/api/requests/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setDeleteError(data.error ?? "Failed to delete request.");
        return;
      }
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch {
      setDeleteError("Network error. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      {/* Filter Pills */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {FILTER_TABS.map((tab) => {
          const count =
            tab.key === "ALL"
              ? requests.length
              : requests.filter((r) => r.status === tab.key).length;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-brand-500 bg-brand-500 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:text-brand-600"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {deleteError && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {deleteError}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
            <FolderOpen className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900">
            No project requests here yet
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Submit your first academic project request to chat directly with our Admin and confirm pricing.
          </p>
          <Link href="/student/new" className="btn-primary mt-5">
            <PlusCircle className="h-4 w-4" />
            Submit New Request
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((req) => {
            const themeClass =
              THEME_COLORS[req.theme] ?? "bg-slate-100 text-slate-700 border-slate-200";
            const msgCount = req._count?.messages ?? 0;

            return (
              <div
                key={req.id}
                className="card flex flex-col justify-between p-5 transition-colors hover:border-brand-200"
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

                  <Link
                    href={`/requests/${req.id}`}
                    className="mt-3 block text-base font-bold text-slate-900 transition-colors hover:text-brand-600"
                  >
                    {req.topic}
                  </Link>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">
                      {req.projectType}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatShortDate(req.deadline)}
                    </span>
                    {req.couponCode && (
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        {req.couponCode}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs">
                    <div>
                      <p className="text-[11px] text-slate-500">
                        {req.finalPrice ? "Confirmed Price" : "Final Price"}
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold text-slate-900 tabular-nums">
                        {req.finalPrice ? formatINR(req.finalPrice) : "Discuss in chat"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Budget Range</p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-700">
                        {req.budgetRange}
                      </p>
                    </div>
                  </div>

                  {req.feedbackRating && (
                    <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50/60 px-3 py-2">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= (req.feedbackRating ?? 0)
                                ? "fill-spark-400 text-spark-400"
                                : "text-slate-300"
                            }`}
                          />
                        ))}
                        <span className="ml-1 text-[11px] font-bold text-amber-800">
                          Your rating
                        </span>
                      </div>
                      {req.feedbackComment && (
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                          &ldquo;{req.feedbackComment}&rdquo;
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                  <Link
                    href={`/requests/${req.id}`}
                    className="btn-secondary flex-1 py-2 text-xs"
                  >
                    <MessageSquareText className="h-3.5 w-3.5" />
                    Chat ({msgCount})
                  </Link>

                  {req.status === "DELIVERED" && req.deliveryFileUrl && (
                    <a
                      href={req.deliveryFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={req.deliveryFileName ?? undefined}
                      className="btn-primary flex-1 py-2 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </a>
                  )}

                  {req.status === "DELIVERED" && (
                    <button
                      onClick={() => setFeedbackTarget(req)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                    >
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                      {req.feedbackRating ? "Edit Rating" : "Rate"}
                    </button>
                  )}

                  <button
                    onClick={() => handleDelete(req.id, req.topic)}
                    disabled={deletingId === req.id}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                    title="Delete request"
                    aria-label="Delete request"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">
                      {deletingId === req.id ? "Deleting..." : "Delete"}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {feedbackTarget && (
        <FeedbackModal
          requestId={feedbackTarget.id}
          topic={feedbackTarget.topic}
          initialRating={feedbackTarget.feedbackRating}
          initialComment={feedbackTarget.feedbackComment}
          onClose={() => setFeedbackTarget(null)}
          onSaved={(rating, comment) => {
            setRequests((prev) =>
              prev.map((item) =>
                item.id === feedbackTarget.id
                  ? { ...item, feedbackRating: rating, feedbackComment: comment }
                  : item
              )
            );
          }}
        />
      )}
    </div>
  );
}
