import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { getMyContract, getMyInvoices } from "./api";

export default function TenantHomePage() {
  const { user } = useAuth();
  const [contract, setContract] = useState<any>(null);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      getMyContract().then(setContract).catch(() => setContract(null)),
      getMyInvoices().then(setInvoices).catch(() => setInvoices([])),
    ]).finally(() => setLoading(false));
  }, []);

  const pendingInvoice = invoices.find((i) => i.status !== "PAID");
  const paidCount = invoices.filter((i) => i.status === "PAID").length;

  const statusBadge: Record<string, string> = {
    UNPAID: "bg-amber-100 text-amber-700",
    OVERDUE: "bg-red-100 text-red-700",
    PAID: "bg-emerald-100 text-emerald-700",
  };
  const statusLabel: Record<string, string> = {
    UNPAID: "Chưa thanh toán",
    OVERDUE: "Quá hạn",
    PAID: "Đã thanh toán",
  };

  return (
    <div className="space-y-5">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-600 via-teal-700 to-teal-900 p-6 text-white shadow-lg">
        <div className="relative z-10">
          <p className="text-sm font-medium text-teal-200">Xin chào,</p>
          <h1 className="mt-1 text-2xl font-bold">{user?.fullName} 👋</h1>
          <p className="mt-1 text-sm text-teal-100 leading-relaxed">
            Theo dõi phòng trọ, hóa đơn và gửi yêu cầu hỗ trợ ngay tại đây.
          </p>
        </div>
        <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/10" />
        <div className="absolute -bottom-10 right-16 h-24 w-24 rounded-full bg-white/10" />
        <div className="absolute -bottom-4 -left-4 h-20 w-20 rounded-full bg-white/5" />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {/* Contract */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>📄</span> Hợp đồng
          </div>
          <div className="mt-2 text-base font-bold text-slate-800 truncate">
            {loading ? (
              <span className="inline-block h-4 w-20 animate-pulse rounded bg-slate-100" />
            ) : contract ? (
              `Phòng ${contract.room.roomNumber}`
            ) : (
              "Chưa có"
            )}
          </div>
          {contract && !loading && (
            <p className="mt-0.5 text-xs text-slate-400 truncate">
              Đến {new Date(contract.endDate).toLocaleDateString("vi-VN")}
            </p>
          )}
        </div>

        {/* Pending Invoice */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>🧾</span> Hóa đơn
          </div>
          <div className="mt-2 text-base font-bold text-slate-800 truncate">
            {loading ? (
              <span className="inline-block h-4 w-20 animate-pulse rounded bg-slate-100" />
            ) : pendingInvoice ? (
              `${Number(pendingInvoice.totalAmount).toLocaleString("vi-VN")}đ`
            ) : (
              "Đã thanh toán"
            )}
          </div>
          {pendingInvoice && !loading && (
            <p className="mt-0.5 text-xs text-slate-400 truncate">
              Hạn {new Date(pendingInvoice.dueDate).toLocaleDateString("vi-VN")}
            </p>
          )}
        </div>

        {/* Paid count */}
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:col-span-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>✅</span> Đã thanh toán
          </div>
          <div className="mt-2 text-base font-bold text-emerald-600">
            {loading ? (
              <span className="inline-block h-4 w-16 animate-pulse rounded bg-slate-100" />
            ) : (
              `${paidCount} hóa đơn`
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-400">Tổng cộng</p>
        </div>
      </div>

      {/* Pending Invoice Alert */}
      {!loading && pendingInvoice && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${
            pendingInvoice.status === "OVERDUE"
              ? "border-red-200 bg-red-50"
              : "border-amber-200 bg-amber-50"
          }`}
        >
          <div className="min-w-0">
            <p
              className={`font-semibold text-sm truncate ${
                pendingInvoice.status === "OVERDUE"
                  ? "text-red-700"
                  : "text-amber-700"
              }`}
            >
              {pendingInvoice.status === "OVERDUE"
                ? "⚠️ Hóa đơn đã quá hạn!"
                : "🔔 Có hóa đơn cần thanh toán"}
            </p>
            <p
              className={`text-xs mt-0.5 ${
                pendingInvoice.status === "OVERDUE"
                  ? "text-red-500"
                  : "text-amber-600"
              }`}
            >
              T{pendingInvoice.month}/{pendingInvoice.year} —{" "}
              {Number(pendingInvoice.totalAmount).toLocaleString("vi-VN")}đ
            </p>
          </div>
          <Link
            to="/tenant/invoices"
            className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium text-white ${
              pendingInvoice.status === "OVERDUE"
                ? "bg-red-600 hover:bg-red-700"
                : "bg-amber-600 hover:bg-amber-700"
            }`}
          >
            Xem ngay
          </Link>
        </div>
      )}

      {/* Recent Invoices */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Hóa đơn gần đây</h2>
          <Link
            to="/tenant/invoices"
            className="text-sm font-medium text-teal-600 hover:text-teal-700"
          >
            Xem tất cả →
          </Link>
        </div>
        {loading ? (
          <div className="divide-y divide-slate-50">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3">
                <div className="space-y-1.5">
                  <div className="h-3.5 w-28 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-20 animate-pulse rounded bg-slate-50" />
                </div>
                <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
              </div>
            ))}
          </div>
        ) : invoices.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-400">
            Chưa có hóa đơn nào
          </div>
        ) : (
          <ul className="divide-y divide-slate-50">
            {invoices.slice(0, 4).map((inv) => (
              <li
                key={inv.id}
                className="flex items-center justify-between px-5 py-3 hover:bg-slate-50/60 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    Hóa đơn T{inv.month}/{inv.year}
                  </p>
                  <p className="text-xs text-slate-400">
                    {Number(inv.totalAmount).toLocaleString("vi-VN")}đ
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    statusBadge[inv.status] ?? "bg-slate-100 text-slate-600"
                  }`}
                >
                  {statusLabel[inv.status] ?? inv.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
