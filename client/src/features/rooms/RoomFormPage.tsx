import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { X, Loader2, ImagePlus } from "lucide-react";
import { createRoom, updateRoom, getRoom, uploadRoomImage } from "./api";
import { getImageUrl } from "../../services/api";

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
  const [uploading, setUploading] = useState(false);

  type RoomFormState = {
    roomNumber: string;
    floor: string;
    area: string;
    price: string;
    status: "VACANT" | "OCCUPIED" | "REPAIR";
    amenities: string[];
    images: string[];
    description: string;
  };

  const [form, setForm] = useState<RoomFormState>({
    roomNumber: "",
    floor: "",
    area: "",
    price: "",
    status: "VACANT",
    amenities: [],
    images: [],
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
            amenities: room.amenities || [],
            images: room.images || [],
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

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (form.images.length + files.length > 6) {
      toast.error("Tối đa 6 ảnh cho mỗi phòng. Vui lòng chọn ít hơn.");
      e.target.value = "";
      return;
    }

    setUploading(true);
    const uploadPromises = Array.from(files).map((file) => uploadRoomImage(file));

    try {
      const results = await Promise.all(uploadPromises);
      const newUrls = results.map((r) => r.url);
      setForm((f) => ({
        ...f,
        images: [...f.images, ...newUrls].slice(0, 6),
      }));
      toast.success(`Đã tải lên ${results.length} ảnh`);
    } catch (err: any) {
      const msg = err.response?.data?.message || "Tải ảnh thất bại. Vui lòng thử lại.";
      toast.error(msg);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function handleRemoveImage(index: number) {
    setForm((f) => ({
      ...f,
      images: f.images.filter((_, i) => i !== index),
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
      toast.success(isEdit ? "Cập nhật phòng thành công!" : "Thêm phòng mới thành công!");
      navigate("/owner/rooms");
    } catch (err: any) {
      const msg = err.response?.data?.message || "Lưu phòng thất bại.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl space-y-5">
        <div className="h-8 w-48 animate-pulse rounded bg-[#FAF6F0]" />
        <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-6 space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 animate-pulse rounded-lg bg-[#FAF6F0]" />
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
          className="text-sm text-[#7C4A2D] hover:text-[#5E3820] flex items-center gap-1 mb-1 font-medium"
        >
          ← Quản lý phòng
        </button>
        <h1 className="text-2xl font-bold text-[#2B211A]">
          {isEdit ? "Chỉnh sửa phòng" : "Thêm phòng mới"}
        </h1>
        <p className="mt-1 text-sm text-[#8A7A68]">
          {isEdit
            ? "Cập nhật thông tin chi tiết của phòng trọ."
            : "Nhập thông tin chi tiết để thêm phòng trọ mới."}
        </p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        {/* Basic Info */}
        <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 shadow-xs">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[#8A7A68]">
            <span>🏠</span> Thông tin cơ bản
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#2B211A]">
                Số phòng <span className="text-red-500">*</span>
              </label>
              <input
                required
                className="w-full rounded-lg border border-[#E8DFD3] bg-[#FAF6F0] px-3 py-2.5 text-sm transition focus:border-[#7C4A2D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C4A2D]/20 text-[#2B211A]"
                placeholder="Vd: 101, P.A1"
                value={form.roomNumber}
                onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#2B211A]">
                Tầng <span className="text-red-500">*</span>
              </label>
              <input
                required
                type="number"
                min={1}
                className="w-full rounded-lg border border-[#E8DFD3] bg-[#FAF6F0] px-3 py-2.5 text-sm transition focus:border-[#7C4A2D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C4A2D]/20 text-[#2B211A]"
                placeholder="Vd: 1, 2"
                value={form.floor}
                onChange={(e) => setForm({ ...form, floor: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#2B211A]">
                Diện tích (m²) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  required
                  type="number"
                  min={1}
                  className="w-full rounded-lg border border-[#E8DFD3] bg-[#FAF6F0] px-3 py-2.5 pr-10 text-sm transition focus:border-[#7C4A2D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C4A2D]/20 text-[#2B211A]"
                  placeholder="Vd: 25"
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#8A7A68]">
                  m²
                </span>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#2B211A]">
                Giá thuê/tháng <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  required
                  type="number"
                  min={0}
                  className="w-full rounded-lg border border-[#E8DFD3] bg-[#FAF6F0] px-3 py-2.5 pr-16 text-sm transition focus:border-[#7C4A2D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C4A2D]/20 text-[#2B211A]"
                  placeholder="Vd: 3500000"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#8A7A68]">
                  VNĐ
                </span>
              </div>
              {form.price && (
                <p className="mt-1 text-xs text-[#7C4A2D] font-medium">
                  = {Number(form.price).toLocaleString("vi-VN")}đ
                </p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-[#2B211A]">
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
                        ? "border-[#5C7A5C] bg-[#EBF2EB] text-[#3D5A3D]"
                        : opt.color === "blue"
                          ? "border-[#5C7089] bg-[#EDF2F7] text-[#45556B]"
                          : "border-[#B08D57] bg-[#FAF4EB] text-[#8C6A34]"
                      : "border-[#E8DFD3] text-[#8A7A68] hover:border-[#7C4A2D]/40 hover:bg-[#FAF6F0]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Room Images */}
        <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[#8A7A68]">
              <span>🖼️</span> Ảnh phòng trọ
            </h2>
            <span className="text-xs text-[#8A7A68] font-medium">
              {form.images.length}/6 ảnh
            </span>
          </div>

          <div className="space-y-3">
            {/* Grid of existing/uploaded images */}
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
              {form.images.map((img, idx) => (
                <div
                  key={idx}
                  className="group relative aspect-square overflow-hidden rounded-xl border border-[#E8DFD3] bg-[#FAF6F0] shadow-2xs"
                >
                  <img
                    src={getImageUrl(img)}
                    alt={`Ảnh ${idx + 1}`}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-rose-600 transition-colors shadow-sm"
                    title="Xoá ảnh này"
                  >
                    <X size={13} />
                  </button>
                  {idx === 0 && (
                    <span className="absolute bottom-1 left-1 rounded bg-[#7C4A2D]/85 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                      Ảnh bìa
                    </span>
                  )}
                </div>
              ))}

              {/* Upload trigger button if under 6 images */}
              {form.images.length < 6 && (
                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E8DFD3] bg-[#FAF6F0] p-2 text-center transition-colors hover:border-[#7C4A2D] hover:bg-[#FAF4EB]">
                  {uploading ? (
                    <Loader2 size={24} className="animate-spin text-[#7C4A2D]" />
                  ) : (
                    <>
                      <ImagePlus size={22} className="text-[#8A7A68]" />
                      <span className="mt-1 text-[11px] font-medium text-[#8A7A68]">
                        Tải ảnh lên
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploading}
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <p className="text-xs text-[#8A7A68]">
              Hỗ trợ JPG, PNG, WEBP. Tối đa 5MB/ảnh. Giới hạn tối đa 6 ảnh mỗi phòng.
            </p>
          </div>
        </div>

        {/* Amenities */}
        <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 shadow-xs">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[#8A7A68]">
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
                    ? "border-[#7C4A2D] bg-[#FAF4EB] text-[#7C4A2D] font-medium"
                    : "border-[#E8DFD3] text-[#8A7A68] hover:border-[#7C4A2D]/40 hover:bg-[#FAF6F0]"
                }`}
              >
                <span>{icon}</span>
                {label}
                {form.amenities.includes(label) && (
                  <span className="ml-0.5 text-[#7C4A2D]">✓</span>
                )}
              </button>
            ))}
          </div>
          {form.amenities.length > 0 && (
            <p className="mt-3 text-xs text-[#8A7A68]">
              Đã chọn: {form.amenities.join(", ")}
            </p>
          )}
        </div>

        {/* Description */}
        <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 shadow-xs">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[#8A7A68]">
            <span>📝</span> Mô tả thêm
          </h2>
          <textarea
            className="w-full rounded-lg border border-[#E8DFD3] bg-[#FAF6F0] px-3 py-2.5 text-sm transition focus:border-[#7C4A2D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C4A2D]/20 text-[#2B211A]"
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
            className="rounded-lg border border-[#E8DFD3] px-5 py-2.5 text-sm font-medium text-[#8A7A68] hover:bg-[#FAF6F0] hover:text-[#2B211A] transition-colors"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="flex items-center gap-2 rounded-lg bg-[#7C4A2D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#5E3820] disabled:opacity-60 transition-colors shadow-xs"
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
