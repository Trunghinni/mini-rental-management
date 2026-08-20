import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/api";
import { bulkUpsertMeterReadings } from "./api";
import type { BulkReadingItem, BulkResult } from "./types";
import type { Room } from "../rooms/types";

type RowState = {
  roomId: string;
  electricityOld: string;
  electricityNew: string;
  waterOld: string;
  waterNew: string;
};

export default function BulkMeterReadingPage() {
  const navigate = useNavigate();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [rooms, setRooms] = useState<Room[]>([]);
  const [rows, setRows] = useState<RowState[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<BulkResult | null>(null);

  useEffect(() => {
    api.get<Room[]>("/rooms", { params: { status: "OCCUPIED" } }).then((r) => {
      setRooms(r.data);
      setRows(
        r.data.map((room) => ({
          roomId: room.id,
          electricityOld: "",
          electricityNew: "",
          waterOld: "",
          waterNew: "",
        })),
      );
    });
  }, []);

  function updateRow(index: number, field: keyof RowState, value: string) {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const readings: BulkReadingItem[] = rows
        .filter(
          (r) =>
            r.electricityOld !== "" &&
            r.electricityNew !== "" &&
            r.waterOld !== "" &&
            r.waterNew !== "",
        )
        .map((r) => ({
          roomId: r.roomId,
          month,
          year,
          electricityOld: Number(r.electricityOld),
          electricityNew: Number(r.electricityNew),
          waterOld: Number(r.waterOld),
          waterNew: Number(r.waterNew),
        }));

      if (readings.length === 0) {
        alert("Vui lòng nhập ít nhất 1 bản ghi chỉ số");
        return;
      }

      const res = await bulkUpsertMeterReadings(readings);
      setResult(res);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  }

  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const years = Array.from({ length: 6 }, (_, i) => now.getFullYear() - i);

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-slate-900">
          Nhập chỉ số hàng loạt
        </h1>
        <button
          onClick={() => navigate("/owner/utilities")}
          className="text-slate-500 text-sm"
        >
          ← Quay lại
        </button>
      </div>

      {result && (
        <div className="mb-4 p-4 bg-white border border-slate-200 rounded-xl">
          <div className="font-medium text-slate-800 mb-2">Kết quả nhập</div>
          <div className="text-sm text-green-600 mb-1">
            ✅ Thành công: {result.success.length} phòng
          </div>
          {result.errors.length > 0 && (
            <div className="text-sm text-red-600">
              ❌ Lỗi: {result.errors.length} phòng
              <ul className="mt-1 pl-4 list-disc">
                {result.errors.map((e, i) => (
                  <li key={i}>
                    {rooms.find((r) => r.id === e.roomId)?.roomNumber ||
                      e.roomId}
                    : {e.error}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button
            onClick={() => navigate("/owner/utilities")}
            className="mt-3 px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-medium"
          >
            Xong
          </button>
        </div>
      )}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="bg-white border border-slate-200 rounded-xl p-6"
      >
        <div className="flex gap-4 mb-6">
          <div>
            <label className="text-sm text-slate-600">Tháng</label>
            <select
              className="block border border-slate-300 rounded-lg px-3 py-2 mt-1 text-sm"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {months.map((m) => (
                <option key={m} value={m}>
                  Tháng {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600">Năm</label>
            <select
              className="block border border-slate-300 rounded-lg px-3 py-2 mt-1 text-sm"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="text-sm text-slate-500 mb-3">
          Hiển thị các phòng đang thuê. Bỏ trống hàng nào nếu không muốn nhập.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-3 py-2 w-20">Phòng</th>
                <th className="px-3 py-2">Điện cũ (kWh)</th>
                <th className="px-3 py-2">Điện mới (kWh)</th>
                <th className="px-3 py-2">Nước cũ (m³)</th>
                <th className="px-3 py-2">Nước mới (m³)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const room = rooms.find((r) => r.id === row.roomId);
                return (
                  <tr key={row.roomId} className="border-t border-slate-100">
                    <td className="px-3 py-2 font-medium">
                      {room?.roomNumber || row.roomId}
                    </td>
                    {(
                      [
                        "electricityOld",
                        "electricityNew",
                        "waterOld",
                        "waterNew",
                      ] as (keyof RowState)[]
                    ).map((field) => (
                      <td key={field} className="px-2 py-1">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="-"
                          className="w-full border border-slate-200 rounded px-2 py-1.5 text-sm"
                          value={row[field]}
                          onChange={(e) => updateRow(i, field, e.target.value)}
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => navigate("/owner/utilities")}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-medium disabled:opacity-60"
          >
            {submitting ? "Đang lưu..." : "Lưu tất cả"}
          </button>
        </div>
      </form>
    </div>
  );
}
