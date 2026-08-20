import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../services/api";
import { getMeterReading, upsertMeterReading, updateMeterReading } from "./api";
import type { Room } from "../rooms/types";

type FormState = {
  roomId: string;
  month: string;
  year: string;
  electricityOld: string;
  electricityNew: string;
  waterOld: string;
  waterNew: string;
};

const now = new Date();

const initialForm: FormState = {
  roomId: "",
  month: String(now.getMonth() + 1),
  year: String(now.getFullYear()),
  electricityOld: "",
  electricityNew: "",
  waterOld: "",
  waterNew: "",
};

export default function MeterReadingFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initialForm);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get<Room[]>("/rooms").then((r) => setRooms(r.data));
    if (isEdit && id) {
      getMeterReading(id).then((r) =>
        setForm({
          roomId: r.roomId,
          month: String(r.month),
          year: String(r.year),
          electricityOld: String(r.electricityOld),
          electricityNew: String(r.electricityNew),
          waterOld: String(r.waterOld),
          waterNew: String(r.waterNew),
        }),
      );
    }
  }, [id, isEdit]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        roomId: form.roomId,
        month: Number(form.month),
        year: Number(form.year),
        electricityOld: Number(form.electricityOld),
        electricityNew: Number(form.electricityNew),
        waterOld: Number(form.waterOld),
        waterNew: Number(form.waterNew),
      };

      if (isEdit && id) {
        await updateMeterReading(id, payload);
      } else {
        await upsertMeterReading(payload);
      }
      navigate("/owner/utilities");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  }

  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const years = Array.from({ length: 6 }, (_, i) => now.getFullYear() - i);

  return (
    <div className="max-w-xl">
      <h1 className="text-xl font-bold text-slate-900 mb-4">
        {isEdit ? "Sửa chỉ số" : "Nhập chỉ số điện nước"}
      </h1>
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {error}
        </div>
      )}
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="text-sm text-slate-600">Phòng *</label>
            <select
              required
              disabled={isEdit}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1 disabled:bg-slate-50"
              value={form.roomId}
              onChange={(e) => setForm({ ...form, roomId: e.target.value })}
            >
              <option value="">-- Chọn phòng --</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  Phòng {r.roomNumber}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600">Tháng *</label>
            <select
              required
              disabled={isEdit}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1 disabled:bg-slate-50"
              value={form.month}
              onChange={(e) => setForm({ ...form, month: e.target.value })}
            >
              {months.map((m) => (
                <option key={m} value={m}>
                  Tháng {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600">Năm *</label>
            <select
              required
              disabled={isEdit}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1 disabled:bg-slate-50"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <h2 className="font-medium text-slate-800 mb-3">
            ⚡ Chỉ số điện (kWh)
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-600">Chỉ số cũ *</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
                value={form.electricityOld}
                onChange={(e) =>
                  setForm({ ...form, electricityOld: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-sm text-slate-600">Chỉ số mới *</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
                value={form.electricityNew}
                onChange={(e) =>
                  setForm({ ...form, electricityNew: e.target.value })
                }
              />
            </div>
            {form.electricityOld && form.electricityNew && (
              <div className="col-span-2 text-sm text-blue-600 bg-blue-50 px-3 py-2 rounded-lg">
                Tiêu thụ:{" "}
                {(
                  Number(form.electricityNew) - Number(form.electricityOld)
                ).toFixed(2)}{" "}
                kWh × 3,500đ ={" "}
                {(
                  (Number(form.electricityNew) - Number(form.electricityOld)) *
                  3500
                ).toLocaleString("vi-VN")}
                đ
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <h2 className="font-medium text-slate-800 mb-3">
            💧 Chỉ số nước (m³)
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-600">Chỉ số cũ *</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
                value={form.waterOld}
                onChange={(e) => setForm({ ...form, waterOld: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm text-slate-600">Chỉ số mới *</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
                value={form.waterNew}
                onChange={(e) => setForm({ ...form, waterNew: e.target.value })}
              />
            </div>
            {form.waterOld && form.waterNew && (
              <div className="col-span-2 text-sm text-teal-600 bg-teal-50 px-3 py-2 rounded-lg">
                Tiêu thụ:{" "}
                {(Number(form.waterNew) - Number(form.waterOld)).toFixed(2)} m³
                × 20,000đ ={" "}
                {(
                  (Number(form.waterNew) - Number(form.waterOld)) *
                  20000
                ).toLocaleString("vi-VN")}
                đ
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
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
            {submitting ? "Đang lưu..." : "Lưu"}
          </button>
        </div>
      </form>
    </div>
  );
}
