import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listInvoices } from "./api";
import type { Invoice } from "./types";
import InvoiceStatusBadge from "./InvoiceStatusBadge";

export default function InvoicesListPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setInvoices(await listInvoices(status ? { status } : undefined));
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [status]);

  const totalRevenue = invoices
    .filter((i) => i.status === "PAID")
    .reduce((s, i) => s + Number(i.totalAmount), 0);
  const totalOutstanding = invoices
    .filter((i) => i.status !== "PAID")
    .reduce((s, i) => s + Number(i.totalAmount), 0);

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-900 mb-4">Hóa đơn</h1>

      <div className="grid grid-cols-2 gap-4 mb-4 max-w-lg">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Đã thu</div>
          <div className="text-lg font-bold text-emerald-600">
            {totalRevenue.toLocaleString("vi-VN")}đ
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Còn nợ</div>
          <div className="text-lg font-bold text-red-600">
            {totalOutstanding.toLocaleString("vi-VN")}đ
          </div>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="UNPAID">Chưa thanh toán</option>
          <option value="PAID">Đã thanh toán</option>
          <option value="OVERDUE">Quá hạn</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3">Phòng</th>
              <th className="px-4 py-3">Người thuê</th>
              <th className="px-4 py-3">Tháng</th>
              <th className="px-4 py-3">Tổng tiền</th>
              <th className="px-4 py-3">Hạn thanh toán</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-6 text-center text-slate-400"
                >
                  Đang tải...
                </td>
              </tr>
            ) : invoices.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-6 text-center text-slate-400"
                >
                  Chưa có hóa đơn nào
                </td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium">
                    {inv.contract.room.roomNumber}
                  </td>
                  <td className="px-4 py-3">{inv.contract.tenant.fullName}</td>
                  <td className="px-4 py-3">
                    {inv.month}/{inv.year}
                  </td>
                  <td className="px-4 py-3">
                    {Number(inv.totalAmount).toLocaleString("vi-VN")}đ
                  </td>
                  <td className="px-4 py-3">
                    {new Date(inv.dueDate).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="px-4 py-3">
                    <InvoiceStatusBadge status={inv.status} />
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/owner/invoices/${inv.id}`}
                      className="text-teal-600"
                    >
                      Xem
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
