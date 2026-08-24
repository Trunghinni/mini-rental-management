import { useEffect, useState } from "react";
import { getMyContract, listMyRepairs, createMyRepair } from "./api";
import { toast } from "sonner";
import {
  Wrench,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  X,
} from "lucide-react";
import StatusBadge from "../../components/ui/StatusBadge";
import Skeleton from "../../components/ui/Skeleton";

const priorityVariants: Record<string, { label: string; cls: string }> = {
  LOW: { label: "Thấp", cls: "bg-slate-100 text-slate-600" },
  NORMAL: { label: "Thường", cls: "bg-blue-50 text-blue-700" },
  HIGH: { label: "Khẩn", cls: "bg-red-100 text-red-700 font-semibold" },
};

const repairSteps = [
  { key: "PENDING", label: "Tiếp nhận", icon: Clock },
  { key: "IN_PROGRESS", label: "Đang xử lý", icon: Wrench },
  { key: "DONE", label: "Hoàn tất", icon: CheckCircle2 },
];

export default function TenantRepairsPage() {
  const [repairs, setRepairs] = useState<any[]>([]);
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    category: "Điện",
    description: "",
    priority: "NORMAL",
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const [r, c] = await Promise.allSettled([
      listMyRepairs(),
      getMyContract(),
    ]);
    if (r.status === "fulfilled") setRepairs(r.value);
    if (c.status === "fulfilled") setContract(c.value);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        toast.error("Kích thước ảnh tối đa 3MB");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!contract) {
      toast.error("Bạn chưa có hợp đồng phòng đang hiệu lực");
      return;
    }
    setSubmitting(true);
    try {
      await createMyRepair({
        roomId: contract.roomId,
        ...form,
        imageUrl: imagePreview ?? undefined,
      });
      toast.success("Đã gửi yêu cầu sửa chữa thành công!");
      setForm({ title: "", category: "Điện", description: "", priority: "NORMAL" });
      setImagePreview(null);
      setShowForm(false);
      await load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gửi yêu cầu thất bại");
    } finally {
      setSubmitting(false);
    }
  }

  function getStepIndex(status: string) {
    if (status === "DONE") return 2;
    if (status === "IN_PROGRESS") return 1;
    return 0; // PENDING
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-slate-900">Yêu cầu sửa chữa</h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Gửi phản ánh sự cố kỹ thuật và theo dõi tiến độ xử lý.
          </p>
        </div>
        {contract && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-1.5 shrink-0 rounded-xl bg-teal-700 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-teal-800 transition-colors active:scale-[0.98]"
          >
            {showForm ? <X size={16} /> : <Plus size={16} />}
            <span>{showForm ? "Đóng" : "Báo sự cố"}</span>
          </button>
        )}
      </div>

      {/* Form tạo yêu cầu mới */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-teal-200 bg-white p-5 md:p-6 shadow-sm space-y-4 animate-in fade-in"
        >
          <div className="flex items-center gap-2 text-teal-800 font-bold text-base pb-2 border-b border-slate-100">
            <Wrench size={18} />
            <span>Thông tin sự cố cần khắc phục</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tiêu đề sự cố *
              </label>
              <input
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                placeholder="VD: Quạt trần kêu to, vòi nước rò rỉ, bóng đèn chớp tắt..."
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Danh mục sự cố
              </label>
              <select
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option>Điện</option>
                <option>Nước</option>
                <option>Cửa / Khóa</option>
                <option>Nội thất / Thiết bị</option>
                <option>Vệ sinh / Thoát nước</option>
                <option>Khác</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Mức độ khẩn cấp
              </label>
              <select
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="LOW">Thấp (Chưa gấp)</option>
                <option value="NORMAL">Bình thường</option>
                <option value="HIGH">Khẩn cấp (Ảnh hưởng sinh hoạt)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Mô tả chi tiết vị trí & hiện trạng
              </label>
              <textarea
                rows={3}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                placeholder="Ghi rõ tình trạng để thợ chuẩn bị dụng cụ phù hợp..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>

            {/* Image upload (1 image max) */}
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Ảnh chụp thực tế <span className="font-normal text-slate-400">(Tối đa 1 ảnh minh chứng)</span>
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 cursor-pointer"
              />
              {imagePreview && (
                <div className="mt-3 relative inline-block">
                  <img
                    src={imagePreview}
                    alt="Ảnh sự cố"
                    className="h-28 w-auto rounded-xl border border-slate-200 object-cover shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setImagePreview(null)}
                    className="absolute -top-2 -right-2 grid h-6 w-6 place-items-center rounded-full bg-red-600 text-white text-xs shadow-sm hover:bg-red-700"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-xl bg-teal-700 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60 transition-colors shadow-sm"
            >
              {submitting ? "Đang gửi..." : "Gửi yêu cầu ngay"}
            </button>
          </div>
        </form>
      )}

      {/* No contract alert */}
      {!contract && !loading && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-center gap-3 text-xs sm:text-sm text-amber-800">
          <AlertTriangle size={20} className="shrink-0 text-amber-600" />
          <span>Bạn cần có hợp đồng thuê phòng đang hiệu lực để gửi yêu cầu hỗ trợ sửa chữa.</span>
        </div>
      )}

      {/* Repairs List with Stepper */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ))}
        </div>
      ) : repairs.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-teal-50 text-teal-700">
            <Wrench size={26} />
          </div>
          <p className="font-semibold text-slate-800 text-base">Chưa có yêu cầu sửa chữa nào</p>
          <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-sm mx-auto">
            Khi phát sinh sự cố điện nước, thiết bị phòng, hãy nhấn "+ Báo sự cố" ở góc trên.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {repairs.map((r) => {
            const currentStep = getStepIndex(r.status);
            const prio = priorityVariants[r.priority] ?? priorityVariants.NORMAL;

            return (
              <div
                key={r.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-all space-y-4"
              >
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-base">
                        {r.title}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs ${prio.cls}`}
                      >
                        {prio.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      Danh mục: <span className="font-medium text-slate-600">{r.category}</span> · Phòng {r.room.roomNumber} · Gửi lúc {new Date(r.createdAt).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                  <div>
                    {r.status === "DONE" ? (
                      <StatusBadge variant="success" label="Đã hoàn thành" />
                    ) : r.status === "IN_PROGRESS" ? (
                      <StatusBadge variant="info" label="Đang xử lý" />
                    ) : (
                      <StatusBadge variant="warning" label="Chờ tiếp nhận" />
                    )}
                  </div>
                </div>

                {/* Description & Image */}
                {r.description && (
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {r.description}
                  </p>
                )}

                {r.imageUrl && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">Ảnh đính kèm:</p>
                    <img
                      src={r.imageUrl}
                      alt="Ảnh sự cố"
                      className="h-28 w-auto rounded-xl border border-slate-200 object-cover"
                    />
                  </div>
                )}

                {/* Visual Timeline Stepper */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between relative">
                    {/* Connecting line */}
                    <div className="absolute top-4 left-6 right-6 h-0.5 bg-slate-200 -z-0" />
                    <div
                      className="absolute top-4 left-6 h-0.5 bg-teal-600 transition-all duration-500 -z-0"
                      style={{
                        width:
                          currentStep === 0
                            ? "0%"
                            : currentStep === 1
                              ? "50%"
                              : "calc(100% - 3rem)",
                      }}
                    />

                    {repairSteps.map((step, idx) => {
                      const StepIcon = step.icon;
                      const isCompleted = idx < currentStep;
                      const isCurrent = idx === currentStep;

                      return (
                        <div
                          key={step.key}
                          className="flex flex-col items-center gap-1.5 relative z-10"
                        >
                          <div
                            className={`grid h-8 w-8 place-items-center rounded-full border-2 transition-all ${
                              isCurrent
                                ? "border-teal-600 bg-teal-600 text-white shadow-md scale-110"
                                : isCompleted
                                  ? "border-teal-600 bg-teal-50 text-teal-700"
                                  : "border-slate-300 bg-white text-slate-400"
                            }`}
                          >
                            <StepIcon size={14} />
                          </div>
                          <span
                            className={`text-[11px] font-semibold ${
                              isCurrent
                                ? "text-teal-700 font-bold"
                                : isCompleted
                                  ? "text-slate-700"
                                  : "text-slate-400"
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
