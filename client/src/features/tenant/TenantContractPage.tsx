import { useEffect, useState } from "react";
import { getMyContract } from "./api";

export default function TenantContractPage() {
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyContract()
      .then(setContract)
      .catch(() => setContract(null))
      .finally(() => setLoading(false));
  }, []);

  const days = contract
    ? Math.ceil(
        (new Date(contract.endDate).getTime() - Date.now()) /
          (1000 * 60 * 60 * 24),
      )
    : 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Hợp đồng của tôi</h1>
        <p className="mt-1 text-sm text-slate-500">
          Thông tin hợp đồng thuê phòng hiện tại.
        </p>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 animate-pulse rounded-full bg-slate-100" />
            <div className="space-y-1.5">
              <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
              <div className="h-3 w-16 animate-pulse rounded bg-slate-50" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-1">
                <div className="h-3 w-20 animate-pulse rounded bg-slate-50" />
                <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      ) : !contract ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-2xl">
            📄
          </div>
          <p className="font-medium text-slate-700">Chưa có hợp đồng hiệu lực</p>
          <p className="mt-1 text-sm text-slate-400">
            Liên hệ chủ trọ để được kích hoạt hợp đồng.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Status Banner */}
          {days <= 30 && days > 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
              <span className="text-lg">⚠️</span>
              <div>
                <p className="text-sm font-semibold text-amber-700">
                  Hợp đồng sắp hết hạn trong {days} ngày
                </p>
                <p className="mt-0.5 text-xs text-amber-600">
                  Liên hệ chủ trọ để gia hạn hợp đồng kịp thời.
                </p>
              </div>
            </div>
          ) : days <= 0 ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
              <span className="text-lg">❌</span>
              <div>
                <p className="text-sm font-semibold text-red-700">
                  Hợp đồng đã hết hạn
                </p>
                <p className="mt-0.5 text-xs text-red-500">
                  Liên hệ chủ trọ để gia hạn hoặc làm mới hợp đồng.
                </p>
              </div>
            </div>
          ) : null}

          {/* Contract Card */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {/* Header */}
            <div className="border-b border-slate-100 bg-gradient-to-r from-teal-50 to-white px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal-100 font-bold text-teal-700 text-sm">
                  {contract.room.roomNumber}
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900">
                    Phòng {contract.room.roomNumber}
                  </h2>
                  <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                    Đang hiệu lực
                  </span>
                </div>
              </div>
            </div>

            {/* Details grid */}
            <dl className="grid grid-cols-2 gap-5 p-5 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-400">Ngày bắt đầu</dt>
                <dd className="mt-1 font-medium text-slate-800">
                  {new Date(contract.startDate).toLocaleDateString("vi-VN")}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Ngày kết thúc</dt>
                <dd className="mt-1 font-medium text-slate-800">
                  {new Date(contract.endDate).toLocaleDateString("vi-VN")}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Giá thuê/tháng</dt>
                <dd className="mt-1 font-semibold text-teal-700">
                  {Number(contract.monthlyRent).toLocaleString("vi-VN")}đ
                </dd>
              </div>
              {contract.depositAmount && (
                <div>
                  <dt className="text-xs text-slate-400">Tiền cọc</dt>
                  <dd className="mt-1 font-medium text-slate-800">
                    {Number(contract.depositAmount).toLocaleString("vi-VN")}đ
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-slate-400">Tầng</dt>
                <dd className="mt-1 font-medium text-slate-800">
                  Tầng {contract.room.floor}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Diện tích</dt>
                <dd className="mt-1 font-medium text-slate-800">
                  {contract.room.area} m²
                </dd>
              </div>
            </dl>

            {contract.terms && (
              <div className="border-t border-slate-100 px-5 py-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Điều khoản
                </p>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {contract.terms}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
