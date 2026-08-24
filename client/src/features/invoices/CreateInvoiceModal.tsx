import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { createInvoice, bulkCreateInvoices } from "./api";
import { toast } from "sonner";
import {
  X,
  Receipt,
  Plus,
  Sparkles,
} from "lucide-react";

interface CreateInvoiceModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateInvoiceModal({
  onClose,
  onSuccess,
}: CreateInvoiceModalProps) {
  const [tab, setTab] = useState<"single" | "bulk">("single");
  const [contracts, setContracts] = useState<any[]>([]);
  const [loadingContracts, setLoadingContracts] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // Form đơn lẻ
  const [contractId, setContractId] = useState("");
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);
  const [roomFee, setRoomFee] = useState(0);
  const [electricityFee, setElectricityFee] = useState(0);
  const [waterFee, setWaterFee] = useState(0);
  const [otherFee, setOtherFee] = useState(0);
  // Default dueDate = 10th of next month
  const defaultDueDate = new Date(year, month, 10).toISOString().split("T")[0];
  const [dueDate, setDueDate] = useState(defaultDueDate);

  // Form hàng loạt
  const [bulkMonth, setBulkMonth] = useState(currentMonth);
  const [bulkYear, setBulkYear] = useState(currentYear);
  const [bulkDueDay, setBulkDueDay] = useState(10);

  useEffect(() => {
    api
      .get("/contracts", { params: { status: "ACTIVE" } })
      .then((res) => {
        setContracts(res.data);
        if (res.data.length > 0) {
          const first = res.data[0];
          setContractId(first.id);
          setRoomFee(Number(first.monthlyRent));
        }
      })
      .catch(() => toast.error("Không tải được danh sách hợp đồng."))
      .finally(() => setLoadingContracts(false));
  }, []);

  function handleContractChange(id: string) {
    setContractId(id);
    const selected = contracts.find((c) => c.id === id);
    if (selected) {
      setRoomFee(Number(selected.monthlyRent));
    }
  }

  async function handleSingleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!contractId) {
      toast.error("Vui lòng chọn phòng / hợp đồng");
      return;
    }
    setSubmitting(true);
    try {
      await createInvoice({
        contractId,
        month: Number(month),
        year: Number(year),
        roomFee: Number(roomFee),
        electricityFee: Number(electricityFee),
        waterFee: Number(waterFee),
        otherFee: Number(otherFee),
        dueDate,
      });
      toast.success("Đã tạo hóa đơn thành công! Khách thuê đã có thể thấy hóa đơn.");
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Tạo hóa đơn thất bại. Hóa đơn tháng này có thể đã tồn tại.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleBulkSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await bulkCreateInvoices({
        month: Number(bulkMonth),
        year: Number(bulkYear),
        dueDay: Number(bulkDueDay),
      });

      const createdCount = res.created?.length ?? 0;
      const skippedCount = res.skipped?.length ?? 0;

      if (createdCount > 0) {
        toast.success(
          `Đã tạo thành công hóa đơn cho ${createdCount} phòng! (${skippedCount} phòng bỏ qua do đã có hóa đơn hoặc chưa chốt điện nước).`,
        );
      } else {
        toast.warning(
          `Không tạo được hóa đơn nào. Cả ${skippedCount} phòng đều đã có hóa đơn hoặc chưa nhập chỉ số điện nước.`,
        );
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Tạo hóa đơn tự động thất bại.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const totalAmount =
    Number(roomFee) +
    Number(electricityFee) +
    Number(waterFee) +
    Number(otherFee);

  const selectedContract = contracts.find((c) => c.id === contractId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => !submitting && onClose()}
      />

      {/* Modal Box */}
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-teal-50 text-teal-700">
              <Receipt size={20} />
            </div>
            <span>Lập Hóa Đơn Thu Tiền</span>
          </div>
          <button
            onClick={onClose}
            disabled={submitting}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab("single")}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg transition-colors ${
              tab === "single"
                ? "bg-white text-teal-800 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Plus size={15} />
            <span>Tạo từng phòng</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("bulk")}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg transition-colors ${
              tab === "bulk"
                ? "bg-white text-teal-800 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Sparkles size={15} />
            <span>Tạo tự động tất cả phòng</span>
          </button>
        </div>

        {/* Tab 1: Form đơn lẻ */}
        {tab === "single" && (
          <form onSubmit={handleSingleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Chọn phòng thuê & người thuê *
              </label>
              {loadingContracts ? (
                <div className="text-xs text-slate-400">Đang tải phòng...</div>
              ) : contracts.length === 0 ? (
                <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs text-amber-800">
                  Chưa có phòng nào có hợp đồng đang hiệu lực. Vui lòng tạo hợp đồng thuê phòng trước.
                </div>
              ) : (
                <select
                  required
                  value={contractId}
                  onChange={(e) => handleContractChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  {contracts.map((c) => (
                    <option key={c.id} value={c.id}>
                      Phòng {c.room?.roomNumber} — {c.tenant?.fullName} ({Number(c.monthlyRent).toLocaleString("vi-VN")}đ/tháng)
                    </option>
                  ))}
                </select>
              )}
              {selectedContract && (
                <p className="mt-1 text-[11px] text-teal-700 font-medium">
                  👤 Khách thuê: {selectedContract.tenant?.fullName} · SĐT: {selectedContract.tenant?.phone || "—"}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tháng *
                </label>
                <select
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:border-teal-500 focus:outline-none"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      Tháng {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Năm *
                </label>
                <input
                  type="number"
                  required
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tiền thuê phòng (VNĐ) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  step={10000}
                  value={roomFee}
                  onChange={(e) => setRoomFee(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tiền điện (VNĐ)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={electricityFee}
                  onChange={(e) => setElectricityFee(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:border-teal-500 focus:outline-none"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tiền nước (VNĐ)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={waterFee}
                  onChange={(e) => setWaterFee(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:border-teal-500 focus:outline-none"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Phí khác / Dịch vụ (VNĐ)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={otherFee}
                  onChange={(e) => setOtherFee(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:border-teal-500 focus:outline-none"
                  placeholder="0"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Hạn thanh toán *
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium focus:border-teal-500 focus:outline-none"
              />
            </div>

            {/* Total summary */}
            <div className="rounded-xl bg-teal-50/70 border border-teal-200 p-3.5 flex items-center justify-between">
              <span className="text-xs font-bold text-teal-900 uppercase">
                Tổng cộng hóa đơn:
              </span>
              <span className="text-xl font-extrabold text-teal-700">
                {totalAmount.toLocaleString("vi-VN")}đ
              </span>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={submitting || contracts.length === 0}
                className="flex-1 rounded-xl bg-teal-700 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60 transition-colors shadow-sm"
              >
                {submitting ? "Đang tạo..." : "Xác nhận tạo hóa đơn"}
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Form tạo hàng loạt */}
        {tab === "bulk" && (
          <form onSubmit={handleBulkSubmit} className="space-y-4">
            <div className="rounded-xl bg-blue-50 border border-blue-200 p-3.5 text-xs text-blue-900 flex items-start gap-2.5">
              <Sparkles size={18} className="shrink-0 text-blue-600 mt-0.5" />
              <span>
                Hệ thống sẽ tự động quét tất cả các phòng đang thuê, lấy chỉ số điện nước đã chốt của tháng và tính toán hóa đơn tự động theo đơn giá cấu hình.
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tháng xuất hóa đơn *
                </label>
                <select
                  value={bulkMonth}
                  onChange={(e) => setBulkMonth(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:border-teal-500 focus:outline-none"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      Tháng {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Năm *
                </label>
                <input
                  type="number"
                  required
                  value={bulkYear}
                  onChange={(e) => setBulkYear(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Ngày đến hạn nộp tiền trong tháng sau *
              </label>
              <input
                type="number"
                required
                min={1}
                max={28}
                value={bulkDueDay}
                onChange={(e) => setBulkDueDay(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium focus:border-teal-500 focus:outline-none"
                placeholder="VD: 10 (tức ngày 10 tháng sau)"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Ví dụ: 10 nghĩa là hạn đóng đến ngày 10 của tháng kế tiếp.
              </p>
            </div>

            <div className="flex gap-2.5 pt-3">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-xl bg-teal-700 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60 transition-colors shadow-sm"
              >
                {submitting ? "Đang xử lý..." : "Tạo hàng loạt ngay"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
