import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { LayoutGrid, LayoutList, Plus } from "lucide-react";
import { listRooms, deleteRoom } from "./api";
import type { Room } from "./types";
import RoomStatusBadge from "./RoomStatusBadge";
import RoomGridDashboard from "./RoomGridDashboard";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const statusFilters = [
  { label: "Tất cả", value: "" },
  { label: "Trống", value: "VACANT" },
  { label: "Đang thuê", value: "OCCUPIED" },
  { label: "Đang sửa", value: "REPAIR" },
];

export default function RoomsListPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [deleteTarget, setDeleteTarget] = useState<Room | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setRooms(
      await listRooms({ search, status: statusFilter || undefined }),
    );
    setLoading(false);
  }, [search, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDelete(room: Room) {
    setDeleteTarget(room);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteRoom(deleteTarget.id);
      toast.success(`Đã xoá phòng ${deleteTarget.roomNumber}`);
      load();
    } catch {
      toast.error("Xoá phòng thất bại. Vui lòng thử lại.");
    } finally {
      setDeleteTarget(null);
    }
  }

  const stats = {
    total: rooms.length,
    vacant: rooms.filter((r) => r.status === "VACANT").length,
    occupied: rooms.filter((r) => r.status === "OCCUPIED").length,
    repair: rooms.filter((r) => r.status === "REPAIR").length,
  };

  return (
    <div className="space-y-5">
      {/* Confirm delete dialog */}
      <ConfirmDialog
        open={deleteTarget !== null}
        title={`Xoá phòng ${deleteTarget?.roomNumber}?`}
        description="Hành động này không thể hoàn tác. Tất cả dữ liệu liên quan đến phòng này sẽ bị xoá."
        confirmLabel="Xoá phòng"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2B211A]">Quản lý Phòng</h1>
          <p className="mt-1 text-sm text-[#8A7A68]">
            Theo dõi và quản lý tất cả các phòng trọ.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="flex rounded-lg border border-[#E8DFD3] bg-[#FFFDF9] overflow-hidden shadow-xs">
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm transition-colors ${
                viewMode === "list"
                  ? "bg-[#7C4A2D] text-white"
                  : "text-[#8A7A68] hover:bg-[#FAF6F0] hover:text-[#2B211A]"
              }`}
              title="Dạng danh sách"
            >
              <LayoutList size={16} />
              <span className="hidden sm:inline">Danh sách</span>
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm transition-colors ${
                viewMode === "grid"
                  ? "bg-[#7C4A2D] text-white"
                  : "text-[#8A7A68] hover:bg-[#FAF6F0] hover:text-[#2B211A]"
              }`}
              title="Dạng lưới"
            >
              <LayoutGrid size={16} />
              <span className="hidden sm:inline">Sơ đồ</span>
            </button>
          </div>
          <Link
            to="/owner/rooms/new"
            className="flex items-center gap-2 rounded-lg bg-[#7C4A2D] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#5E3820] transition-colors shadow-xs"
          >
            <Plus size={16} />
            Thêm phòng
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Tổng phòng", value: stats.total, color: "slate" },
          { label: "Đang trống", value: stats.vacant, color: "emerald" },
          { label: "Đang thuê", value: stats.occupied, color: "blue" },
          { label: "Đang sửa", value: stats.repair, color: "amber" },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-4 shadow-xs"
          >
            <p className="text-xs font-medium text-[#8A7A68]">{s.label}</p>
            <p
              className={`mt-1.5 text-2xl font-bold ${
                s.color === "emerald"
                  ? "text-[#3D5A3D]"
                  : s.color === "blue"
                    ? "text-[#45556B]"
                    : s.color === "amber"
                      ? "text-[#8C6A34]"
                      : "text-[#2B211A]"
              }`}
            >
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search + Filter */}
      <div className="flex flex-wrap gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
          placeholder="Tìm số phòng..."
          className="flex-1 min-w-[180px] max-w-xs rounded-lg border border-[#E8DFD3] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2B211A] placeholder-[#8A7A68] focus:border-[#7C4A2D] focus:outline-none focus:ring-2 focus:ring-[#7C4A2D]/20"
        />
        <div className="flex gap-1.5">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                statusFilter === f.value
                  ? "bg-[#7C4A2D] text-white shadow-xs"
                  : "border border-[#E8DFD3] bg-[#FFFDF9] text-[#8A7A68] hover:bg-[#FAF6F0] hover:text-[#2B211A]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid view */}
      {viewMode === "grid" ? (
        <RoomGridDashboard
          rooms={rooms}
          loading={loading}
          statusFilter={statusFilter}
          onStatusFilter={setStatusFilter}
          onDelete={handleDelete}
        />
      ) : (
        /* Table / List view */
        <div className="overflow-hidden rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] shadow-xs">
          {loading ? (
            <div className="divide-y divide-[#FAF6F0]">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="h-4 w-12 animate-pulse rounded bg-[#FAF6F0]" />
                  <div className="h-4 w-10 animate-pulse rounded bg-[#FAF6F0]" />
                  <div className="h-4 w-16 animate-pulse rounded bg-[#FAF6F0]" />
                  <div className="h-4 w-20 animate-pulse rounded bg-[#FAF6F0]" />
                  <div className="h-6 w-20 animate-pulse rounded-full bg-[#FAF6F0]" />
                </div>
              ))}
            </div>
          ) : rooms.length === 0 ? (
            <div className="py-16 text-center">
              <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-[#FAF6F0] text-2xl">
                🏠
              </div>
              <p className="font-medium text-[#2B211A]">Chưa có phòng nào</p>
              <p className="mt-1 text-sm text-[#8A7A68]">
                Thêm phòng đầu tiên để bắt đầu quản lý.
              </p>
              <Link
                to="/owner/rooms/new"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#7C4A2D] px-4 py-2 text-sm font-medium text-white hover:bg-[#5E3820] shadow-xs"
              >
                + Thêm phòng
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-sm">
                  <thead className="bg-[#FAF6F0] text-left text-xs font-semibold uppercase tracking-wider text-[#8A7A68] border-b border-[#E8DFD3]">
                    <tr>
                      <th className="px-5 py-3.5">Số phòng</th>
                      <th className="px-5 py-3.5">Tầng</th>
                      <th className="px-5 py-3.5">Diện tích</th>
                      <th className="px-5 py-3.5">Giá/tháng</th>
                      <th className="px-5 py-3.5">Trạng thái</th>
                      <th className="px-5 py-3.5">Người thuê</th>
                      <th className="px-5 py-3.5">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8DFD3]/60">
                    {rooms.map((room) => (
                      <tr
                        key={room.id}
                        className="hover:bg-[#FAF6F0]/60 transition-colors"
                      >
                        <td className="px-5 py-3.5 font-semibold text-[#2B211A]">
                          {room.roomNumber}
                        </td>
                        <td className="px-5 py-3.5 text-[#8A7A68]">
                          Tầng {room.floor}
                        </td>
                        <td className="px-5 py-3.5 text-[#8A7A68]">
                          {room.area} m²
                        </td>
                        <td className="px-5 py-3.5 font-medium text-[#7C4A2D]">
                          {Number(room.price).toLocaleString("vi-VN")}đ
                        </td>
                        <td className="px-5 py-3.5">
                          <RoomStatusBadge status={room.status} />
                        </td>
                        <td className="px-5 py-3.5 text-[#8A7A68]">
                          {room.contracts?.[0]?.tenant.fullName || (
                            <span className="text-[#8A7A68]/40">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Link
                              to={`/owner/rooms/${room.id}`}
                              className="text-[#7C4A2D] hover:text-[#5E3820] font-medium"
                            >
                              Xem
                            </Link>
                            <Link
                              to={`/owner/rooms/${room.id}/edit`}
                              className="text-[#8A7A68] hover:text-[#2B211A] font-medium"
                            >
                              Sửa
                            </Link>
                            <button
                              onClick={() => handleDelete(room)}
                              className="text-[#A6483C] hover:text-[#8B342A] font-medium"
                            >
                              Xoá
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-[#E8DFD3]/60 md:hidden">
                {rooms.map((room) => (
                  <div key={room.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#2B211A]">
                            Phòng {room.roomNumber}
                          </span>
                          <RoomStatusBadge status={room.status} />
                        </div>
                        <p className="mt-0.5 text-xs text-[#8A7A68]">
                          Tầng {room.floor} · {room.area} m² ·{" "}
                          {Number(room.price).toLocaleString("vi-VN")}đ
                        </p>
                        {room.contracts?.[0] && (
                          <p className="mt-1 text-xs text-[#8A7A68]">
                            👤 {room.contracts[0].tenant.fullName}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-3 text-sm">
                        <Link
                          to={`/owner/rooms/${room.id}`}
                          className="text-[#7C4A2D] font-medium"
                        >
                          Xem
                        </Link>
                        <Link
                          to={`/owner/rooms/${room.id}/edit`}
                          className="text-[#8A7A68] font-medium"
                        >
                          Sửa
                        </Link>
                        <button
                          onClick={() => handleDelete(room)}
                          className="text-[#A6483C] font-medium"
                        >
                          Xoá
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <p className="text-right text-xs text-[#8A7A68]">
        Hiển thị {rooms.length} phòng
      </p>
    </div>
  );
}
