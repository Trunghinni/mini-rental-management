const map = {
  UNPAID: { label: "Chưa thanh toán", cls: "bg-amber-100 text-amber-700" },
  PAID: { label: "Đã thanh toán", cls: "bg-emerald-100 text-emerald-700" },
  OVERDUE: { label: "Quá hạn", cls: "bg-red-100 text-red-700" },
};
export default function InvoiceStatusBadge({
  status,
}: {
  status: keyof typeof map;
}) {
  const s = map[status];
  return (
    <span className={`text-xs px-2 py-1 rounded-full font-medium ${s.cls}`}>
      {s.label}
    </span>
  );
}
