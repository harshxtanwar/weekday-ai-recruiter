import { STATUS_STYLE, type Status } from "@/domain/ic";

export function StatusChip({ status }: { status: Status }) {
  return <span className={`chip ${STATUS_STYLE[status] ?? STATUS_STYLE["To be called"]}`}>{status}</span>;
}

export function FitBadge({ score }: { score: number }) {
  const tone = score >= 75 ? "bg-emerald-600" : score >= 50 ? "bg-amber-500" : "bg-rose-500";
  return (
    <span className={`inline-flex h-7 min-w-10 items-center justify-center rounded-full px-2 text-xs font-semibold text-white ${tone}`}>
      {score}
    </span>
  );
}
