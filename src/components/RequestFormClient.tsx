"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  MessageSquareText,
  Calendar,
  Tag,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Send,
  Clock,
  ShieldCheck,
  X,
} from "lucide-react";
import { BUDGET_RANGES, PROJECT_TYPES, THEMES } from "@/lib/constants";
import { formatShortDate, toDateInputValue } from "@/lib/format";

interface AppliedCoupon {
  code: string;
  discountPercent: number;
}

export function RequestFormClient() {
  const router = useRouter();

  const [topic, setTopic] = useState("");
  const [theme, setTheme] = useState<string>("Science");
  const [projectType, setProjectType] = useState<string>("PPT");
  const [deadline, setDeadline] = useState<string>(() => toDateInputValue(6));
  const [budgetRange, setBudgetRange] = useState<string>(BUDGET_RANGES[1]);
  const [specialRequirements, setSpecialRequirements] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [couponStatus, setCouponStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleApplyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponStatus({ type: "error", message: "Enter a coupon code first." });
      return;
    }
    setCheckingCoupon(true);
    setCouponStatus(null);
    try {
      const res = await fetch(
        `/api/coupons/validate?code=${encodeURIComponent(code)}`
      );
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setAppliedCoupon(null);
        setCouponStatus({
          type: "error",
          message: data.error ?? "Invalid or expired coupon code.",
        });
        return;
      }
      setAppliedCoupon({
        code: data.code,
        discountPercent: data.discountPercent,
      });
      setCouponStatus({
        type: "success",
        message: `${data.code} noted (${data.discountPercent}% off) — Admin will apply it when quoting in chat!`,
      });
    } catch {
      setCouponStatus({
        type: "error",
        message: "Could not verify coupon right now.",
      });
    } finally {
      setCheckingCoupon(false);
    }
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponStatus(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          theme,
          projectType,
          deadline,
          budgetRange,
          couponCode: appliedCoupon?.code ?? null,
          specialRequirements: specialRequirements.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error ?? "Could not submit your request.");
        return;
      }
      router.push(`/requests/${data.request.id}?created=1`);
      router.refresh();
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
      {/* Left: Request Form */}
      <div className="space-y-5 lg:col-span-7">
        <div className="card p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Project Details
              </h2>
              <p className="text-xs text-slate-500">
                Share your requirements and start chatting with Admin right after submitting.
              </p>
            </div>
          </div>

          {submitError && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Project Topic <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Renewable Energy Smart City Model"
                className="input-field"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Theme <span className="text-rose-500">*</span>
                </label>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  className="input-field"
                >
                  {THEMES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Project Type <span className="text-rose-500">*</span>
                </label>
                <select
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="input-field"
                >
                  {PROJECT_TYPES.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Deadline <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="date"
                    required
                    min={toDateInputValue(0)}
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Preferred Budget Range (₹) <span className="text-rose-500">*</span>
                </label>
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="input-field"
                >
                  {BUDGET_RANGES.map((range) => (
                    <option key={range} value={range}>
                      {range}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Coupon Code */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Coupon / Discount Code{" "}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Try STUDENT10 or WELCOME15"
                    className="input-field pl-10 uppercase"
                    disabled={Boolean(appliedCoupon)}
                  />
                </div>
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="btn-secondary shrink-0 px-3.5 text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <X className="h-4 w-4" />
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={checkingCoupon}
                    className="btn-secondary shrink-0 px-4"
                  >
                    {checkingCoupon ? "Checking..." : "Apply"}
                  </button>
                )}
              </div>
              {couponStatus && (
                <p
                  className={`mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium ${
                    couponStatus.type === "success"
                      ? "text-emerald-700"
                      : "text-rose-600"
                  }`}
                >
                  {couponStatus.type === "success" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5" />
                  )}
                  {couponStatus.message}
                </p>
              )}
              {!appliedCoupon && !couponStatus && (
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Available codes: <span className="font-semibold text-slate-600">STUDENT10</span> (10%),{" "}
                  <span className="font-semibold text-slate-600">WELCOME15</span> (15%),{" "}
                  <span className="font-semibold text-slate-600">GROUP20</span> (20%)
                </p>
              )}
            </div>

            {/* Special Requirements */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Special Requirements{" "}
                <span className="font-normal text-slate-400">
                  (custom designs, charts, viva notes, etc.)
                </span>
              </label>
              <textarea
                rows={4}
                value={specialRequirements}
                onChange={(e) => setSpecialRequirements(e.target.value)}
                placeholder="Describe slide count, charts, diagrams, APA citations, color theme, or extra details to discuss with Admin..."
                className="input-field resize-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right: Discuss with Admin Panel */}
      <div className="lg:col-span-5">
        <div className="card sticky top-24 overflow-hidden">
          <div className="bg-gradient-to-br from-brand-600 via-brand-500 to-blue-600 p-5 text-white">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
                <MessageSquareText className="h-4.5 w-4.5 text-spark-300" />
              </div>
              <div>
                <p className="text-sm font-bold">Direct Admin Chat</p>
                <p className="text-[11px] text-indigo-100">
                  No rigid pricing formula
                </p>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs font-medium text-indigo-100">
                How your price is decided
              </p>
              <p className="mt-1 text-xl font-extrabold leading-snug tracking-tight">
                Discuss directly with Admin &amp; confirm a fair price in chat
              </p>
            </div>
          </div>

          <div className="p-5">
            <div className="space-y-3 rounded-2xl bg-slate-50 p-4 text-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Request Summary
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Theme</span>
                <span className="font-semibold text-slate-800">{theme}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Project Type</span>
                <span className="font-semibold text-slate-800">{projectType}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Deadline</span>
                <span className="font-semibold text-slate-800">
                  {deadline ? formatShortDate(deadline) : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Preferred Budget</span>
                <span className="font-bold text-brand-600">{budgetRange}</span>
              </div>
              {appliedCoupon && (
                <div className="flex items-center justify-between gap-2 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-emerald-700">
                  <span className="font-semibold">Coupon noted</span>
                  <span className="font-bold">
                    {appliedCoupon.code} ({appliedCoupon.discountPercent}% off)
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2.5 text-xs text-slate-600">
              <div className="flex items-start gap-2.5">
                <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                <p>
                  Submitting opens a <strong>private chat room</strong> with our Admin immediately so you can share details freely.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <p>
                  We will discuss your scope and confirm your final price within <strong>24 hours</strong>.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <p>
                  Work starts only after both sides agree on the final price and deliverables in chat.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary mt-5 w-full py-3 text-sm"
            >
              {submitting ? "Opening Admin Chat..." : "Submit & Chat with Admin"}
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
