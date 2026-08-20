import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listMeterReadings, deleteMeterReading } from "./api";
import type { MeterReading } from "./types";

export default function UtilitiesListPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [readings, setReadings] = useState<MeterReading[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      setReadings(await listMeterReadings({ month, year }));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Xóa chỉ số này?")) return;
    try {
      await deleteMeterReading(id);
      await load();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Có lỗi xảy ra");
    }
  }

  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const years = Array.from({ length: 6 }, (_, i) => now.getFullYear() - i);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-slate-900">Chỉ số điện nước</h1>
        <div className="flex gap-2">
          <Link
            to="/owner/utilities/bulk"
            className="border border-teal-700 text-teal-700 px-4 py-2 rounded-lg text-sm font-medium"
          >
            Nhập hàng loạt
          </Link>
          <Link
            to="/owner/utilities/new"
            className="bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            + Nhập chỉ số
          </Link>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <select
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          {months.map((m) => (
            <option key={m} value={m}>
              Tháng {m}
            </option>
          ))}
        </select>
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <button
          onClick={() => void load()}
          className="border border-slate-300 rounded-lg px-4 py-2 text-sm"
        >
          Xem
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3">Phòng</th>
              <th className="px-4 py-3">Điện cũ (kWh)</th>
              <th className="px-4 py-3">Điện mới (kWh)</th>
              <th className="px-4 py-3">Tiêu thụ điện</th>
              <th className="px-4 py-3">Nước cũ (m³)</th>
              <th className="px-4 py-3">Nước mới (m³)</th>
              <th className="px-4 py-3">Tiêu thụ nước</th>
              <th className="px-4 py-3">Hóa đơn</th>
              <th className="px-4 py-3">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-6 text-center text-slate-400"
                >
                  Đang tải...
                </td>
              </tr>
            ) : readings.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-6 text-center text-slate-400"
                >
                  Chưa có chỉ số nào cho tháng {month}/{year}
                </td>
              </tr>
            ) : (
              readings.map((r) => (
                <tr key={r.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium">
                    {r.room?.roomNumber || r.roomId}
                  </td>
                  <td className="px-4 py-3">
                    {Number(r.electricityOld).toFixed(1)}
                  </td>
                  <td className="px-4 py-3">
                    {Number(r.electricityNew).toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-blue-600 font-medium">
                    {(
                      Number(r.electricityNew) - Number(r.electricityOld)
                    ).toFixed(1)}{" "}
                    kWh
                  </td>
                  <td className="px-4 py-3">{Number(r.waterOld).toFixed(1)}</td>
                  <td className="px-4 py-3">{Number(r.waterNew).toFixed(1)}</td>
                  <td className="px-4 py-3 text-teal-600 font-medium">
                    {(Number(r.waterNew) - Number(r.waterOld)).toFixed(1)} m³
                  </td>
                  <td className="px-4 py-3">
                    {r.invoice ? (
                      <Link
                        to={`/owner/invoices/${r.invoice.id}`}
                        className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full"
                      >
                        Đã tạo
                      </Link>
                    ) : (
                      <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full">
                        Chưa có
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/owner/utilities/${r.id}/edit`}
                      className="text-slate-600 mr-3 text-sm"
                    >
                      Sửa
                    </Link>
                    {!r.invoice && (
                      <button
                        onClick={() => void handleDelete(r.id)}
                        className="text-red-500 text-sm"
                      >
                        Xóa
                      </button>
                    )}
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
