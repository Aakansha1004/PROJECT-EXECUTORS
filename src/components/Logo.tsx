import Link from "next/link";

interface LogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
  inverted?: boolean;
}

export function LogoMark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dims =
    size === "sm"
      ? "h-10 w-10"
      : size === "lg"
      ? "h-14 w-14"
      : "h-11 w-11";

  return (
    <div
      className={`${dims} logo-badge relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-white p-0.5 shadow-sm`}
    >
      <img
        src="/logo.png"
        alt="YOUR PE's logo"
        className="h-full w-full object-contain"
      />
    </div>
  );
}

export function Logo({
  href = "/",
  size = "md",
  showSubtitle = true,
  inverted = false,
}: LogoProps) {
  const titleClass =
    size === "sm"
      ? "text-base"
      : size === "lg"
      ? "text-2xl"
      : "text-lg";

  const content = (
    <span className="inline-flex items-center gap-2.5 group">
      <LogoMark size={size} />
      <span className="flex flex-col leading-none">
        <span
          className={`${titleClass} inline-flex items-baseline gap-2 font-black tracking-tight [-webkit-text-stroke:0.45px_currentColor] ${
            inverted ? "text-white" : "text-slate-900"
          }`}
        >
          <span>YOUR</span>
          <span className={inverted ? "text-spark-300" : "text-brand-500"}>PE&apos;s</span>
        </span>
        {showSubtitle && (
          <span
            className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
              inverted ? "text-indigo-200" : "text-slate-500"
            }`}
          >
            Project Executors
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-xl">
      {content}
    </Link>
  );
}
