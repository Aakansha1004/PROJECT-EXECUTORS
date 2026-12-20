export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "₹0";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatShortDate(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatTime(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatDateTime(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "—";
  return `${formatShortDate(date)} · ${formatTime(date)}`;
}

export function daysUntilDeadline(deadlineInput: string | Date): number {
  const deadline =
    typeof deadlineInput === "string" ? new Date(deadlineInput) : deadlineInput;
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const startOfDeadline = new Date(
    deadline.getFullYear(),
    deadline.getMonth(),
    deadline.getDate()
  );
  const diffMs = startOfDeadline.getTime() - startOfToday.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getCountdownInfo(
  deadlineInput: string | Date,
  status?: string
): { label: string; tone: "urgent" | "warning" | "normal" | "done" } {
  if (status === "DELIVERED") {
    return { label: "Completed", tone: "done" };
  }
  const days = daysUntilDeadline(deadlineInput);
  if (days < 0) {
    return {
      label: `Overdue by ${Math.abs(days)}d`,
      tone: "urgent",
    };
  }
  if (days === 0) {
    return { label: "Due today", tone: "urgent" };
  }
  if (days === 1) {
    return { label: "Due tomorrow", tone: "urgent" };
  }
  if (days <= 3) {
    return { label: `Due in ${days} days`, tone: "warning" };
  }
  return { label: `Due in ${days} days`, tone: "normal" };
}

export function toDateInputValue(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
