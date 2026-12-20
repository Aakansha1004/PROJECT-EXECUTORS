import { STATUS_META, type ProjectStatus } from "@/lib/constants";

export function StatusBadge({ status }: { status: string }) {
  const meta =
    STATUS_META[status as ProjectStatus] ?? {
      label: status,
      className: "bg-slate-100 text-slate-700 border-slate-200",
      dotClassName: "bg-slate-500",
      description: "",
    };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.className}`}
      title={meta.description}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClassName}`} />
      {meta.label}
    </span>
  );
}
