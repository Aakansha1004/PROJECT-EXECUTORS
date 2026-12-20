"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  X,
  Upload,
  Link2,
  MessageSquareText,
  Save,
  AlertCircle,
  CheckCircle2,
  Calendar,
  User,
  Tag,
  IndianRupee,
  FileText,
  Star,
  Trash2,
} from "lucide-react";
import { PROJECT_STATUSES, STATUS_META, type ProjectStatus } from "@/lib/constants";
import { formatShortDate } from "@/lib/format";
import { CountdownBadge } from "./CountdownBadge";
import type { ProjectRequestDTO } from "@/lib/types";

interface AdminRequestModalProps {
  request: ProjectRequestDTO;
  onClose: () => void;
  onUpdated: (updated: ProjectRequestDTO) => void;
  onDeleted?: (id: string) => void;
}

export function AdminRequestModal({
  request,
  onClose,
  onUpdated,
  onDeleted,
}: AdminRequestModalProps) {
  const [finalPrice, setFinalPrice] = useState<string>(
    request.finalPrice?.toString() ?? ""
  );
  const [status, setStatus] = useState<ProjectStatus>(request.status);
  const [deliveryFileUrl, setDeliveryFileUrl] = useState<string>(
    request.deliveryFileUrl ?? ""
  );
  const [deliveryFileName, setDeliveryFileName] = useState<string>(
    request.deliveryFileName ?? ""
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error ?? "Upload failed." });
        return;
      }
      setDeliveryFileUrl(data.url);
      setDeliveryFileName(data.fileName);
      setFeedback({
        type: "success",
        text: `Uploaded "${data.fileName}" — click Save Changes to attach.`,
      });
    } catch {
      setFeedback({ type: "error", text: "Network error during upload." });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete "${request.topic}"? This will also remove all its chat messages.`)) return;
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/requests/${request.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFeedback({ type: "error", text: data.error ?? "Failed to delete request." });
        return;
      }
      onDeleted?.(request.id);
      onClose();
    } catch {
      setFeedback({ type: "error", text: "Network error during delete." });
    } finally {
      setDeleting(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const parsedPrice = finalPrice.trim() ? parseInt(finalPrice, 10) : null;
    if (
      parsedPrice !== null &&
      (Number.isNaN(parsedPrice) || parsedPrice < 100)
    ) {
      setFeedback({
        type: "error",
        text: "Final price must be at least ₹100.",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/requests/${request.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          finalPrice: parsedPrice,
          status,
          deliveryFileUrl: deliveryFileUrl.trim() || null,
          deliveryFileName: deliveryFileName.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? "Failed to update request.",
        });
        return;
      }
      onUpdated({
        ...data.request,
        deadline: data.request.deadline,
        createdAt: data.request.createdAt,
        updatedAt: data.request.updatedAt,
      });
      setFeedback({ type: "success", text: "Request updated successfully!" });
      setTimeout(() => onClose(), 550);
    } catch {
      setFeedback({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-sm sm:p-5">
      <div className="card thin-scroll max-h-[92vh] w-full max-w-2xl overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <CountdownBadge deadline={request.deadline} status={status} />
              <span className="text-xs font-semibold text-slate-400">
                {request.theme} · {request.projectType}
              </span>
            </div>
            <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">
              {request.topic}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5 p-5 sm:p-6">
          {/* Student & Request Summary */}
          <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
            <div className="flex items-center gap-2.5">
              <User className="h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <p className="text-slate-500">Student</p>
                <p className="font-bold text-slate-800">
                  {request.student?.name ?? "Student"}{" "}
                  <span className="font-normal text-slate-500">
                    ({request.student?.email})
                  </span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <p className="text-slate-500">Deadline</p>
                <p className="font-bold text-slate-800">
                  {formatShortDate(request.deadline)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <IndianRupee className="h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <p className="text-slate-500">Student Budget Range</p>
                <p className="font-bold text-slate-800">
                  {request.budgetRange}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Tag className="h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <p className="text-slate-500">Coupon Applied</p>
                <p className="font-bold text-emerald-700">
                  {request.couponCode ?? "None"}
                </p>
              </div>
            </div>
          </div>

          {request.specialRequirements && (
            <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 text-xs">
              <p className="mb-1 flex items-center gap-1.5 font-bold text-slate-700">
                <FileText className="h-3.5 w-3.5 text-brand-500" />
                Special Requirements
              </p>
              <p className="whitespace-pre-wrap leading-relaxed text-slate-600">
                {request.specialRequirements}
              </p>
            </div>
          )}

          {request.feedbackRating && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-3.5 w-3.5 ${
                      s <= (request.feedbackRating ?? 0)
                        ? "fill-spark-400 text-spark-400"
                        : "text-slate-300"
                    }`}
                  />
                ))}
                <span className="ml-1.5 font-bold text-amber-800">
                  Student Feedback
                </span>
              </div>
              {request.feedbackComment && (
                <p className="mt-1 text-slate-700">&ldquo;{request.feedbackComment}&rdquo;</p>
              )}
            </div>
          )}

          {/* Controls */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Confirm / Adjust Final Price (₹)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                  ₹
                </span>
                <input
                  type="number"
                  min={100}
                  step={10}
                  value={finalPrice}
                  onChange={(e) => setFinalPrice(e.target.value)}
                  placeholder="Enter agreed price in ₹"
                  className="input-field pl-8 font-bold tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Project Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="input-field font-semibold"
              >
                {PROJECT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {STATUS_META[st].label} — {STATUS_META[st].description}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Delivery Upload or External Link */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-800">
                Final Project Deliverable
              </p>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="deliverable-upload"
                />
                <label
                  htmlFor="deliverable-upload"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-600 shadow-sm transition hover:bg-brand-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "Uploading..." : "Upload File"}
                </label>
              </div>
            </div>

            <div className="mt-3 space-y-2.5">
              <div className="relative">
                <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={deliveryFileUrl}
                  onChange={(e) => setDeliveryFileUrl(e.target.value)}
                  placeholder="Or paste delivery link (https://drive.google.com/...)"
                  className="input-field pl-9 text-xs"
                />
              </div>
              <input
                type="text"
                value={deliveryFileName}
                onChange={(e) => setDeliveryFileName(e.target.value)}
                placeholder="Display filename (optional, e.g., Final_Report.pdf)"
                className="input-field text-xs"
              />
            </div>
          </div>

          {feedback && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              {feedback.text}
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/requests/${request.id}`}
                className="btn-secondary text-xs"
              >
                <MessageSquareText className="h-4 w-4 text-brand-500" />
                Open Chat ({request._count?.messages ?? 0})
              </Link>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting || saving}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving || uploading || deleting} className="btn-primary">
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
