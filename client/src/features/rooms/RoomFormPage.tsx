import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createRoom, updateRoom, getRoom } from "./api";

const AMENITIES = [
  { label: "Điều hòa", icon: "❄️" },
  { label: "Nóng lạnh", icon: "🚿" },
  { label: "Gác lửng", icon: "🛏️" },
  { label: "Máy giặt riêng", icon: "🫧" },
  { label: "Ban công", icon: "🌿" },
  { label: "Bãi xe", icon: "🅿️" },
  { label: "Internet", icon: "📶" },
  { label: "Tủ lạnh", icon: "🧊" },
];

export default function RoomFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  type RoomFormState = {
    roomNumber: string;
    floor: string;
    area: string;
    price: string;
    status: "VACANT" | "OCCUPIED" | "REPAIR";
    amenities: string[];
    description: string;
  };

  const [form, setForm] = useState<RoomFormState>({
    roomNumber: "",
    floor: "",
    area: "",
    price: "",
    status: "VACANT",
    amenities: [],
    description: "",
  });

  useEffect(() => {
    if (isEdit && id) {
      getRoom(id)
        .then((room) =>
          setForm({
            roomNumber: room.roomNumber,
            floor: String(room.floor),
            area: String(room.area),
            price: String(room.price),
            status: room.status,
            amenities: room.amenities,
            description: room.description || "",
          }),
        )
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  function toggleAmenity(a: string) {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a)
        ? f.amenities.filter((x) => x !== a)
        : [...f.amenities, a],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        floor: Number(form.floor),
        area: Number(form.area),
        price: Number(form.price),
      };
      if (isEdit && id) await updateRoom(id, payload);
      else await createRoom(payload);
      navigate("/owner/rooms");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl space-y-5">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      {/* Breadcrumb + Title */}
      <div className="mb-5">
        <button
          onClick={() => navigate("/owner/rooms")}
          className="text-sm text-teal-600 hover:text-teal-700 flex items-center gap-1 mb-1"
        >
          ← Quản lý phòng
        </button>
        <h1 className="text-2xl font-bold text-slate-900">
          {isEdit ? "Chỉnh sửa phòng" : "Thêm phòng mới"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isEdit
            ? "Cập nhật thông tin chi tiết của phòng trọ."
            : "Nhập thông tin chi tiết để thêm phòng trọ mới."}
        </p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        {/* Basic Info */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
            <span>🏠</span> Thông tin cơ bản
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Số phòng <span className="text-red-500">*</span>
              </label>
              <input
                required
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm transition focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-400/20"
                placeholder="Vd: 101, P.A1"
                value={form.roomNumber}
                onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Tầng <span className="text-red-500">*</span>
              </label>
              <input
                required
                type="number"
                min={1}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm transition focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-400/20"
                placeholder="Vd: 1, 2"
                value={form.floor}
                onChange={(e) => setForm({ ...form, floor: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Diện tích (m²) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  required
                  type="number"
                  min={1}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 pr-10 text-sm transition focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-400/20"
                  placeholder="Vd: 25"
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                  m²
                </span>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Giá thuê/tháng <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  required
                  type="number"
                  min={0}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 pr-16 text-sm transition focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-400/20"
                  placeholder="Vd: 3500000"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                  VNĐ
                </span>
              </div>
              {form.price && (
                <p className="mt-1 text-xs text-teal-600">
                  = {Number(form.price).toLocaleString("vi-VN")}đ
                </p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Trạng thái <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "VACANT", label: "Trống", color: "emerald" },
                { value: "OCCUPIED", label: "Đang thuê", color: "blue" },
                { value: "REPAIR", label: "Đang sửa", color: "amber" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      status: opt.value as RoomFormState["status"],
                    })
                  }
                  className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                    form.status === opt.value
                      ? opt.color === "emerald"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : opt.color === "blue"
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-amber-500 bg-amber-50 text-amber-700"
                      : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
            <span>✨</span> Tiện ích phòng
          </h2>
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map(({ label, icon }) => (
              <button
                type="button"
                key={label}
                onClick={() => toggleAmenity(label)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${
                  form.amenities.includes(label)
                    ? "border-teal-500 bg-teal-50 text-teal-700 font-medium"
                    : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span>{icon}</span>
                {label}
                {form.amenities.includes(label) && (
                  <span className="ml-0.5 text-teal-500">✓</span>
                )}
              </button>
            ))}
          </div>
          {form.amenities.length > 0 && (
            <p className="mt-3 text-xs text-slate-400">
              Đã chọn: {form.amenities.join(", ")}
            </p>
          )}
        </div>

        {/* Description */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
            <span>📝</span> Mô tả thêm
          </h2>
          <textarea
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm transition focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-400/20"
            rows={3}
            placeholder="Thông tin thêm về phòng..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pb-4">
          <button
            type="button"
            onClick={() => navigate("/owner/rooms")}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition-colors"
          >
            {saving ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Đang lưu...
              </>
            ) : (
              <>💾 {isEdit ? "Cập nhật" : "Thêm phòng"}</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
