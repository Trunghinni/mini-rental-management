import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getInvoice, markAsPaid } from "./api";
import type { Invoice } from "./types";
import InvoiceStatusBadge from "./InvoiceStatusBadge";

export default function InvoiceDetailPage() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    if (id) setInvoice(await getInvoice(id));
  }
  useEffect(() => {
    load();
  }, [id]);

  async function handleMarkPaid() {
    if (!id || !confirm("Xác nhận hóa đơn này đã được thanh toán?")) return;
    setSaving(true);
    await markAsPaid(id);
    await load();
    setSaving(false);
  }

  if (!invoice) return <div className="text-slate-400">Đang tải...</div>;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-4 print:hidden">
        <h1 className="text-xl font-bold text-slate-900">Chi tiết hóa đơn</h1>
        <div className="flex gap-2">
          {invoice.status !== "PAID" && (
            <button
              onClick={handleMarkPaid}
              disabled={saving}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-60"
            >
              {saving ? "Đang lưu..." : "Đánh dấu đã thanh toán"}
            </button>
          )}
          <button
            onClick={() => window.print()}
            className="border border-slate-300 px-4 py-2 rounded-lg text-sm font-medium"
          >
            Xuất PDF
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 print:border-none print:shadow-none">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="text-sm text-slate-500">
              Hóa đơn tháng {invoice.month}/{invoice.year}
            </div>
            <div className="font-bold text-lg text-slate-900">
              Phòng {invoice.contract.room.roomNumber} —{" "}
              {invoice.contract.tenant.fullName}
            </div>
          </div>
          <InvoiceStatusBadge status={invoice.status} />
        </div>

        <table className="w-full text-sm mb-4">
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="py-2 text-slate-600">Tiền phòng</td>
              <td className="py-2 text-right">
                {Number(invoice.roomFee).toLocaleString("vi-VN")}đ
              </td>
            </tr>
            <tr className="border-b border-slate-100">
              <td className="py-2 text-slate-600">
                Tiền điện
                {invoice.meterReading && (
                  <span className="text-xs text-slate-400 block">
                    {Number(invoice.meterReading.electricityOld)} →{" "}
                    {Number(invoice.meterReading.electricityNew)} kWh
                  </span>
                )}
              </td>
              <td className="py-2 text-right">
                {Number(invoice.electricityFee).toLocaleString("vi-VN")}đ
              </td>
            </tr>
            <tr className="border-b border-slate-100">
              <td className="py-2 text-slate-600">
                Tiền nước
                {invoice.meterReading && (
                  <span className="text-xs text-slate-400 block">
                    {Number(invoice.meterReading.waterOld)} →{" "}
                    {Number(invoice.meterReading.waterNew)} m³
                  </span>
                )}
              </td>
              <td className="py-2 text-right">
                {Number(invoice.waterFee).toLocaleString("vi-VN")}đ
              </td>
            </tr>
            {Number(invoice.otherFee) > 0 && (
              <tr className="border-b border-slate-100">
                <td className="py-2 text-slate-600">Phí khác</td>
                <td className="py-2 text-right">
                  {Number(invoice.otherFee).toLocaleString("vi-VN")}đ
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="flex justify-between items-center bg-teal-50 rounded-lg px-4 py-3 mb-4">
          <span className="font-bold text-slate-900">TỔNG CỘNG</span>
          <span className="font-bold text-teal-700 text-lg">
            {Number(invoice.totalAmount).toLocaleString("vi-VN")}đ
          </span>
        </div>

        {invoice.payments.length > 0 && (
          <div className="text-xs text-slate-500">
            Đã thanh toán lúc{" "}
            {new Date(invoice.payments[0].paidAt).toLocaleString("vi-VN")} qua{" "}
            {invoice.payments[0].method}
          </div>
        )}
      </div>
    </div>
  );
}
