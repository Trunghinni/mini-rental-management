import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listContracts, terminateContract } from "./api";
import type { Contract, ContractStatus } from "./types";

const STATUS_LABELS: Record<ContractStatus, string> = {
  ACTIVE: "Đang hiệu lực",
  EXPIRING: "Sắp hết hạn",
  EXPIRED: "Đã hết hạn",
  TERMINATED: "Đã thanh lý",
};

const STATUS_COLORS: Record<ContractStatus, string> = {
  ACTIVE: "bg-green-100 text-green-700",
  EXPIRING: "bg-yellow-100 text-yellow-700",
  EXPIRED: "bg-slate-100 text-slate-600",
  TERMINATED: "bg-red-100 text-red-600",
};

export default function ContractsListPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      setContracts(
        await listContracts({
          search: search || undefined,
          status: statusFilter || undefined,
        }),
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleTerminate(id: string) {
    if (
      !confirm(
        "Xác nhận thanh lý hợp đồng này? Phòng sẽ được chuyển về trạng thái Trống.",
      )
    )
      return;
    try {
      await terminateContract(id);
      await load();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Có lỗi xảy ra");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-slate-900">Quản lý Hợp đồng</h1>
        <Link
          to="/owner/contracts/new"
          className="bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          + Tạo hợp đồng
        </Link>
      </div>

      <div className="flex gap-2 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && void load()}
          placeholder="Tìm số phòng, tên người thuê..."
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm flex-1 max-w-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="ACTIVE">Đang hiệu lực</option>
          <option value="EXPIRING">Sắp hết hạn</option>
          <option value="EXPIRED">Đã hết hạn</option>
          <option value="TERMINATED">Đã thanh lý</option>
        </select>
        <button
          onClick={() => void load()}
          className="border border-slate-300 rounded-lg px-4 py-2 text-sm"
        >
          Lọc
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3">Phòng</th>
              <th className="px-4 py-3">Người thuê</th>
              <th className="px-4 py-3">Ngày bắt đầu</th>
              <th className="px-4 py-3">Ngày kết thúc</th>
              <th className="px-4 py-3">Giá thuê</th>
              <th className="px-4 py-3">Trạng thái</th>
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
            ) : contracts.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-6 text-center text-slate-400"
                >
                  Chưa có hợp đồng nào
                </td>
              </tr>
            ) : (
              contracts.map((c) => (
                <tr key={c.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium">
                    {c.room?.roomNumber || c.roomId}
                  </td>
                  <td className="px-4 py-3">
                    {c.tenant?.fullName || c.tenantId}
                  </td>
                  <td className="px-4 py-3">
                    {new Date(c.startDate).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="px-4 py-3">
                    {new Date(c.endDate).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="px-4 py-3">
                    {Number(c.monthlyRent).toLocaleString("vi-VN")}đ
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[c.status]}`}
                    >
                      {STATUS_LABELS[c.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex items-center gap-3">
                    <Link
                      to={`/owner/contracts/${c.id}`}
                      className="text-teal-600"
                    >
                      Xem
                    </Link>
                    {c.status !== "TERMINATED" && (
                      <button
                        onClick={() => void handleTerminate(c.id)}
                        className="text-red-500"
                      >
                        Thanh lý
                      </button>
                    )}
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
