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
  success:
    "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)] border-[var(--color-status-success-border)]",
  info:
    "bg-[var(--color-status-info-bg)] text-[var(--color-status-info-text)] border-[var(--color-status-info-border)]",
  warning:
    "bg-[var(--color-status-warning-bg)] text-[var(--color-status-warning-text)] border-[var(--color-status-warning-border)]",
  danger:
    "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-text)] border-[var(--color-status-danger-border)]",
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
