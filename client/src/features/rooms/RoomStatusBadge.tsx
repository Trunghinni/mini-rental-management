const statusMap = {
  VACANT: { label: "Trống", cls: "bg-emerald-100 text-emerald-700" },
  OCCUPIED: { label: "Đang thuê", cls: "bg-blue-100 text-blue-700" },
  REPAIR: { label: "Đang sửa chữa", cls: "bg-amber-100 text-amber-700" },
};

export default function RoomStatusBadge({
  status,
}: {
  status: keyof typeof statusMap;
}) {
  const s = statusMap[status];
  return (
    <span className={`text-xs px-2 py-1 rounded-full font-medium ${s.cls}`}>
      {s.label}
    </span>
  );
}
