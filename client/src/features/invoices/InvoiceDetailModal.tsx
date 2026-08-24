import { useEffect, useState } from "react";
import { getInvoice } from "./api";
import type { Invoice } from "./types";
import InvoiceStatusBadge from "./InvoiceStatusBadge";
import Skeleton from "../../components/ui/Skeleton";
import { X, Printer, QrCode, Building, User, Calendar, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface InvoiceDetailModalProps {
  invoiceId: string;
  onClose: () => void;
}

export default function InvoiceDetailModal({
  invoiceId,
  onClose,
}: InvoiceDetailModalProps) {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);

  // VietQR config tạm thời (Phase 6 sẽ đồng bộ từ Settings)
  const [bankCode, setBankCode] = useState("MB");
  const [accountNo, setAccountNo] = useState("0987654321");
  const [accountName, setAccountName] = useState("CHU NHA TRO");
  const [showQrConfig, setShowQrConfig] = useState(false);

  useEffect(() => {
    setLoading(true);
    getInvoice(invoiceId)
      .then((data) => setInvoice(data))
      .catch(() => {
        toast.error("Không tìm thấy thông tin hóa đơn.");
        onClose();
      })
      .finally(() => setLoading(false));
  }, [invoiceId]);

  function handlePrint() {
    window.print();
  }

  const roomNumber = invoice?.contract?.room?.roomNumber || "";
  const transferContent = `Phong ${roomNumber} T${invoice?.month}/${invoice?.year}`;
  const vietQrUrl = invoice
    ? `https://img.vietqr.io/image/${bankCode}-${accountNo}-compact2.png?amount=${invoice.totalAmount}&addInfo=${encodeURIComponent(transferContent)}&accountName=${encodeURIComponent(accountName)}`
    : "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:p-0">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm print:hidden"
        onClick={onClose}
      />

      {/* Modal dialog */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-2xl print:max-w-none print:max-h-none print:border-none print:shadow-none print:p-0">
        {/* Close & Action bar */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 print:hidden">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800 text-base">Chi tiết hóa đơn</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
              title="In hóa đơn (PDF)"
            >
              <Printer size={15} />
              <span>In hóa đơn</span>
            </button>
            <button
              onClick={onClose}
              className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4 py-6">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : !invoice ? (
          <div className="py-12 text-center text-slate-400">
            Không tìm thấy thông tin hóa đơn.
          </div>
        ) : (
          <div className="space-y-6 pt-4">
            {/* Header: Company/House info & Invoice code */}
            <div className="flex flex-wrap justify-between items-start gap-4">
              <div>
                <div className="flex items-center gap-2 text-teal-700 font-bold text-lg">
                  <Building size={22} />
                  <span>BoardingSaaS — Quản lý Nhà trọ</span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Hệ thống quản lý thuê trọ thông minh
                </p>
              </div>
              <div className="text-right">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Mã hóa đơn
                </div>
                <div className="font-mono text-sm font-bold text-slate-800">
                  INV-{invoice.year}{String(invoice.month).padStart(2, "0")}-{invoice.id.slice(-5).toUpperCase()}
                </div>
                <div className="mt-1.5">
                  <InvoiceStatusBadge status={invoice.status} />
                </div>
              </div>
            </div>

            {/* Room & Tenant Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 rounded-xl bg-slate-50 p-4 border border-slate-100 text-sm">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <Building size={14} />
                  <span>Thông tin phòng</span>
                </div>
                <div className="mt-1 font-bold text-slate-900 text-base">
                  Phòng {invoice.contract?.room?.roomNumber}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Kỳ thanh toán: Tháng {invoice.month}/{invoice.year}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <User size={14} />
                  <span>Khách thuê</span>
                </div>
                <div className="mt-1 font-bold text-slate-900 text-base">
                  {invoice.contract?.tenant?.fullName}
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                  <Calendar size={13} />
                  <span>
                    Hạn thanh toán: {new Date(invoice.dueDate).toLocaleDateString("vi-VN")}
                  </span>
                </div>
              </div>
            </div>

            {/* Breakdown Table */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Chi tiết các khoản phí
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-slate-500 text-left text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-2.5">Khoản thu</th>
                      <th className="px-4 py-2.5 text-center">Chỉ số / Chi tiết</th>
                      <th className="px-4 py-2.5 text-right">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="px-4 py-3 font-medium text-slate-800">Tiền thuê phòng</td>
                      <td className="px-4 py-3 text-center text-xs text-slate-400">1 tháng</td>
                      <td className="px-4 py-3 text-right font-medium text-slate-800">
                        {Number(invoice.roomFee).toLocaleString("vi-VN")}đ
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium text-slate-800">Tiền điện</td>
                      <td className="px-4 py-3 text-center text-xs text-slate-500">
                        {invoice.meterReading ? (
                          `${invoice.meterReading.electricityOld} → ${invoice.meterReading.electricityNew} (${Number(invoice.meterReading.electricityNew) - Number(invoice.meterReading.electricityOld)} kWh)`
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-800">
                        {Number(invoice.electricityFee).toLocaleString("vi-VN")}đ
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium text-slate-800">Tiền nước</td>
                      <td className="px-4 py-3 text-center text-xs text-slate-500">
                        {invoice.meterReading ? (
                          `${invoice.meterReading.waterOld} → ${invoice.meterReading.waterNew} (${Number(invoice.meterReading.waterNew) - Number(invoice.meterReading.waterOld)} m³)`
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-800">
                        {Number(invoice.waterFee).toLocaleString("vi-VN")}đ
                      </td>
                    </tr>
                    {Number(invoice.otherFee) > 0 && (
                      <tr>
                        <td className="px-4 py-3 font-medium text-slate-800">Phí khác / Dịch vụ</td>
                        <td className="px-4 py-3 text-center text-xs text-slate-400">—</td>
                        <td className="px-4 py-3 text-right font-medium text-slate-800">
                          {Number(invoice.otherFee).toLocaleString("vi-VN")}đ
                        </td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
                    <tr>
                      <td colSpan={2} className="px-4 py-3 text-slate-900">
                        TỔNG CỘNG THANH TOÁN
                      </td>
                      <td className="px-4 py-3 text-right text-base text-teal-700 font-extrabold">
                        {Number(invoice.totalAmount).toLocaleString("vi-VN")}đ
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* QR VietQR & Payment details */}
            <div className="rounded-xl border border-teal-100 bg-teal-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-teal-900">
                  <QrCode size={18} className="text-teal-700" />
                  <span>Thanh toán chuyển khoản VietQR</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQrConfig(!showQrConfig)}
                  className="text-xs text-teal-700 hover:underline print:hidden"
                >
                  {showQrConfig ? "Đóng cấu hình" : "Đổi số tài khoản"}
                </button>
              </div>

              {/* Tùy chỉnh thông tin ngân hàng tạm (Phase 6 Settings sẽ đồng bộ) */}
              {showQrConfig && (
                <div className="grid grid-cols-3 gap-2 p-3 bg-white rounded-lg border border-teal-200 text-xs print:hidden">
                  <div>
                    <label className="block text-slate-500 mb-0.5">Mã Ngân hàng</label>
                    <input
                      value={bankCode}
                      onChange={(e) => setBankCode(e.target.value.toUpperCase())}
                      className="w-full border rounded px-2 py-1"
                      placeholder="MB, VCB, TCB..."
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-0.5">Số tài khoản</label>
                    <input
                      value={accountNo}
                      onChange={(e) => setAccountNo(e.target.value)}
                      className="w-full border rounded px-2 py-1"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-0.5">Tên chủ tài khoản</label>
                    <input
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value.toUpperCase())}
                      className="w-full border rounded px-2 py-1"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-3.5 rounded-xl border border-slate-200">
                <div className="shrink-0 bg-white p-2 rounded-lg border border-slate-100 shadow-sm">
                  <img
                    src={vietQrUrl}
                    alt="VietQR"
                    className="h-32 w-32 object-contain"
                    onError={(e) => {
                      // Fallback sang local QR SVG nếu VietQR image lỗi
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                </div>
                <div className="space-y-1.5 text-xs flex-1">
                  <div className="text-slate-500">
                    Ngân hàng: <span className="font-semibold text-slate-800">{bankCode}</span>
                  </div>
                  <div className="text-slate-500">
                    Số TK: <span className="font-mono font-bold text-slate-900">{accountNo}</span>
                  </div>
                  <div className="text-slate-500">
                    Chủ TK: <span className="font-semibold text-slate-800">{accountName}</span>
                  </div>
                  <div className="text-slate-500">
                    Số tiền:{" "}
                    <span className="font-bold text-teal-700">
                      {Number(invoice.totalAmount).toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                  <div className="text-slate-500">
                    Nội dung:{" "}
                    <span className="font-mono font-semibold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">
                      {transferContent}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment history if paid */}
            {invoice.payments && invoice.payments.length > 0 && (
              <div className="rounded-xl border border-slate-200 p-3.5 bg-slate-50 text-xs">
                <div className="font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-600" />
                  <span>Lịch sử thanh toán</span>
                </div>
                {invoice.payments.map((p) => (
                  <div key={p.id} className="flex justify-between py-1 border-t border-slate-100">
                    <span className="text-slate-600">
                      {p.method} {p.transactionCode ? `(${p.transactionCode})` : ""} · {p.status}
                    </span>
                    <span className="font-medium text-slate-800">
                      {Number(p.amount).toLocaleString("vi-VN")}đ — {new Date(p.paidAt).toLocaleDateString("vi-VN")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
