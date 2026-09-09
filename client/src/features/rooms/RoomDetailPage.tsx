import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, X, Maximize2, Image as ImageIcon } from "lucide-react";
import { getRoom } from "./api";
import { getImageUrl } from "../../services/api";
import type { Room } from "./types";
import RoomStatusBadge from "./RoomStatusBadge";

type DetailRoom = Room & {
  description?: string;
  meterReadings?: {
    id: string;
    month: number;
    year: number;
    electricityNew: number;
    waterNew: number;
  }[];
};

const TABS = ["Tổng quan", "Điện nước"] as const;
type Tab = (typeof TABS)[number];

export default function RoomDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState<DetailRoom | null>(null);
  const [tab, setTab] = useState<Tab>("Tổng quan");
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  useEffect(() => {
    if (id) void getRoom(id).then((v) => setRoom(v as DetailRoom));
  }, [id]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!lightboxOpen) return;
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") nextLightboxImage();
      if (e.key === "ArrowLeft") prevLightboxImage();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, room?.images?.length]);

  function openLightbox(idx: number) {
    setLightboxIdx(idx);
    setLightboxOpen(true);
  }

  function nextLightboxImage() {
    if (!room?.images?.length) return;
    setLightboxIdx((prev) => (prev + 1) % room.images!.length);
  }

  function prevLightboxImage() {
    if (!room?.images?.length) return;
    setLightboxIdx((prev) => (prev - 1 + room.images!.length) % room.images!.length);
  }

  if (!room) {
    return (
      <div className="space-y-5">
        <div className="h-8 w-48 animate-pulse rounded bg-[#FAF6F0]" />
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 lg:col-span-2">
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-5 animate-pulse rounded bg-[#FAF6F0]" />
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5">
            <div className="space-y-3">
              <div className="h-10 w-10 animate-pulse rounded-full bg-[#FAF6F0]" />
              <div className="h-4 w-28 animate-pulse rounded bg-[#FAF6F0]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tenant = room.contracts?.[0]?.tenant;
  const images = room.images || [];

  return (
    <div className="space-y-5">
      {/* Lightbox Modal */}
      {lightboxOpen && images.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Top counter & close button */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-white z-10">
            <span className="text-xs sm:text-sm font-medium bg-white/10 px-3 py-1 rounded-full backdrop-blur-xs">
              Ảnh {lightboxIdx + 1} / {images.length}
            </span>
            <button
              onClick={() => setLightboxOpen(false)}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              title="Đóng (Esc)"
            >
              <X size={18} />
            </button>
          </div>

          {/* Prev button */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                prevLightboxImage();
              }}
              className="absolute left-3 top-1/2 -translate-y-1/2 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25 transition-colors z-10"
              title="Ảnh trước (Mũi tên trái)"
            >
              <ChevronLeft size={22} />
            </button>
          )}

          {/* Center Image */}
          <div
            className="max-h-[85vh] max-w-[90vw] overflow-hidden rounded-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={getImageUrl(images[lightboxIdx])}
              alt={`Ảnh phòng ${room.roomNumber}`}
              className="max-h-[85vh] max-w-[90vw] object-contain select-none"
            />
          </div>

          {/* Next button */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                nextLightboxImage();
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25 transition-colors z-10"
              title="Ảnh tiếp theo (Mũi tên phải)"
            >
              <ChevronRight size={22} />
            </button>
          )}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <button
            onClick={() => navigate("/owner/rooms")}
            className="text-sm text-[#7C4A2D] hover:text-[#5E3820] flex items-center gap-1 mb-1 font-medium"
          >
            ← Quản lý phòng
          </button>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#2B211A]">
              Phòng {room.roomNumber}
            </h1>
            <RoomStatusBadge status={room.status} />
          </div>
          <p className="mt-1 text-sm text-[#8A7A68]">
            Tầng {room.floor} · {room.area} m² ·{" "}
            {Number(room.price).toLocaleString("vi-VN")}đ/tháng
          </p>
        </div>
        <Link
          to={`/owner/rooms/${room.id}/edit`}
          className="rounded-lg border border-[#E8DFD3] bg-[#FFFDF9] px-4 py-2 text-sm font-medium text-[#2B211A] hover:bg-[#FAF6F0] transition-colors shadow-2xs"
        >
          ✏️ Chỉnh sửa
        </Link>
      </div>

      {/* Photo Banner / Gallery if room has images */}
      {images.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-[#E8DFD3] bg-[#FFFDF9] p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8A7A68] flex items-center gap-1.5">
              <ImageIcon size={15} className="text-[#7C4A2D]" />
              <span>Hình ảnh thực tế ({images.length})</span>
            </h2>
            <button
              onClick={() => openLightbox(selectedImageIdx)}
              className="text-xs font-medium text-[#7C4A2D] hover:text-[#5E3820] flex items-center gap-1"
            >
              <Maximize2 size={13} />
              <span>Phóng to</span>
            </button>
          </div>

          {/* Main Large Image */}
          <div
            className="group relative h-64 sm:h-80 md:h-96 w-full cursor-pointer overflow-hidden rounded-xl bg-[#FAF6F0]"
            onClick={() => openLightbox(selectedImageIdx)}
          >
            <img
              src={getImageUrl(images[selectedImageIdx])}
              alt={`Phòng ${room.roomNumber}`}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-102"
            />
            <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/15 flex items-center justify-center">
              <span className="rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 backdrop-blur-xs flex items-center gap-1.5">
                <Maximize2 size={13} /> Nhấn để xem lớn
              </span>
            </div>
          </div>

          {/* Thumbnail list if more than 1 image */}
          {images.length > 1 && (
            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImageIdx(i)}
                  className={`relative aspect-video h-16 sm:h-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                    selectedImageIdx === i
                      ? "border-[#7C4A2D] ring-2 ring-[#7C4A2D]/20"
                      : "border-[#E8DFD3] opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={getImageUrl(img)}
                    alt={`Thumbnail ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-[#E8DFD3]">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 border-b-2 px-4 pb-3 pt-1 text-sm font-medium transition-colors ${
              tab === t
                ? "border-[#7C4A2D] text-[#7C4A2D]"
                : "border-transparent text-[#8A7A68] hover:text-[#2B211A]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab: Tổng quan */}
      {tab === "Tổng quan" && (
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Main info */}
          <section className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 shadow-xs lg:col-span-2">
            <h2 className="mb-4 font-semibold text-[#2B211A]">Thông tin phòng</h2>
            <dl className="grid grid-cols-2 gap-5 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-[#8A7A68]">Tầng</dt>
                <dd className="mt-1 font-medium text-[#2B211A]">
                  Tầng {room.floor}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#8A7A68]">Diện tích</dt>
                <dd className="mt-1 font-medium text-[#2B211A]">
                  {room.area} m²
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#8A7A68]">Giá thuê</dt>
                <dd className="mt-1 font-semibold text-[#7C4A2D]">
                  {Number(room.price).toLocaleString("vi-VN")}đ/tháng
                </dd>
              </div>
              <div className="col-span-2 sm:col-span-3">
                <dt className="text-xs text-[#8A7A68] mb-2">Tiện ích</dt>
                <dd>
                  {room.amenities.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {room.amenities.map((a) => (
                        <span
                          key={a}
                          className="rounded-full bg-[#FAF4EB] border border-[#E8DFD3] px-2.5 py-1 text-xs font-medium text-[#7C4A2D]"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-[#8A7A68] text-sm">Chưa cập nhật</span>
                  )}
                </dd>
              </div>
              {room.description && (
                <div className="col-span-2 sm:col-span-3">
                  <dt className="text-xs text-[#8A7A68]">Mô tả</dt>
                  <dd className="mt-1 text-sm text-[#2B211A]/80 leading-relaxed">
                    {room.description}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* Tenant info */}
          <section className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 shadow-xs">
            <h2 className="mb-4 font-semibold text-[#2B211A]">
              Người thuê hiện tại
            </h2>
            {tenant ? (
              <div>
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-[#FAF4EB] border border-[#B08D57] font-bold text-[#7C4A2D]">
                    {tenant.fullName.slice(0, 1)}
                  </div>
                  <div>
                    <p className="font-medium text-[#2B211A]">{tenant.fullName}</p>
                    <p className="text-xs text-[#8A7A68]">{tenant.phone}</p>
                  </div>
                </div>
                {room.contracts?.[0] && (
                  <div className="mt-4 space-y-2 rounded-lg bg-[#FAF6F0] p-3 text-xs border border-[#E8DFD3]">
                    <div className="flex justify-between">
                      <span className="text-[#8A7A68]">Bắt đầu</span>
                      <span className="font-medium text-[#2B211A]">
                        {new Date(room.contracts[0].startDate).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8A7A68]">Kết thúc</span>
                      <span className="font-medium text-[#2B211A]">
                        {new Date(room.contracts[0].endDate).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-4">
                <div className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-full bg-[#FAF6F0] text-xl">
                  🏠
                </div>
                <p className="text-sm text-[#8A7A68]">Phòng đang trống</p>
                <Link
                  to="/owner/contracts/new"
                  className="mt-3 inline-flex text-sm font-medium text-[#7C4A2D] hover:text-[#5E3820]"
                >
                  + Tạo hợp đồng
                </Link>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Tab: Điện nước */}
      {tab === "Điện nước" && (
        <section className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[#2B211A]">Lịch sử chỉ số điện nước</h2>
            <Link
              to="/owner/utilities/new"
              className="text-sm font-medium text-[#7C4A2D] hover:text-[#5E3820]"
            >
              + Nhập chỉ số
            </Link>
          </div>
          {room.meterReadings?.length ? (
            <div className="space-y-2">
              {room.meterReadings.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-lg bg-[#FAF6F0] p-3 text-sm border border-[#E8DFD3]"
                >
                  <span className="font-medium text-[#2B211A]">
                    T{r.month}/{r.year}
                  </span>
                  <div className="flex gap-4 text-[#8A7A68]">
                    <span>⚡ {r.electricityNew} kWh</span>
                    <span>💧 {r.waterNew} m³</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <div className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-full bg-[#FAF6F0] text-xl">
                ⚡
              </div>
              <p className="text-sm text-[#8A7A68]">Chưa có chỉ số nào.</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
