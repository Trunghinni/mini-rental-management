import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listInvoices, confirmPayment } from "./api";
import type { Invoice } from "./types";
import InvoiceStatusBadge from "./InvoiceStatusBadge";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Skeleton from "../../components/ui/Skeleton";
import { toast } from "sonner";
import { CheckCircle2, Clock, Eye, Plus } from "lucide-react";
import InvoiceDetailModal from "./InvoiceDetailModal";
import CreateInvoiceModal from "./CreateInvoiceModal";

export default function InvoicesListPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  // Modal duyệt thanh toán
  const [confirmInvoice, setConfirmInvoice] = useState<Invoice | null>(null);
  const [confirming, setConfirming] = useState(false);

  // Modal chi tiết hóa đơn (Phase 5)
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);

  // Modal lập hóa đơn mới
  const [showCreateModal, setShowCreateModal] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await listInvoices(status ? { status } : undefined);
      setInvoices(data);
    } catch {
      toast.error("Không thể tải danh sách hóa đơn.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [status]);

  async function handleConfirmPayment() {
    if (!confirmInvoice) return;
    setConfirming(true);
    try {
      await confirmPayment(confirmInvoice.id);
      toast.success(
        `Đã duyệt thanh toán thành công cho phòng ${confirmInvoice.contract.room.roomNumber}!`,
      );
      setConfirmInvoice(null);
      load();
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Duyệt thanh toán thất bại. Vui lòng thử lại.",
      );
    } finally {
      setConfirming(false);
    }
  }

  const totalRevenue = invoices
    .filter((i) => i.status === "PAID")
    .reduce((s, i) => s + Number(i.totalAmount), 0);
  const totalOutstanding = invoices
    .filter((i) => i.status !== "PAID")
    .reduce((s, i) => s + Number(i.totalAmount), 0);
  const pendingCount = invoices.filter(
    (i) => i.status !== "PAID" && i.payments?.some((p) => p.status === "PENDING"),
  ).length;

  return (
    <div className="space-y-5">
      {/* Create Invoice Modal */}
      {showCreateModal && (
        <CreateInvoiceModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={load}
        />
      )}

      {/* Confirm payment dialog */}
      <ConfirmDialog
        open={confirmInvoice !== null}
        title={`Duyệt thanh toán phòng ${confirmInvoice?.contract.room.roomNumber}?`}
        description={`Xác nhận đã nhận đủ số tiền ${confirmInvoice ? Number(confirmInvoice.totalAmount).toLocaleString("vi-VN") : 0}đ từ người thuê ${confirmInvoice?.contract.tenant.fullName}. Hóa đơn sẽ chuyển sang trạng thái ĐÃ THANH TOÁN.`}
        confirmLabel={confirming ? "Đang xử lý..." : "Xác nhận đã thu tiền"}
        variant="default"
        onConfirm={handleConfirmPayment}
        onCancel={() => !confirming && setConfirmInvoice(null)}
      />

      {/* Invoice Detail Modal (Phase 5) */}
      {selectedInvoiceId && (
        <InvoiceDetailModal
          invoiceId={selectedInvoiceId}
          onClose={() => setSelectedInvoiceId(null)}
        />
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản lý Hóa đơn</h1>
          <p className="mt-1 text-sm text-slate-500">
            Lập hóa đơn tiền phòng hàng tháng, đối soát và duyệt thanh toán.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 transition-colors active:scale-[0.99]"
        >
          <Plus size={17} />
          <span>+ Lập hóa đơn</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-400">Đã thu</div>
          <div className="mt-1 text-2xl font-bold text-emerald-600">
            {totalRevenue.toLocaleString("vi-VN")}đ
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-400">Còn nợ</div>
          <div className="mt-1 text-2xl font-bold text-rose-600">
            {totalOutstanding.toLocaleString("vi-VN")}đ
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-400">Chờ duyệt chuyển khoản</div>
          <div className={`mt-1 text-2xl font-bold ${pendingCount > 0 ? "text-amber-600" : "text-slate-800"}`}>
            {pendingCount} hóa đơn
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="UNPAID">Chưa thanh toán</option>
          <option value="PAID">Đã thanh toán</option>
          <option value="OVERDUE">Quá hạn</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-400 text-left text-xs font-semibold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Phòng</th>
                <th className="px-4 py-3.5">Người thuê</th>
                <th className="px-4 py-3.5">Kỳ hóa đơn</th>
                <th className="px-4 py-3.5">Tổng tiền</th>
                <th className="px-4 py-3.5">Hạn đóng</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="px-4 py-4">
                    <td className="px-4 py-4"><Skeleton className="h-4 w-12" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-4 w-28" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-4 w-16" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-4 w-20" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-4 w-20" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-24 rounded-full" /></td>
                    <td className="px-4 py-4 text-right"><Skeleton className="h-4 w-12 ml-auto" /></td>
                  </tr>
                ))
              ) : invoices.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-slate-400"
                  >
                    Chưa có hóa đơn nào
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => {
                  const pendingPayment = inv.payments?.find(
                    (p) => p.status === "PENDING",
                  );

                  return (
                    <tr
                      key={inv.id}
                      className="hover:bg-slate-50/60 transition-colors cursor-pointer"
                      onClick={() => setSelectedInvoiceId(inv.id)}
                    >
                      <td className="px-4 py-3.5 font-bold text-slate-900">
                        {inv.contract.room.roomNumber}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {inv.contract.tenant.fullName}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 font-medium">
                        T{inv.month}/{inv.year}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-teal-700">
                        {Number(inv.totalAmount).toLocaleString("vi-VN")}đ
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">
                        {new Date(inv.dueDate).toLocaleDateString("vi-VN")}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <InvoiceStatusBadge status={inv.status} />
                          {pendingPayment && inv.status !== "PAID" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-800 animate-pulse">
                              <Clock size={11} />
                              Chờ duyệt
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          {pendingPayment && inv.status !== "PAID" && (
                            <button
                              onClick={() => setConfirmInvoice(inv)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
                              title="Duyệt yêu cầu chuyển khoản của khách"
                            >
                              <CheckCircle2 size={13} />
                              Duyệt tiền
                            </button>
                          )}
                          <button
                            onClick={() => setSelectedInvoiceId(inv.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-teal-600 hover:text-teal-700 p-1"
                          >
                            <Eye size={14} />
                            Xem
                          </button>
                          <Link
                            to={`/owner/invoices/${inv.id}`}
                            className="text-xs text-slate-400 hover:text-slate-600 p-1"
                            title="Mở trang chi tiết riêng"
                          >
                            Trang riêng
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
