import { useEffect, useState } from "react";
import { listSettings, bulkUpsertSettings } from "./api";
import { toast } from "sonner";
import {
  Zap,
  Droplets,
  CreditCard,
  Save,
  Info,
} from "lucide-react";
import Skeleton from "../../components/ui/Skeleton";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [settings, setSettings] = useState({
    electricity_price_per_kwh: "3500",
    water_price_per_m3: "20000",
    bank_code: "MB",
    bank_account_no: "0987654321",
    bank_account_name: "CHU NHA TRO",
  });

  useEffect(() => {
    setLoading(true);
    listSettings()
      .then((res) => {
        if (res.map) {
          setSettings((prev) => ({
            ...prev,
            ...res.map,
          }));
        }
      })
      .catch(() => {
        // Use defaults
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await bulkUpsertSettings(settings);
      toast.success("Đã lưu cài đặt hệ thống thành công!");
    } catch {
      toast.error("Lưu cài đặt thất bại. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Cài đặt hệ thống</h1>
        <p className="mt-1 text-sm text-slate-500">
          Thiết lập đơn giá điện nước và thông tin nhận chuyển khoản VietQR.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Section 1: Đơn giá điện nước */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-teal-50 text-teal-700">
                <Zap size={18} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-base">
                  Đơn giá Điện & Nước
                </h2>
                <p className="text-xs text-slate-400">
                  Áp dụng tự động khi chốt chỉ số và tính tiền hóa đơn hàng tháng.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Zap size={14} className="text-amber-500" />
                  <span>Đơn giá điện (VNĐ / kWh) *</span>
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  step={100}
                  value={settings.electricity_price_per_kwh}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      electricity_price_per_kwh: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Mặc định: 3,500 đ/kWh
                </p>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Droplets size={14} className="text-blue-500" />
                  <span>Đơn giá nước (VNĐ / m³) *</span>
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  step={500}
                  value={settings.water_price_per_m3}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      water_price_per_m3: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Mặc định: 20,000 đ/m³
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Tài khoản nhận tiền VietQR */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-teal-50 text-teal-700">
                <CreditCard size={18} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-base">
                  Thông tin thanh toán VietQR
                </h2>
                <p className="text-xs text-slate-400">
                  Dùng để tạo mã QR thanh toán trên hóa đơn cho người thuê quét chuyển khoản.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Mã ngân hàng (Bank Code) *
                </label>
                <input
                  type="text"
                  required
                  value={settings.bank_code}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      bank_code: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="VD: MB, VCB, TCB, VPB..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Ví dụ: MB, VCB, ICB, ACB, BIDV
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Số tài khoản nhận tiền *
                </label>
                <input
                  type="text"
                  required
                  value={settings.bank_account_no}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      bank_account_no: e.target.value.trim(),
                    })
                  }
                  placeholder="VD: 0987654321"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 font-mono focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Tên chủ tài khoản *
                </label>
                <input
                  type="text"
                  required
                  value={settings.bank_account_name}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      bank_account_name: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="VD: NGUYEN VAN A"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-teal-50/60 p-3.5 border border-teal-100 text-xs text-teal-900">
              <Info size={16} className="shrink-0 text-teal-600" />
              <span>
                Mã QR chuẩn VietQR sẽ tự động kèm số tiền và nội dung hóa đơn khi khách thuê mở chi tiết hóa đơn.
              </span>
            </div>
          </div>

          {/* Submit button */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 transition-colors active:scale-[0.99]"
            >
              <Save size={17} />
              <span>{saving ? "Đang lưu..." : "Lưu thay đổi"}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
