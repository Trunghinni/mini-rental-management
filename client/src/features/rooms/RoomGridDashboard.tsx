import { useNavigate } from "react-router-dom";
import RoomStatusBadge from "./RoomStatusBadge";
import type { Room } from "./types";
import { Trash2, ImageOff } from "lucide-react";
import { getImageUrl } from "../../services/api";

const borderColorMap: Record<string, string> = {
  VACANT: "border-l-[#5C7A5C]",
  OCCUPIED: "border-l-[#5C7089]",
  REPAIR: "border-l-[#B08D57]",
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
                ? "bg-[#7C4A2D] text-white shadow-xs"
                : "bg-[#FFFDF9] border border-[#E8DFD3] text-[#8A7A68] hover:bg-[#FAF6F0] hover:text-[#2B211A]"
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
              className="animate-pulse rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-4 shadow-xs"
            >
              <div className="h-28 w-full rounded-lg bg-[#FAF6F0] mb-3" />
              <div className="h-5 w-12 rounded bg-[#FAF6F0]" />
              <div className="mt-2 h-3 w-10 rounded bg-[#FAF6F0]" />
              <div className="mt-3 h-3 w-16 rounded bg-[#FAF6F0]" />
              <div className="mt-2 h-5 w-20 rounded-full bg-[#FAF6F0]" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] py-16 text-center shadow-xs">
          <p className="text-[#8A7A68]">Không có phòng nào phù hợp</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((room) => {
            const borderColor = borderColorMap[room.status] ?? "border-l-[#E8DFD3]";
            const tenantName = room.contracts?.[0]?.tenant?.fullName;
            const hasImage = room.images && room.images.length > 0;

            return (
              <div
                key={room.id}
                onClick={() => navigate(`/owner/rooms/${room.id}`)}
                className={`group relative cursor-pointer rounded-xl border border-[#E8DFD3] border-l-4 bg-[#FFFDF9] p-3 sm:p-4 shadow-xs transition-all hover:shadow-md hover:-translate-y-0.5 flex flex-col justify-between ${borderColor}`}
              >
                {/* Delete button */}
                {onDelete && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(room);
                    }}
                    className="absolute right-2 top-2 z-10 hidden group-hover:flex h-6 w-6 items-center justify-center rounded-md bg-white/80 backdrop-blur-xs text-[#8A7A68] hover:bg-rose-50 hover:text-rose-600 transition-colors shadow-2xs"
                    title="Xoá phòng"
                  >
                    <Trash2 size={12} />
                  </button>
                )}

                <div>
                  {/* Image Thumbnail */}
                  <div className="mb-2.5 h-28 sm:h-32 w-full overflow-hidden rounded-lg bg-[#FAF6F0] relative border border-[#E8DFD3]/60">
                    {hasImage ? (
                      <img
                        src={getImageUrl(room.images![0])}
                        alt={`Phòng ${room.roomNumber}`}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full flex flex-col items-center justify-center text-[#8A7A68]/50 bg-[#FAF6F0]">
                        <ImageOff size={22} className="mb-1 text-[#8A7A68]/40" />
                        <span className="text-[10px] font-medium">Chưa có ảnh</span>
                      </div>
                    )}
                    {room.images && room.images.length > 1 && (
                      <span className="absolute bottom-1.5 right-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                        +{room.images.length - 1}
                      </span>
                    )}
                  </div>

                  {/* Room number */}
                  <div className="font-bold text-[#2B211A] text-base leading-tight">
                    Phòng {room.roomNumber}
                  </div>

                  {/* Floor */}
                  <div className="mt-0.5 text-xs text-[#8A7A68]">
                    Tầng {room.floor} · {Number(room.area)}m²
                  </div>

                  {/* Price */}
                  <div className="mt-1.5 text-sm font-semibold text-[#7C4A2D]">
                    {Number(room.price).toLocaleString("vi-VN")}đ
                  </div>
                </div>

                <div className="mt-2.5 pt-2 border-t border-[#E8DFD3]/60">
                  {/* Status badge */}
                  <div>
                    <RoomStatusBadge status={room.status} />
                  </div>

                  {/* Tenant name if occupied */}
                  {tenantName && (
                    <div className="mt-1.5 truncate text-xs text-[#8A7A68]">
                      👤 {tenantName}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
