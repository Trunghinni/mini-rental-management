import { useEffect, useState } from "react";
import { getMyMeterReadings } from "./api";

type Reading = {
  id: string;
  month: number;
  year: number;
  electricityOld: number;
  electricityNew: number;
  waterOld: number;
  waterNew: number;
};

export default function TenantUtilitiesPage() {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyMeterReadings()
      .then(setReadings)
      .catch(() => setReadings([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lịch sử điện nước</h1>
        <p className="mt-1 text-sm text-slate-500">
          Chỉ số điện nước hàng tháng của phòng bạn thuê.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[1, 2].map((i) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
                <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
                <div className="h-7 w-16 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-20 animate-pulse rounded bg-slate-50" />
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="divide-y divide-slate-50">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-3">
                  {[1, 2, 3, 4].map((j) => (
                    <div key={j} className="h-3 flex-1 animate-pulse rounded bg-slate-100" />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : readings.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-2xl">
            ⚡
          </div>
          <p className="font-medium text-slate-700">Chưa có chỉ số nào</p>
          <p className="mt-1 text-sm text-slate-400">
            Dữ liệu sẽ xuất hiện sau khi chủ trọ nhập chỉ số điện nước.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Summary cards for latest month */}
          {readings[0] && (
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-500">
                  ⚡ Điện T{readings[0].month}/{readings[0].year}
                </p>
                <div className="mt-2 text-2xl font-bold text-blue-700">
                  {Number(readings[0].electricityNew) -
                    Number(readings[0].electricityOld)}{" "}
                  <span className="text-sm font-normal text-blue-400">kWh</span>
                </div>
                <p className="mt-0.5 text-xs text-blue-400">
                  {Number(readings[0].electricityOld)} →{" "}
                  {Number(readings[0].electricityNew)}
                </p>
              </div>
              <div className="rounded-xl border border-teal-100 bg-gradient-to-br from-teal-50 to-white p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-500">
                  💧 Nước T{readings[0].month}/{readings[0].year}
                </p>
                <div className="mt-2 text-2xl font-bold text-teal-700">
                  {(
                    Number(readings[0].waterNew) - Number(readings[0].waterOld)
                  ).toFixed(1)}{" "}
                  <span className="text-sm font-normal text-teal-400">m³</span>
                </div>
                <p className="mt-0.5 text-xs text-teal-400">
                  {Number(readings[0].waterOld)} →{" "}
                  {Number(readings[0].waterNew)}
                </p>
              </div>
            </div>
          )}

          {/* History — responsive cards on mobile, table on desktop */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="font-semibold text-slate-900">Lịch sử chi tiết</h2>
            </div>

            {/* Mobile: cards */}
            <div className="divide-y divide-slate-50 sm:hidden">
              {readings.map((r) => (
                <div key={r.id} className="p-4 space-y-2">
                  <p className="text-sm font-semibold text-slate-800">
                    Tháng {r.month}/{r.year}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-blue-50 p-2">
                      <p className="text-blue-400 font-medium">⚡ Điện</p>
                      <p className="text-blue-700 font-bold mt-0.5">
                        {Number(r.electricityNew) - Number(r.electricityOld)} kWh
                      </p>
                      <p className="text-blue-300">
                        {Number(r.electricityOld)} → {Number(r.electricityNew)}
                      </p>
                    </div>
                    <div className="rounded-lg bg-teal-50 p-2">
                      <p className="text-teal-400 font-medium">💧 Nước</p>
                      <p className="text-teal-700 font-bold mt-0.5">
                        {(Number(r.waterNew) - Number(r.waterOld)).toFixed(1)} m³
                      </p>
                      <p className="text-teal-300">
                        {Number(r.waterOld).toFixed(1)} →{" "}
                        {Number(r.waterNew).toFixed(1)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Tháng/Năm</th>
                    <th className="px-4 py-3">Điện cũ</th>
                    <th className="px-4 py-3">Điện mới</th>
                    <th className="px-4 py-3 text-blue-600">Tiêu thụ điện</th>
                    <th className="px-4 py-3">Nước cũ</th>
                    <th className="px-4 py-3">Nước mới</th>
                    <th className="px-4 py-3 text-teal-600">Tiêu thụ nước</th>
                  </tr>
                </thead>
                <tbody>
                  {readings.map((r) => (
                    <tr
                      key={r.id}
                      className="border-t border-slate-50 hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-slate-800">
                        T{r.month}/{r.year}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {Number(r.electricityOld)}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {Number(r.electricityNew)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-blue-600">
                        {Number(r.electricityNew) - Number(r.electricityOld)} kWh
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {Number(r.waterOld).toFixed(1)}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {Number(r.waterNew).toFixed(1)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-teal-600">
                        {(Number(r.waterNew) - Number(r.waterOld)).toFixed(1)} m³
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
