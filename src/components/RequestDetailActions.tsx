"use client";

import { useState } from "react";
import { Download, Star, SlidersHorizontal, Trash2 } from "lucide-react";
import { FeedbackModal } from "./FeedbackModal";
import { AdminRequestModal } from "./AdminRequestModal";
import type { ProjectRequestDTO } from "@/lib/types";
import type { Role } from "@/lib/constants";
import { useRouter } from "next/navigation";

export function RequestDetailActions({
  request,
  role,
}: {
  request: ProjectRequestDTO;
  role: Role;
}) {
  const router = useRouter();
  const [showFeedback, setShowFeedback] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDelete() {
    if (!confirm(`Delete "${request.topic}"? This will also remove all its chat messages.`)) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/requests/${request.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setDeleteError(data.error ?? "Failed to delete request.");
        return;
      }
      router.push(role === "ADMIN" ? "/admin" : "/student/requests");
      router.refresh();
    } catch {
      setDeleteError("Network error. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-2.5 pt-2">
      {request.deliveryFileUrl && (
        <a
          href={request.deliveryFileUrl}
          target="_blank"
          rel="noopener noreferrer"
          download={request.deliveryFileName ?? undefined}
          className="btn-primary w-full"
        >
          <Download className="h-4 w-4" />
          Download Final Project
        </a>
      )}

      {role === "STUDENT" && request.status === "DELIVERED" && (
        <button
          onClick={() => setShowFeedback(true)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
        >
          <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
          {request.feedbackRating ? "Update Feedback & Rating" : "Leave Feedback & Rating"}
        </button>
      )}

      {role === "ADMIN" && (
        <button
          onClick={() => setShowAdminModal(true)}
          className="btn-secondary w-full"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Adjust Price / Status / Upload File
        </button>
      )}

      <button
        onClick={handleDelete}
        disabled={deleting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
      >
        <Trash2 className="h-4 w-4" />
        {deleting ? "Deleting..." : "Delete Request"}
      </button>

      {deleteError && (
        <p className="text-center text-xs font-medium text-rose-600">{deleteError}</p>
      )}

      {showFeedback && (
        <FeedbackModal
          requestId={request.id}
          topic={request.topic}
          initialRating={request.feedbackRating}
          initialComment={request.feedbackComment}
          onClose={() => setShowFeedback(false)}
          onSaved={() => router.refresh()}
        />
      )}

      {showAdminModal && (
        <AdminRequestModal
          request={request}
          onClose={() => setShowAdminModal(false)}
          onUpdated={() => router.refresh()}
          onDeleted={() => {
            router.push("/admin");
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
