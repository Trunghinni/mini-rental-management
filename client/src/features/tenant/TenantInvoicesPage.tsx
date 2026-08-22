import { useEffect, useState } from "react";
import { getMyInvoices, payMyInvoice, createVnpayUrl } from "./api";
import { useNavigate } from "react-router-dom";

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

export default function TenantInvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    getMyInvoices()
      .then(setInvoices)
      .catch(() => setInvoices([]))
      .finally(() => setLoading(false));
  }, []);

  async function handlePay(invoiceId: string) {
    if (!confirm("Xác nhận thanh toán mô phỏng (không qua cổng thật)?")) return;
    setPaying(invoiceId);
    try {
      await payMyInvoice(invoiceId);
      const updated = await getMyInvoices();
      setInvoices(updated);
      navigate("/tenant/payment-result?status=success");
    } catch {
      navigate("/tenant/payment-result?status=failed");
    } finally {
      setPaying(null);
    }
  }

  async function handleVnpayPay(invoiceId: string) {
    setPaying(invoiceId);
    try {
      const result = await createVnpayUrl(invoiceId);
      window.location.href = result.paymentUrl;
    } catch (err: any) {
      alert(err.response?.data?.message || "Không tạo được URL thanh toán VNPay.");
      setPaying(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Hóa đơn của tôi</h1>
        <p className="mt-1 text-sm text-slate-500">
          Theo dõi lịch sử thanh toán tiền phòng.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-40 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-28 animate-pulse rounded bg-slate-50" />
                </div>
                <div className="h-6 w-20 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="mt-4 h-24 animate-pulse rounded-lg bg-slate-50" />
            </div>
          ))}
        </div>
      ) : invoices.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-2xl">
            🧾
          </div>
          <p className="font-medium text-slate-700">Bạn chưa có hóa đơn nào</p>
          <p className="mt-1 text-sm text-slate-400">
            Hóa đơn sẽ được tạo hàng tháng bởi chủ trọ.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {invoices.map((inv) => (
            <div
              key={inv.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-slate-900">
                      Hóa đơn tháng {inv.month}/{inv.year}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        statusBadge[inv.status] ?? "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {statusLabel[inv.status] ?? inv.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Hạn thanh toán:{" "}
                    {new Date(inv.dueDate).toLocaleDateString("vi-VN")}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xl font-bold text-teal-700">
                    {Number(inv.totalAmount).toLocaleString("vi-VN")}đ
                  </div>
                </div>
              </div>

              {/* Breakdown */}
              <div className="mt-4 space-y-1.5 rounded-lg bg-slate-50 p-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Tiền phòng</span>
                  <span className="font-medium">
                    {Number(inv.roomFee).toLocaleString("vi-VN")}đ
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    Tiền điện
                    {inv.meterReading && (
                      <span className="ml-1 text-xs text-slate-400">
                        ({Number(inv.meterReading.electricityOld)}→
                        {Number(inv.meterReading.electricityNew)} kWh)
                      </span>
                    )}
                  </span>
                  <span className="font-medium">
                    {Number(inv.electricityFee).toLocaleString("vi-VN")}đ
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    Tiền nước
                    {inv.meterReading && (
                      <span className="ml-1 text-xs text-slate-400">
                        ({Number(inv.meterReading.waterOld)}→
                        {Number(inv.meterReading.waterNew)} m³)
                      </span>
                    )}
                  </span>
                  <span className="font-medium">
                    {Number(inv.waterFee).toLocaleString("vi-VN")}đ
                  </span>
                </div>
                {Number(inv.otherFee) > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Phí khác</span>
                    <span className="font-medium">
                      {Number(inv.otherFee).toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                )}
                <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                  <span>TỔNG CỘNG</span>
                  <span className="text-teal-700">
                    {Number(inv.totalAmount).toLocaleString("vi-VN")}đ
                  </span>
                </div>
              </div>

              {inv.status !== "PAID" && (
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => handleVnpayPay(inv.id)}
                    disabled={paying === inv.id}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60 transition-colors active:scale-[0.98]"
                  >
                    <span>🏦</span>
                    {paying === inv.id ? "Đang xử lý..." : "VNPay"}
                  </button>
                  <button
                    onClick={() => handlePay(inv.id)}
                    disabled={paying === inv.id}
                    className="flex-1 rounded-lg border border-slate-300 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors active:scale-[0.98]"
                  >
                    Mô phỏng
                  </button>
                </div>
              )}

              {inv.status === "PAID" && inv.payments?.[0] && (
                <p className="mt-3 text-xs text-slate-400">
                  Đã thanh toán lúc{" "}
                  {new Date(inv.payments[0].paidAt).toLocaleString("vi-VN")}{" "}
                  qua {inv.payments[0].method}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
