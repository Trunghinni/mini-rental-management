import { Link, useSearchParams } from "react-router-dom";

/**
 * Trang này được VNPay redirect đến sau khi người dùng thanh toán.
 * URL: /owner/payments/vnpay-return?invoiceId=...&vnp_ResponseCode=00&...
 * Backend đã xử lý verify tại GET /api/payments/vnpay/return trước khi redirect tới đây.
 * Nên frontend chỉ cần đọc ?status= để hiển thị kết quả.
 */
export default function VnpayReturnPage() {
  const [params] = useSearchParams();
  const status = params.get("status");
  const invoiceId = params.get("invoiceId");
  const success = status === "success";

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg">
        <div
          className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-3xl ${
            success
              ? "bg-emerald-100 text-emerald-600"
              : "bg-red-100 text-red-600"
          }`}
        >
          {success ? "✓" : "✕"}
        </div>

        <h1 className="mt-5 text-xl font-bold text-slate-900">
          {success ? "Thanh toán VNPay thành công!" : "Thanh toán không thành công"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {success
            ? "Hóa đơn đã được cập nhật. Cảm ơn bạn đã thanh toán qua VNPay."
            : "Giao dịch bị hủy hoặc thất bại. Vui lòng thử lại sau."}
        </p>

        {success && (
          <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
            Phương thức: VNPay · Trạng thái: Đã xác nhận
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3">
          {invoiceId && (
            <Link
              to={`/owner/invoices/${invoiceId}`}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Xem chi tiết hóa đơn
            </Link>
          )}
          <Link
            to="/owner/invoices"
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Danh sách hóa đơn
          </Link>
          <Link
            to="/owner/dashboard"
            className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800"
          >
            Về tổng quan
          </Link>
        </div>
      </div>
    </div>
  );
}
