/**
 * Skeleton — loading placeholder components dùng Tailwind animate-pulse
 */

interface SkeletonProps {
  className?: string;
}

/** Skeleton block cơ bản */
export default function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-100 ${className}`}
    />
  );
}

/** Skeleton cho card */
export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
      <Skeleton className="mt-3 h-7 w-24" />
    </div>
  );
}

/** Skeleton row cho table */
export function SkeletonRow({ cols = 5 }: { cols?: number }) {
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      {Array.from({ length: cols }).map((_, i) => (
        <Skeleton
          key={i}
          className={`h-4 ${i === 0 ? "w-12" : i === cols - 1 ? "w-20" : "w-16"}`}
        />
      ))}
    </div>
  );
}

/** Skeleton cho list items */
export function SkeletonList({ rows = 4, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="divide-y divide-slate-50 rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} cols={cols} />
      ))}
    </div>
  );
}
