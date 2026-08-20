import { useEffect, useState } from "react";
import { useAuth } from "../../context/useAuth";
import { getMyContract, getMyInvoices } from "./api";

export default function TenantPortalPage() {
  const { user, logout } = useAuth();
  const [contract, setContract] = useState<any>(null);
  const [invoices, setInvoices] = useState<any[]>([]);

  useEffect(() => {
    getMyContract()
      .then(setContract)
      .catch(() => setContract(null));
    getMyInvoices()
      .then(setInvoices)
      .catch(() => setInvoices([]));
  }, []);

  const currentInvoice = invoices.find((i) => i.status !== "PAID");

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center text-white text-xl">
            🏠
          </div>
          <div>
            <h1 className="font-bold text-slate-900 leading-tight">
              BoardingSaaS
            </h1>
            <p className="text-xs text-slate-500">Cổng thông tin người thuê</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-sm font-semibold text-slate-800">
              {user?.fullName}
            </div>
            <div className="text-xs text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full inline-block font-medium">
              Khách thuê phòng
            </div>
          </div>
          <button
            onClick={logout}
            className="text-sm text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg font-medium transition-colors"
          >
            Đăng xuất
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-teal-700 to-teal-900 rounded-2xl p-6 text-white shadow-md flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-1">
              Xin chào, {user?.fullName}! 👋
            </h2>
            <p className="text-teal-100 text-sm">
              Chào mừng bạn đến với hệ thống quản lý thuê phòng. Bạn có thể theo
              dõi hóa đơn và gửi yêu cầu sửa chữa tại đây.
            </p>
          </div>
          <div className="hidden sm:block text-5xl">🏢</div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">
              📄 Hợp đồng thuê
            </div>
            <div className="text-lg font-bold text-slate-800">
              {contract
                ? `Phòng ${contract.room.roomNumber}`
                : "Chưa có hợp đồng"}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {contract
                ? `Hiệu lực đến ${new Date(contract.endDate).toLocaleDateString("vi-VN")}`
                : "Liên hệ chủ trọ để kích hoạt phòng"}
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">
              🧾 Hóa đơn tháng này
            </div>
            <div className="text-lg font-bold text-slate-800">
              {currentInvoice
                ? `${Number(currentInvoice.totalAmount).toLocaleString("vi-VN")}đ`
                : "Không có hóa đơn"}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {currentInvoice
                ? `Hạn: ${new Date(currentInvoice.dueDate).toLocaleDateString("vi-VN")}`
                : ""}
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">
              🔧 Yêu cầu hỗ trợ
            </div>
            <div className="text-lg font-bold text-slate-800">0 yêu cầu</div>
            <p className="text-xs text-slate-400 mt-1">
              Tất cả dịch vụ hoạt động tốt
            </p>
          </div>
        </div>

        {/* Informational Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 text-base mb-3">
            Thông tin tài khoản
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 block text-xs">Họ và tên:</span>
              <span className="font-medium text-slate-800">
                {user?.fullName}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 block text-xs">Email:</span>
              <span className="font-medium text-slate-800">{user?.email}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 block text-xs">
                Vai trò hệ thống:
              </span>
              <span className="font-medium text-teal-700">
                Người thuê (TENANT)
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 block text-xs">Trạng thái:</span>
              <span className="font-medium text-emerald-600">Đã kích hoạt</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
