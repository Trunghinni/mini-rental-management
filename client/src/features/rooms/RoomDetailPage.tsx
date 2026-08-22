import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getRoom } from "./api";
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

  useEffect(() => {
    if (id) void getRoom(id).then((v) => setRoom(v as DetailRoom));
  }, [id]);

  if (!room) {
    return (
      <div className="space-y-5">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-5 animate-pulse rounded bg-slate-100" />
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="space-y-3">
              <div className="h-10 w-10 animate-pulse rounded-full bg-slate-100" />
              <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tenant = room.contracts?.[0]?.tenant;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <button
            onClick={() => navigate("/owner/rooms")}
            className="text-sm text-teal-600 hover:text-teal-700 flex items-center gap-1 mb-1"
          >
            ← Quản lý phòng
          </button>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">
              Phòng {room.roomNumber}
            </h1>
            <RoomStatusBadge status={room.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Tầng {room.floor} · {room.area} m² ·{" "}
            {Number(room.price).toLocaleString("vi-VN")}đ/tháng
          </p>
        </div>
        <Link
          to={`/owner/rooms/${room.id}/edit`}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          ✏️ Chỉnh sửa
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-slate-200">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 border-b-2 px-4 pb-3 pt-1 text-sm font-medium transition-colors ${
              tab === t
                ? "border-teal-600 text-teal-700"
                : "border-transparent text-slate-500 hover:text-slate-700"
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
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <h2 className="mb-4 font-semibold text-slate-900">Thông tin phòng</h2>
            <dl className="grid grid-cols-2 gap-5 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-400">Tầng</dt>
                <dd className="mt-1 font-medium text-slate-800">
                  Tầng {room.floor}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Diện tích</dt>
                <dd className="mt-1 font-medium text-slate-800">
                  {room.area} m²
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Giá thuê</dt>
                <dd className="mt-1 font-semibold text-teal-700">
                  {Number(room.price).toLocaleString("vi-VN")}đ/tháng
                </dd>
              </div>
              <div className="col-span-2 sm:col-span-3">
                <dt className="text-xs text-slate-400 mb-2">Tiện ích</dt>
                <dd>
                  {room.amenities.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {room.amenities.map((a) => (
                        <span
                          key={a}
                          className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-slate-400 text-sm">Chưa cập nhật</span>
                  )}
                </dd>
              </div>
              {room.description && (
                <div className="col-span-2 sm:col-span-3">
                  <dt className="text-xs text-slate-400">Mô tả</dt>
                  <dd className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {room.description}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* Tenant info */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-semibold text-slate-900">
              Người thuê hiện tại
            </h2>
            {tenant ? (
              <div>
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-teal-100 font-bold text-teal-700">
                    {tenant.fullName.slice(0, 1)}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{tenant.fullName}</p>
                    <p className="text-xs text-slate-400">{tenant.phone}</p>
                  </div>
                </div>
                {room.contracts?.[0] && (
                  <div className="mt-4 space-y-2 rounded-lg bg-slate-50 p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Bắt đầu</span>
                      <span className="font-medium text-slate-700">
                        {new Date(room.contracts[0].startDate).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Kết thúc</span>
                      <span className="font-medium text-slate-700">
                        {new Date(room.contracts[0].endDate).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-4">
                <div className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-xl">
                  🏠
                </div>
                <p className="text-sm text-slate-500">Phòng đang trống</p>
                <Link
                  to="/owner/contracts/new"
                  className="mt-3 inline-flex text-sm font-medium text-teal-600 hover:text-teal-700"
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
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Lịch sử chỉ số điện nước</h2>
            <Link
              to="/owner/utilities/new"
              className="text-sm font-medium text-teal-600 hover:text-teal-700"
            >
              + Nhập chỉ số
            </Link>
          </div>
          {room.meterReadings?.length ? (
            <div className="space-y-2">
              {room.meterReadings.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm"
                >
                  <span className="font-medium text-slate-700">
                    T{r.month}/{r.year}
                  </span>
                  <div className="flex gap-4 text-slate-600">
                    <span>⚡ {r.electricityNew} kWh</span>
                    <span>💧 {r.waterNew} m³</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <div className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-xl">
                ⚡
              </div>
              <p className="text-sm text-slate-500">Chưa có chỉ số nào.</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
