import { useEffect, useState } from "react";
import { getMyInvoices, requestPaymentConfirmation, createVnpayUrl } from "./api";
import { toast } from "sonner";
import { CreditCard, Send, Clock, CheckCircle2, AlertCircle, X, Receipt } from "lucide-react";
import StatusBadge from "../../components/ui/StatusBadge";
import Skeleton from "../../components/ui/Skeleton";
import InvoiceDetailModal from "../invoices/InvoiceDetailModal";

export default function TenantInvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState<string | null>(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);

  // Modal xác nhận chuyển khoản
  const [confirmModalInvoice, setConfirmModalInvoice] = useState<any | null>(null);
  const [proofNote, setProofNote] = useState("");
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [submittingProof, setSubmittingProof] = useState(false);

  const loadInvoices = () => {
    setLoading(true);
    getMyInvoices()
      .then(setInvoices)
      .catch(() => setInvoices([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  function openConfirmModal(inv: any) {
    setConfirmModalInvoice(inv);
    setProofNote(`Chuyển khoản tiền phòng tháng ${inv.month}/${inv.year}`);
    setProofImage(null);
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Ảnh không được vượt quá 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setProofImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleSendPaymentConfirmation(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmModalInvoice) return;

    setSubmittingProof(true);
    try {
      const combinedNote = proofImage
        ? `${proofNote} [BILL_IMAGE_ATTACHED]`
        : proofNote;

      await requestPaymentConfirmation(confirmModalInvoice.id, {
        proofNote: combinedNote || undefined,
      });

      toast.success("Đã gửi yêu cầu xác nhận thanh toán! Vui lòng chờ chủ trọ duyệt.");
      setConfirmModalInvoice(null);
      loadInvoices();
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Gửi yêu cầu thất bại. Vui lòng thử lại.",
      );
    } finally {
      setSubmittingProof(false);
    }
  }

  async function handleVnpayPay(invoiceId: string) {
    setPaying(invoiceId);
    try {
      const result = await createVnpayUrl(invoiceId);
      window.location.href = result.paymentUrl;
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không tạo được URL thanh toán VNPay.");
      setPaying(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Hóa đơn của tôi</h1>
        <p className="mt-1 text-sm text-slate-500">
          Theo dõi chi tiết và thanh toán tiền phòng hàng tháng.
        </p>
      </div>

      {/* Invoice Detail Modal */}
      {selectedInvoiceId && (
        <InvoiceDetailModal
          invoiceId={selectedInvoiceId}
          onClose={() => setSelectedInvoiceId(null)}
        />
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-5 w-44" />
                  <Skeleton className="h-3.5 w-32" />
                </div>
                <Skeleton className="h-7 w-28 rounded-full" />
              </div>
              <Skeleton className="h-28 w-full rounded-xl" />
              <div className="flex gap-2">
                <Skeleton className="h-10 flex-1 rounded-xl" />
                <Skeleton className="h-10 flex-1 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : invoices.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-teal-50 text-teal-700">
            <Receipt size={28} />
          </div>
          <p className="font-semibold text-slate-800 text-base">Bạn chưa có hóa đơn nào</p>
          <p className="mt-1 text-sm text-slate-400">
            Hóa đơn sẽ được tạo tự động hàng tháng bởi chủ trọ.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {invoices.map((inv) => {
            const hasPendingPayment = inv.payments?.some(
              (p: any) => p.status === "PENDING",
            );
            const successfulPayment = inv.payments?.find(
              (p: any) => p.status === "SUCCESS" || p.status === "COMPLETED",
            );

            return (
              <div
                key={inv.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md"
              >
                {/* Header */}
                <div
                  className="flex items-start justify-between gap-4 cursor-pointer"
                  onClick={() => setSelectedInvoiceId(inv.id)}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold text-slate-900 text-lg hover:text-teal-700 transition-colors">
                        Hóa đơn tháng {inv.month}/{inv.year}
                      </h2>
                      {inv.status === "PAID" ? (
                        <StatusBadge variant="success" label="Đã thanh toán" />
                      ) : inv.status === "OVERDUE" ? (
                        <StatusBadge variant="danger" label="Quá hạn" />
                      ) : hasPendingPayment ? (
                        <StatusBadge variant="warning" label="Chờ chủ trọ duyệt" />
                      ) : (
                        <StatusBadge variant="warning" label="Chưa thanh toán" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      Hạn thanh toán:{" "}
                      <span className="font-medium text-slate-600">
                        {new Date(inv.dueDate).toLocaleDateString("vi-VN")}
                      </span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xl font-bold text-teal-700">
                      {Number(inv.totalAmount).toLocaleString("vi-VN")}đ
                    </div>
                    <span className="text-[11px] text-teal-600 hover:underline">
                      Xem chi tiết / In →
                    </span>
                  </div>
                </div>

                {/* Breakdown Card */}
                <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3.5 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Tiền phòng</span>
                    <span className="font-medium text-slate-800">
                      {Number(inv.roomFee).toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>
                      Tiền điện
                      {inv.meterReading && (
                        <span className="ml-1 text-xs text-slate-400">
                          ({Number(inv.meterReading.electricityOld)} → {Number(inv.meterReading.electricityNew)} kWh)
                        </span>
                      )}
                    </span>
                    <span className="font-medium text-slate-800">
                      {Number(inv.electricityFee).toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>
                      Tiền nước
                      {inv.meterReading && (
                        <span className="ml-1 text-xs text-slate-400">
                          ({Number(inv.meterReading.waterOld)} → {Number(inv.meterReading.waterNew)} m³)
                        </span>
                      )}
                    </span>
                    <span className="font-medium text-slate-800">
                      {Number(inv.waterFee).toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                  {Number(inv.otherFee) > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Phí khác</span>
                      <span className="font-medium text-slate-800">
                        {Number(inv.otherFee).toLocaleString("vi-VN")}đ
                      </span>
                    </div>
                  )}
                  <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                    <span>TỔNG CỘNG</span>
                    <span className="text-base font-bold text-teal-700">
                      {Number(inv.totalAmount).toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                </div>

                {/* Status Notice if Pending */}
                {hasPendingPayment && inv.status !== "PAID" && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-800">
                    <Clock size={15} className="shrink-0 text-amber-600" />
                    <span>
                      Bạn đã gửi yêu cầu xác nhận chuyển khoản. Chủ trọ đang kiểm tra giao dịch để duyệt hóa đơn.
                    </span>
                  </div>
                )}

                {/* Actions */}
                {inv.status !== "PAID" && (
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    {/* VNPay Button - Cổng thanh toán trực tuyến chính thức */}
                    <button
                      onClick={() => handleVnpayPay(inv.id)}
                      disabled={paying === inv.id}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-60 transition-colors active:scale-[0.99]"
                    >
                      <CreditCard size={17} />
                      {paying === inv.id ? "Đang kết nối..." : "Thanh toán qua VNPay"}
                    </button>

                    {/* Nút gửi xác nhận chuyển khoản */}
                    <button
                      onClick={() => openConfirmModal(inv)}
                      disabled={hasPendingPayment || paying === inv.id}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors active:scale-[0.99] ${
                        hasPendingPayment
                          ? "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed"
                          : "border-teal-700 bg-teal-50 text-teal-700 hover:bg-teal-100"
                      }`}
                    >
                      <Send size={16} />
                      {hasPendingPayment ? "Đang chờ duyệt" : "Xác nhận đã chuyển khoản"}
                    </button>
                  </div>
                )}

                {/* Paid Info */}
                {inv.status === "PAID" && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-emerald-700 font-medium">
                    <CheckCircle2 size={15} />
                    <span>
                      Đã thanh toán thành công
                      {successfulPayment &&
                        ` lúc ${new Date(successfulPayment.paidAt).toLocaleString("vi-VN")} (${successfulPayment.method})`}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal gửi xác nhận chuyển khoản */}
      {confirmModalInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => !submittingProof && setConfirmModalInvoice(null)}
          />
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-teal-50 text-teal-700">
                  <Send size={18} />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Gửi xác nhận chuyển khoản
                </h3>
              </div>
              <button
                onClick={() => setConfirmModalInvoice(null)}
                disabled={submittingProof}
                className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="rounded-xl bg-teal-50/60 border border-teal-100 p-3 text-xs text-teal-900 space-y-1">
              <div className="flex justify-between">
                <span>Hóa đơn:</span>
                <span className="font-semibold">
                  Tháng {confirmModalInvoice.month}/{confirmModalInvoice.year}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Số tiền:</span>
                <span className="font-bold text-teal-700">
                  {Number(confirmModalInvoice.totalAmount).toLocaleString("vi-VN")}đ
                </span>
              </div>
            </div>

            <form onSubmit={handleSendPaymentConfirmation} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Ghi chú / Mã giao dịch chuyển khoản
                </label>
                <input
                  type="text"
                  value={proofNote}
                  onChange={(e) => setProofNote(e.target.value)}
                  placeholder="VD: Nguyễn Văn A chuyển tiền phòng T8"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Ảnh chụp hóa đơn / biên lai (tùy chọn)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                />
                {proofImage && (
                  <div className="mt-2 relative inline-block">
                    <img
                      src={proofImage}
                      alt="Biên lai xem trước"
                      className="h-24 w-auto rounded-lg border border-slate-200 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setProofImage(null)}
                      className="absolute -top-1.5 -right-1.5 grid h-5 w-5 place-items-center rounded-full bg-red-600 text-white text-[10px]"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <AlertCircle size={13} className="shrink-0 text-slate-400" />
                <span>
                  Yêu cầu sẽ được chuyển đến chủ trọ để đối soát và duyệt hóa đơn.
                </span>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmModalInvoice(null)}
                  disabled={submittingProof}
                  className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={submittingProof}
                  className="flex-1 rounded-xl bg-teal-700 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition-colors"
                >
                  {submittingProof ? "Đang gửi..." : "Gửi xác nhận"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
