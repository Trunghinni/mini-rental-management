import { useNavigate } from "react-router-dom";
import RoomStatusBadge from "./RoomStatusBadge";
import type { Room } from "./types";
import { Trash2 } from "lucide-react";

const borderColorMap: Record<string, string> = {
  VACANT: "border-l-emerald-400",
  OCCUPIED: "border-l-blue-400",
  REPAIR: "border-l-amber-400",
};

const statusFilters = [
  { label: "Tất cả", value: "" },
  { label: "Trống", value: "VACANT" },
  { label: "Đang thuê", value: "OCCUPIED" },
  { label: "Đang sửa", value: "REPAIR" },
];

interface RoomGridDashboardProps {
  rooms: Room[];
  loading: boolean;
  statusFilter: string;
  onStatusFilter: (v: string) => void;
  onDelete?: (room: Room) => void;
}

export default function RoomGridDashboard({
  rooms,
  loading,
  statusFilter,
  onStatusFilter,
  onDelete,
}: RoomGridDashboardProps) {
  const navigate = useNavigate();

  const filtered = statusFilter
    ? rooms.filter((r) => r.status === statusFilter)
    : rooms;

  return (
    <div className="space-y-4">
      {/* Quick filter tabs */}
      <div className="flex flex-wrap gap-1.5">
        {statusFilters.map((f) => (
          <button
            key={f.value}
            onClick={() => onStatusFilter(f.value)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              statusFilter === f.value
                ? "bg-teal-700 text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {f.label}
            {f.value === "" && (
              <span className="ml-1.5 text-xs opacity-70">({rooms.length})</span>
            )}
            {f.value === "VACANT" && (
              <span className="ml-1.5 text-xs opacity-70">
                ({rooms.filter((r) => r.status === "VACANT").length})
              </span>
            )}
            {f.value === "OCCUPIED" && (
              <span className="ml-1.5 text-xs opacity-70">
                ({rooms.filter((r) => r.status === "OCCUPIED").length})
              </span>
            )}
            {f.value === "REPAIR" && (
              <span className="ml-1.5 text-xs opacity-70">
                ({rooms.filter((r) => r.status === "REPAIR").length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="h-5 w-12 rounded bg-slate-100" />
              <div className="mt-2 h-3 w-10 rounded bg-slate-50" />
              <div className="mt-3 h-3 w-16 rounded bg-slate-50" />
              <div className="mt-2 h-5 w-20 rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white py-16 text-center shadow-sm">
          <p className="text-slate-500">Không có phòng nào phù hợp</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((room) => {
            const borderColor = borderColorMap[room.status] ?? "border-l-slate-300";
            const tenantName = room.contracts?.[0]?.tenant?.fullName;

            return (
              <div
                key={room.id}
                onClick={() => navigate(`/owner/rooms/${room.id}`)}
                className={`group relative cursor-pointer rounded-xl border border-slate-200 border-l-4 bg-white p-4 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 ${borderColor}`}
              >
                {/* Delete button */}
                {onDelete && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(room);
                    }}
                    className="absolute right-2 top-2 hidden group-hover:flex h-6 w-6 items-center justify-center rounded-md text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors"
                    title="Xoá phòng"
                  >
                    <Trash2 size={12} />
                  </button>
                )}

                {/* Room number */}
                <div className="font-bold text-slate-900 text-base leading-tight">
                  Phòng {room.roomNumber}
                </div>

                {/* Floor */}
                <div className="mt-0.5 text-xs text-slate-400">
                  Tầng {room.floor} · {Number(room.area)}m²
                </div>

                {/* Price */}
                <div className="mt-2 text-sm font-semibold text-teal-700">
                  {Number(room.price).toLocaleString("vi-VN")}đ
                </div>

                {/* Status badge */}
                <div className="mt-2">
                  <RoomStatusBadge status={room.status} />
                </div>

                {/* Tenant name if occupied */}
                {tenantName && (
                  <div className="mt-2 truncate text-xs text-slate-500">
                    👤 {tenantName}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
