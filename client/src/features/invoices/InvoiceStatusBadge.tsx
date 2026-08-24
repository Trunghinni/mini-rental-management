import StatusBadge from "../../components/ui/StatusBadge";
import type { BadgeVariant } from "../../components/ui/StatusBadge";

const map: Record<string, { label: string; variant: BadgeVariant }> = {
  UNPAID: { label: "Chưa thanh toán", variant: "warning" },
  PAID: { label: "Đã thanh toán", variant: "success" },
  OVERDUE: { label: "Quá hạn", variant: "danger" },
};

export default function InvoiceStatusBadge({
  status,
}: {
  status: string;
}) {
  const s = map[status] ?? { label: status, variant: "info" as BadgeVariant };
  return <StatusBadge variant={s.variant} label={s.label} />;
}
