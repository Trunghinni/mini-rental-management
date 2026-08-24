import StatusBadge from "../../components/ui/StatusBadge";
import type { BadgeVariant } from "../../components/ui/StatusBadge";

const statusMap: Record<string, { label: string; variant: BadgeVariant }> = {
  VACANT: { label: "Trống", variant: "success" },
  OCCUPIED: { label: "Đang thuê", variant: "info" },
  REPAIR: { label: "Đang sửa chữa", variant: "warning" },
};

export default function RoomStatusBadge({
  status,
}: {
  status: keyof typeof statusMap;
}) {
  const s = statusMap[status] ?? { label: status, variant: "info" as BadgeVariant };
  return <StatusBadge variant={s.variant} label={s.label} />;
}
