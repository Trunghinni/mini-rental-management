import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/api";
import { createContract } from "./api";
import type { Room } from "../rooms/types";
import type { Tenant } from "../tenants/types";

type FormState = {
  roomId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  monthlyRent: string;
  deposit: string;
  paymentCycle: string;
  documentUrl: string;
};

const initialForm: FormState = {
  roomId: "",
  tenantId: "",
  startDate: "",
  endDate: "",
  monthlyRent: "",
  deposit: "",
  paymentCycle: "monthly",
  documentUrl: "",
};

export default function ContractFormPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initialForm);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Chỉ lấy phòng có trạng thái VACANT
    api
      .get<Room[]>("/rooms", { params: { status: "VACANT" } })
      .then((r) => setRooms(r.data));
    api.get<Tenant[]>("/tenants").then((r) => setTenants(r.data));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await createContract({
        ...form,
        monthlyRent: Number(form.monthlyRent),
        deposit: Number(form.deposit),
      });
      navigate("/owner/contracts");
    } catch (err: any) {
      setError(
        err?.response?.data?.message || "Có lỗi xảy ra khi tạo hợp đồng",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-bold text-slate-900 mb-4">
        Tạo hợp đồng mới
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
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-slate-600">
              Phòng (chỉ hiện phòng trống) *
            </label>
            <select
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
              value={form.roomId}
              onChange={(e) => setForm({ ...form, roomId: e.target.value })}
            >
              <option value="">-- Chọn phòng --</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  Phòng {r.roomNumber} —{" "}
                  {Number(r.price).toLocaleString("vi-VN")}đ/tháng
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm text-slate-600">Người thuê *</label>
            <select
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
              value={form.tenantId}
              onChange={(e) => setForm({ ...form, tenantId: e.target.value })}
            >
              <option value="">-- Chọn người thuê --</option>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.fullName} — {t.phone}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm text-slate-600">Ngày bắt đầu *</label>
            <input
              required
              type="date"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>

          <div>
            <label className="text-sm text-slate-600">Ngày kết thúc *</label>
            <input
              required
              type="date"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>

          <div>
            <label className="text-sm text-slate-600">
              Giá thuê/tháng (đ) *
            </label>
            <input
              required
              type="number"
              min="0"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
              value={form.monthlyRent}
              onChange={(e) =>
                setForm({ ...form, monthlyRent: e.target.value })
              }
            />
          </div>

          <div>
            <label className="text-sm text-slate-600">Tiền đặt cọc (đ)</label>
            <input
              type="number"
              min="0"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
              value={form.deposit}
              onChange={(e) => setForm({ ...form, deposit: e.target.value })}
            />
          </div>

          <div>
            <label className="text-sm text-slate-600">Chu kỳ thanh toán</label>
            <select
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
              value={form.paymentCycle}
              onChange={(e) =>
                setForm({ ...form, paymentCycle: e.target.value })
              }
            >
              <option value="monthly">Hàng tháng</option>
              <option value="quarterly">Hàng quý</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-slate-600">
              Link hợp đồng (nếu có)
            </label>
            <input
              type="url"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1"
              value={form.documentUrl}
              onChange={(e) =>
                setForm({ ...form, documentUrl: e.target.value })
              }
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/owner/contracts")}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-teal-700 text-white rounded-lg text-sm font-medium disabled:opacity-60"
          >
            {submitting ? "Đang lưu..." : "Tạo hợp đồng"}
          </button>
        </div>
      </form>
    </div>
  );
}
