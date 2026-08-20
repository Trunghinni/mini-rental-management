import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getContract, terminateContract } from "./api";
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

export default function ContractDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      getContract(id)
        .then(setContract)
        .finally(() => setLoading(false));
    }
  }, [id]);

  async function handleTerminate() {
    if (!id) return;
    if (
      !confirm(
        "Xác nhận thanh lý hợp đồng này? Phòng sẽ được chuyển về trạng thái Trống.",
      )
    )
      return;
    try {
      await terminateContract(id);
      navigate("/owner/contracts");
    } catch (err: any) {
      alert(err?.response?.data?.message || "Có lỗi xảy ra");
    }
  }

  if (loading) {
    return <div className="text-slate-400">Đang tải...</div>;
  }

  if (!contract) {
    return <div className="text-slate-400">Không tìm thấy hợp đồng</div>;
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/owner/contracts"
            className="text-slate-400 hover:text-slate-600"
          >
            ← Danh sách hợp đồng
          </Link>
          <h1 className="text-xl font-bold text-slate-900">
            Hợp đồng — Phòng {contract.room?.roomNumber}
          </h1>
          <span
            className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[contract.status]}`}
          >
            {STATUS_LABELS[contract.status]}
          </span>
        </div>
        {contract.status !== "TERMINATED" && (
          <button
            onClick={() => void handleTerminate()}
            className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100"
          >
            Thanh lý hợp đồng
          </button>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <div className="text-xs text-slate-400 mb-1">Phòng</div>
            <div className="font-medium">{contract.room?.roomNumber}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1">Người thuê</div>
            <div className="font-medium">{contract.tenant?.fullName}</div>
            <div className="text-sm text-slate-500">
              {contract.tenant?.phone}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1">Ngày bắt đầu</div>
            <div>
              {new Date(contract.startDate).toLocaleDateString("vi-VN")}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1">Ngày kết thúc</div>
            <div>{new Date(contract.endDate).toLocaleDateString("vi-VN")}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1">Giá thuê/tháng</div>
            <div className="font-medium text-teal-700">
              {Number(contract.monthlyRent).toLocaleString("vi-VN")}đ
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1">Tiền đặt cọc</div>
            <div>{Number(contract.deposit).toLocaleString("vi-VN")}đ</div>
          </div>
        </div>

        {contract.invoices && contract.invoices.length > 0 && (
          <div>
            <h2 className="font-medium text-slate-800 mb-3">Hóa đơn</h2>
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500 text-left">
                  <tr>
                    <th className="px-4 py-2">Tháng/Năm</th>
                    <th className="px-4 py-2">Tổng tiền</th>
                    <th className="px-4 py-2">Trạng thái</th>
                    <th className="px-4 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {contract.invoices.map((inv) => (
                    <tr key={inv.id} className="border-t border-slate-100">
                      <td className="px-4 py-2">
                        {inv.month}/{inv.year}
                      </td>
                      <td className="px-4 py-2">
                        {Number(inv.totalAmount).toLocaleString("vi-VN")}đ
                      </td>
                      <td className="px-4 py-2">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            inv.status === "PAID"
                              ? "bg-green-100 text-green-700"
                              : inv.status === "OVERDUE"
                                ? "bg-red-100 text-red-600"
                                : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {inv.status === "PAID"
                            ? "Đã thanh toán"
                            : inv.status === "OVERDUE"
                              ? "Quá hạn"
                              : "Chưa thanh toán"}
                        </span>
                      </td>
                      <td className="px-4 py-2">
                        <Link
                          to={`/owner/invoices/${inv.id}`}
                          className="text-teal-600 text-xs"
                        >
                          Xem
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
