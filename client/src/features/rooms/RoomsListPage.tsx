import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listRooms, deleteRoom } from "./api";
import type { Room } from "./types";
import RoomStatusBadge from "./RoomStatusBadge";

export default function RoomsListPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setRooms(await listRooms({ search }));
    setLoading(false);
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);


  async function handleDelete(id: string) {
    if (!confirm("Xoá phòng này?")) return;
    await deleteRoom(id);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-slate-900">Quản lý Phòng</h1>
        <Link
          to="/owner/rooms/new"
          className="bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          + Thêm phòng
        </Link>
      </div>

      <div className="flex gap-2 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
          placeholder="Tìm số phòng..."
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm flex-1 max-w-xs"
        />
        <button
          onClick={load}
          className="border border-slate-300 rounded-lg px-4 py-2 text-sm"
        >
          Lọc
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3">Số phòng</th>
              <th className="px-4 py-3">Tầng</th>
              <th className="px-4 py-3">Diện tích</th>
              <th className="px-4 py-3">Giá</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Người thuê</th>
              <th className="px-4 py-3">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-6 text-center text-slate-400"
                >
                  Đang tải...
                </td>
              </tr>
            ) : rooms.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-6 text-center text-slate-400"
                >
                  Chưa có phòng nào
                </td>
              </tr>
            ) : (
              rooms.map((room) => (
                <tr key={room.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium">{room.roomNumber}</td>
                  <td className="px-4 py-3">Tầng {room.floor}</td>
                  <td className="px-4 py-3">{room.area}</td>
                  <td className="px-4 py-3">
                    {Number(room.price).toLocaleString("vi-VN")}đ
                  </td>
                  <td className="px-4 py-3">
                    <RoomStatusBadge status={room.status} />
                  </td>
                  <td className="px-4 py-3">
                    {room.contracts?.[0]?.tenant.fullName || "-"}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/owner/rooms/${room.id}`}
                      className="text-teal-600 mr-3"
                    >
                      Xem
                    </Link>
                    <Link
                      to={`/owner/rooms/${room.id}/edit`}
                      className="text-slate-600 mr-3"
                    >
                      Sửa
                    </Link>
                    <button
                      onClick={() => handleDelete(room.id)}
                      className="text-red-500"
                    >
                      Xoá
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
