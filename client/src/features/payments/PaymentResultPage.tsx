import { Link, useSearchParams } from "react-router-dom";

export default function PaymentResultPage() {
  const [params] = useSearchParams();
  const success = params.get("status") !== "failed";
  return <div className="mx-auto mt-10 max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"><div className={`mx-auto grid h-14 w-14 place-items-center rounded-full text-2xl ${success ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"}`}>{success ? "✓" : "!"}</div><h1 className="mt-5 text-xl font-bold text-slate-900">{success ? "Thanh toán thành công" : "Thanh toán thất bại"}</h1><p className="mt-2 text-sm text-slate-500">{success ? "Hóa đơn đã được cập nhật trạng thái thanh toán." : "Giao dịch chưa hoàn tất. Vui lòng thử lại hoặc liên hệ chủ trọ."}</p><div className="mt-6 flex gap-3"><Link to="/owner/invoices" className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">Danh sách hóa đơn</Link><Link to="/owner/dashboard" className="flex-1 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white">Về tổng quan</Link></div></div>;
}
