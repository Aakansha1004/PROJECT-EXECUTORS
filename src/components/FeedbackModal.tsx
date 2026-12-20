"use client";

import { useState } from "react";
import { Star, X, AlertCircle, CheckCircle2 } from "lucide-react";

interface FeedbackModalProps {
  requestId: string;
  topic: string;
  initialRating?: number | null;
  initialComment?: string | null;
  onClose: () => void;
  onSaved: (rating: number, comment: string | null) => void;
}

const RATING_LABELS = ["", "Needs work", "Okay", "Good", "Great!", "Loved it!"];

export function FeedbackModal({
  requestId,
  topic,
  initialRating,
  initialComment,
  onClose,
  onSaved,
}: FeedbackModalProps) {
  const [rating, setRating] = useState<number>(initialRating ?? 5);
  const [hovered, setHovered] = useState<number>(0);
  const [comment, setComment] = useState<string>(initialComment ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const res = await fetch(`/api/requests/${requestId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          comment: comment.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to save feedback.");
        return;
      }
      onSaved(rating, comment.trim() || null);
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const displayStar = hovered || rating;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Feedback &amp; Rating
            </h3>
            <p className="line-clamp-1 text-xs text-slate-500">{topic}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="rounded-2xl bg-slate-50 p-4 text-center">
            <p className="text-xs font-semibold text-slate-600">
              How happy are you with your project?
            </p>
            <div className="mt-3 flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => setRating(star)}
                  className="transition-transform hover:scale-110 focus:outline-none"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`h-8 w-8 transition-colors ${
                      star <= displayStar
                        ? "fill-spark-400 text-spark-400"
                        : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs font-bold text-amber-600">
              {RATING_LABELS[displayStar]}
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Share your experience{" "}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What did you like most? Any tips for us?"
              className="input-field resize-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              <CheckCircle2 className="h-4 w-4" />
              {saving ? "Saving..." : "Submit Feedback"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
