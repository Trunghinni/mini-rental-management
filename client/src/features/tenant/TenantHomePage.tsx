import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { getMyContract, getMyInvoices } from "./api";
import {
  Receipt,
  FileText,
  CheckCircle2,
  ArrowRight,
  Home,
  ChevronRight,
  CreditCard,
} from "lucide-react";
import StatusBadge from "../../components/ui/StatusBadge";
import Skeleton from "../../components/ui/Skeleton";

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
  const latestInvoice = invoices[0]; // Hóa đơn mới nhất
  const paidCount = invoices.filter((i) => i.status === "PAID").length;

  return (
    <div className="space-y-5">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-700 via-teal-800 to-slate-900 p-6 text-white shadow-md">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-md px-3 py-1 text-xs font-medium text-teal-200 mb-2">
            <span>👋 Xin chào</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            {user?.fullName}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-teal-100/90 leading-relaxed max-w-md">
            Theo dõi tiền phòng, hóa đơn và yêu cầu sửa chữa nhanh chóng, tiện lợi.
          </p>
        </div>
        <div className="absolute -right-6 -top-6 h-36 w-36 rounded-full bg-teal-500/20 blur-2xl" />
        <div className="absolute -bottom-10 right-12 h-32 w-32 rounded-full bg-emerald-500/10 blur-xl" />
      </div>

      {/* Featured Current Month Invoice Hero Card */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      ) : pendingInvoice ? (
        <div className="rounded-2xl border-2 border-teal-600/30 bg-gradient-to-br from-teal-50/80 to-white p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-800">
                <Receipt size={15} />
                <span>Hóa đơn cần thanh toán</span>
              </div>
              <h2 className="mt-1 font-bold text-slate-900 text-lg">
                Tháng {pendingInvoice.month}/{pendingInvoice.year}
              </h2>
            </div>
            {pendingInvoice.status === "OVERDUE" ? (
              <StatusBadge variant="danger" label="Quá hạn" />
            ) : (
              <StatusBadge variant="warning" label="Chưa thanh toán" />
            )}
          </div>

          <div className="my-3.5 flex items-baseline justify-between border-y border-teal-100/80 py-3">
            <span className="text-xs text-slate-500 font-medium">Tổng số tiền:</span>
            <span className="text-2xl font-extrabold text-teal-700">
              {Number(pendingInvoice.totalAmount).toLocaleString("vi-VN")}đ
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
            <span>Hạn thanh toán:</span>
            <span className="font-semibold text-slate-700">
              {new Date(pendingInvoice.dueDate).toLocaleDateString("vi-VN")}
            </span>
          </div>

          <Link
            to="/tenant/invoices"
            className="flex items-center justify-center gap-2 w-full rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 transition-colors active:scale-[0.99]"
          >
            <CreditCard size={17} />
            <span>Thanh toán ngay</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      ) : latestInvoice ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-100 text-emerald-700">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
                  Tình trạng thanh toán
                </p>
                <h3 className="font-bold text-slate-900 text-sm mt-0.5">
                  Đã thanh toán đủ hóa đơn T{latestInvoice.month}/{latestInvoice.year}
                </h3>
              </div>
            </div>
            <StatusBadge variant="success" label="Đã thanh toán" />
          </div>
        </div>
      ) : null}

      {/* Quick Info Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {/* Contract */}
        <Link
          to="/tenant/contract"
          className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-teal-300 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span className="flex items-center gap-1.5">
              <Home size={14} className="text-teal-600" />
              <span>Phòng thuê</span>
            </span>
            <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </div>
          <div className="mt-2 text-base font-bold text-slate-900 truncate">
            {loading ? (
              <Skeleton className="h-4 w-20" />
            ) : contract ? (
              `Phòng ${contract.room.roomNumber}`
            ) : (
              "Chưa có"
            )}
          </div>
          {contract && !loading && (
            <p className="mt-0.5 text-xs text-slate-400 truncate">
              Hạn: {new Date(contract.endDate).toLocaleDateString("vi-VN")}
            </p>
          )}
        </Link>

        {/* Total Invoices Paid */}
        <Link
          to="/tenant/invoices"
          className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-teal-300 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-600" />
              <span>Đã thanh toán</span>
            </span>
            <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </div>
          <div className="mt-2 text-base font-bold text-emerald-600">
            {loading ? (
              <Skeleton className="h-4 w-16" />
            ) : (
              `${paidCount} hóa đơn`
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-400">Lịch sử hoàn tất</p>
        </Link>

        {/* Quick Help / Repairs */}
        <Link
          to="/tenant/repairs"
          className="col-span-2 sm:col-span-1 group rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-teal-300 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span className="flex items-center gap-1.5">
              <FileText size={14} className="text-blue-600" />
              <span>Báo sự cố</span>
            </span>
            <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </div>
          <div className="mt-2 text-sm font-bold text-slate-800">
            Gửi yêu cầu sửa chữa
          </div>
          <p className="mt-0.5 text-xs text-slate-400">Hỗ trợ 24/7</p>
        </Link>
      </div>

      {/* Recent Invoices List */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold text-slate-900 text-sm">Lịch sử hóa đơn gần đây</h2>
          <Link
            to="/tenant/invoices"
            className="text-xs font-semibold text-teal-600 hover:text-teal-700"
          >
            Xem tất cả →
          </Link>
        </div>
        {loading ? (
          <div className="divide-y divide-slate-50">
            {[1, 2].map((i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3.5">
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
            ))}
          </div>
        ) : invoices.length === 0 ? (
          <div className="px-5 py-10 text-center text-xs text-slate-400">
            Chưa có hóa đơn nào trong hệ thống
          </div>
        ) : (
          <ul className="divide-y divide-slate-50">
            {invoices.slice(0, 3).map((inv) => (
              <li
                key={inv.id}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50/60 transition-colors"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Hóa đơn T{inv.month}/{inv.year}
                  </p>
                  <p className="text-xs text-teal-700 font-bold mt-0.5">
                    {Number(inv.totalAmount).toLocaleString("vi-VN")}đ
                  </p>
                </div>
                <div>
                  {inv.status === "PAID" ? (
                    <StatusBadge variant="success" label="Đã thanh toán" />
                  ) : inv.status === "OVERDUE" ? (
                    <StatusBadge variant="danger" label="Quá hạn" />
                  ) : (
                    <StatusBadge variant="warning" label="Chưa thanh toán" />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
