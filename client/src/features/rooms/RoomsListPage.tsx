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
          <h1 className="text-2xl font-bold text-slate-900">Quản lý Phòng</h1>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi và quản lý tất cả các phòng trọ.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="flex rounded-lg border border-slate-200 bg-white overflow-hidden shadow-sm">
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm transition-colors ${
                viewMode === "list"
                  ? "bg-teal-700 text-white"
                  : "text-slate-500 hover:bg-slate-50"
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
                  ? "bg-teal-700 text-white"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
              title="Dạng lưới"
            >
              <LayoutGrid size={16} />
              <span className="hidden sm:inline">Sơ đồ</span>
            </button>
          </div>
          <Link
            to="/owner/rooms/new"
            className="flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors"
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
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="text-xs font-medium text-slate-400">{s.label}</p>
            <p
              className={`mt-1.5 text-2xl font-bold ${
                s.color === "emerald"
                  ? "text-emerald-600"
                  : s.color === "blue"
                    ? "text-blue-600"
                    : s.color === "amber"
                      ? "text-amber-600"
                      : "text-slate-800"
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
          className="flex-1 min-w-[180px] max-w-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
        />
        <div className="flex gap-1.5">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                statusFilter === f.value
                  ? "bg-teal-700 text-white"
                  : "border border-slate-300 text-slate-600 hover:bg-slate-50"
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
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="divide-y divide-slate-50">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="h-4 w-12 animate-pulse rounded bg-slate-100" />
                  <div className="h-4 w-10 animate-pulse rounded bg-slate-100" />
                  <div className="h-4 w-16 animate-pulse rounded bg-slate-100" />
                  <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
                  <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
                </div>
              ))}
            </div>
          ) : rooms.length === 0 ? (
            <div className="py-16 text-center">
              <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-2xl">
                🏠
              </div>
              <p className="font-medium text-slate-700">Chưa có phòng nào</p>
              <p className="mt-1 text-sm text-slate-400">
                Thêm phòng đầu tiên để bắt đầu quản lý.
              </p>
              <Link
                to="/owner/rooms/new"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
              >
                + Thêm phòng
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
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
                  <tbody>
                    {rooms.map((room) => (
                      <tr
                        key={room.id}
                        className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-5 py-3.5 font-semibold text-slate-900">
                          {room.roomNumber}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          Tầng {room.floor}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {room.area} m²
                        </td>
                        <td className="px-5 py-3.5 font-medium text-teal-700">
                          {Number(room.price).toLocaleString("vi-VN")}đ
                        </td>
                        <td className="px-5 py-3.5">
                          <RoomStatusBadge status={room.status} />
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {room.contracts?.[0]?.tenant.fullName || (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Link
                              to={`/owner/rooms/${room.id}`}
                              className="text-teal-600 hover:text-teal-700 font-medium"
                            >
                              Xem
                            </Link>
                            <Link
                              to={`/owner/rooms/${room.id}/edit`}
                              className="text-slate-600 hover:text-slate-800 font-medium"
                            >
                              Sửa
                            </Link>
                            <button
                              onClick={() => handleDelete(room)}
                              className="text-red-500 hover:text-red-700 font-medium"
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
              <div className="divide-y divide-slate-100 md:hidden">
                {rooms.map((room) => (
                  <div key={room.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            Phòng {room.roomNumber}
                          </span>
                          <RoomStatusBadge status={room.status} />
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">
                          Tầng {room.floor} · {room.area} m² ·{" "}
                          {Number(room.price).toLocaleString("vi-VN")}đ
                        </p>
                        {room.contracts?.[0] && (
                          <p className="mt-1 text-xs text-slate-500">
                            👤 {room.contracts[0].tenant.fullName}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-3 text-sm">
                        <Link
                          to={`/owner/rooms/${room.id}`}
                          className="text-teal-600 font-medium"
                        >
                          Xem
                        </Link>
                        <Link
                          to={`/owner/rooms/${room.id}/edit`}
                          className="text-slate-600 font-medium"
                        >
                          Sửa
                        </Link>
                        <button
                          onClick={() => handleDelete(room)}
                          className="text-red-500 font-medium"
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

      <p className="text-right text-xs text-slate-400">
        Hiển thị {rooms.length} phòng
      </p>
    </div>
  );
}
