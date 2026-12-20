export const ROLES = ["STUDENT", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const PROJECT_STATUSES = [
  "NEW",
  "CONFIRMED",
  "IN_PROGRESS",
  "DELIVERED",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const THEMES = [
  "Science",
  "Commerce",
  "Arts",
  "Business Studies",
  "Computer Science",
  "Other",
] as const;
export type Theme = (typeof THEMES)[number];

export const PROJECT_TYPES = [
  "Research",
  "PPT",
  "Model",
  "File/Report",
  "Other",
] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export const BUDGET_RANGES = [
  "₹100–₹500",
  "₹500–₹800",
  "₹800–₹1,500",
  "₹1,500–₹3,000",
  "₹3,000+",
] as const;
export type BudgetRange = (typeof BUDGET_RANGES)[number];

export const STATUS_META: Record<
  ProjectStatus,
  { label: string; className: string; dotClassName: string; description: string }
> = {
  NEW: {
    label: "New",
    className: "bg-sky-50 text-sky-700 border-sky-200",
    dotClassName: "bg-sky-500",
    description: "Waiting for admin review & price confirmation",
  },
  CONFIRMED: {
    label: "Confirmed",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dotClassName: "bg-amber-500",
    description: "Final price confirmed, ready to begin",
  },
  IN_PROGRESS: {
    label: "In Progress",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
    dotClassName: "bg-indigo-500",
    description: "Our team is actively building your project",
  },
  DELIVERED: {
    label: "Delivered",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClassName: "bg-emerald-500",
    description: "Completed and ready for download",
  },
};

export const THEME_COLORS: Record<string, string> = {
  Science: "bg-teal-50 text-teal-700 border-teal-200",
  Commerce: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Arts: "bg-pink-50 text-pink-700 border-pink-200",
  "Business Studies": "bg-amber-50 text-amber-700 border-amber-200",
  "Computer Science": "bg-violet-50 text-violet-700 border-violet-200",
  Other: "bg-slate-100 text-slate-700 border-slate-200",
};

export const SESSION_COOKIE_NAME = "ourpe_session";
