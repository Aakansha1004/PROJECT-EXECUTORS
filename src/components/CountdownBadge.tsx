import { Clock, CheckCircle2, AlertTriangle } from "lucide-react";
import { getCountdownInfo } from "@/lib/format";

export function CountdownBadge({
  deadline,
  status,
}: {
  deadline: string | Date;
  status?: string;
}) {
  const info = getCountdownInfo(deadline, status);

  const styles = {
    urgent: "bg-rose-50 text-rose-700 border-rose-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    normal: "bg-slate-50 text-slate-600 border-slate-200",
    done: "bg-emerald-50 text-emerald-700 border-emerald-200",
  }[info.tone];

  const Icon =
    info.tone === "done"
      ? CheckCircle2
      : info.tone === "urgent"
      ? AlertTriangle
      : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${styles}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {info.label}
    </span>
  );
}
