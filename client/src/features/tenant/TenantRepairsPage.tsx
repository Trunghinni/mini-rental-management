import { useEffect, useState } from "react";
import { getMyContract, listMyRepairs, createMyRepair } from "./api";

const statusBadge: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  DONE: "bg-emerald-100 text-emerald-700",
};
const statusLabel: Record<string, string> = {
  PENDING: "Chờ tiếp nhận",
  IN_PROGRESS: "Đang xử lý",
  DONE: "Đã hoàn thành",
};
const priorityColors: Record<string, string> = {
  LOW: "bg-slate-100 text-slate-600",
  NORMAL: "bg-blue-50 text-blue-700",
  HIGH: "bg-red-100 text-red-700",
};
const priorityLabel: Record<string, string> = {
  LOW: "Thấp",
  NORMAL: "Thường",
  HIGH: "Khẩn",
};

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

  async function load() {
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!contract) return;
    setSubmitting(true);
    try {
      await createMyRepair({ roomId: contract.roomId, ...form });
      setForm({ title: "", category: "Điện", description: "", priority: "NORMAL" });
      setShowForm(false);
      await load();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Gửi yêu cầu thất bại");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-slate-900">Yêu cầu hỗ trợ</h1>
          <p className="mt-1 text-sm text-slate-500 hidden sm:block">
            Gửi và theo dõi yêu cầu sửa chữa, bảo trì.
          </p>
        </div>
        {contract && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="shrink-0 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 transition-colors active:scale-[0.98]"
          >
            + Gửi yêu cầu
          </button>
        )}
      </div>

      {/* Create Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-teal-200 bg-teal-50 p-5 space-y-4"
        >
          <h2 className="font-semibold text-teal-800">Gửi yêu cầu sửa chữa mới</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Tiêu đề *
              </label>
              <input
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Vd: Quạt trần bị hỏng"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Danh mục
              </label>
              <select
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option>Điện</option>
                <option>Nước</option>
                <option>Cửa / Khóa</option>
                <option>Vệ sinh</option>
                <option>Khác</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Mức độ ưu tiên
              </label>
              <select
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="LOW">Thấp</option>
                <option value="NORMAL">Thường</option>
                <option value="HIGH">Khẩn</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Mô tả thêm
              </label>
              <textarea
                rows={2}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Mô tả chi tiết tình trạng..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition-colors"
            >
              {submitting ? "Đang gửi..." : "Gửi yêu cầu"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      {!contract && !loading && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-700">
          <span className="text-lg">⚠️</span>
          <span>Bạn cần có hợp đồng đang hiệu lực để gửi yêu cầu sửa chữa.</span>
        </div>
      )}

      {/* Repairs List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3"
            >
              <div className="flex items-center gap-2">
                <div className="h-4 w-32 animate-pulse rounded bg-slate-100" />
                <div className="h-5 w-16 animate-pulse rounded-full bg-slate-100" />
              </div>
              <div className="h-3 w-48 animate-pulse rounded bg-slate-50" />
            </div>
          ))}
        </div>
      ) : repairs.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-2xl">
            🔧
          </div>
          <p className="font-medium text-slate-700">Chưa có yêu cầu nào</p>
          <p className="mt-1 text-sm text-slate-400">
            Nhấn "+ Gửi yêu cầu" để báo sự cố cần sửa chữa.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {repairs.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="font-medium text-slate-900 truncate">
                      {r.title}
                    </h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        statusBadge[r.status] ?? "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {statusLabel[r.status] ?? r.status}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        priorityColors[r.priority] ?? "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {priorityLabel[r.priority] ?? r.priority}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {r.category} · Phòng {r.room.roomNumber} ·{" "}
                    {new Date(r.createdAt).toLocaleDateString("vi-VN")}
                  </p>
                  {r.description && (
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {r.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
