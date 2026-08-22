import { Link, useSearchParams } from "react-router-dom";

export default function TenantPaymentResultPage() {
  const [params] = useSearchParams();
  const success = params.get("status") !== "failed";

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div
          className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-3xl mb-5 ${
            success
              ? "bg-emerald-100 text-emerald-600"
              : "bg-red-100 text-red-600"
          }`}
        >
          {success ? "✓" : "!"}
        </div>

        <h1 className="text-xl font-bold text-slate-900">
          {success ? "Thanh toán thành công!" : "Thanh toán thất bại"}
        </h1>
        <p className="mt-2 text-sm text-slate-500 leading-relaxed">
          {success
            ? "Hóa đơn của bạn đã được cập nhật. Cảm ơn bạn đã thanh toán đúng hạn."
            : "Giao dịch chưa hoàn tất. Vui lòng thử lại hoặc liên hệ chủ trọ."}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <Link
            to="/tenant/invoices"
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Xem hóa đơn
          </Link>
          <Link
            to="/tenant"
            className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
