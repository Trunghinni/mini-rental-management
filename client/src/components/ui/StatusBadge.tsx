/**
 * StatusBadge — shared badge component dùng chung toàn app.
 * Variant mapped theo Prisma enums:
 *   success → VACANT, PAID, DONE
 *   info    → OCCUPIED, ACTIVE
 *   warning → REPAIR, EXPIRING, IN_PROGRESS, PENDING
 *   danger  → OVERDUE, TERMINATED, EXPIRED
 */

export type BadgeVariant = "success" | "info" | "warning" | "danger";

const variantClasses: Record<BadgeVariant, string> = {
  success: "bg-emerald-100 text-emerald-700 border-emerald-200",
  info: "bg-blue-100 text-blue-700 border-blue-200",
  warning: "bg-amber-100 text-amber-700 border-amber-200",
  danger: "bg-rose-100 text-rose-700 border-rose-200",
};

interface StatusBadgeProps {
  variant: BadgeVariant;
  label: string;
  className?: string;
}

export default function StatusBadge({ variant, label, className = "" }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${variantClasses[variant]} ${className}`}
    >
      {label}
    </span>
  );
}
