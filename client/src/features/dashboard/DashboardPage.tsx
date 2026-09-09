import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/api";
import {
  Home,
  Building2,
  Wallet,
  AlertTriangle,
  TrendingUp,
  ChevronRight,
  Clock,
  FileText,
  Wrench,
  Percent,
  CheckCircle2,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Skeleton, { SkeletonCard } from "../../components/ui/Skeleton";

type Overview = {
  kpis: {
    totalRooms: number;
    occupiedRooms: number;
    revenue: number;
    outstanding: number;
    overdueCount: number;
  };
  revenueChart: { month: number; year: number; revenue: number }[];
  notifications: {
    type: "OVERDUE" | "EXPIRING" | "REPAIR" | string;
    title: string;
    description: string;
  }[];
};

const money = (value: number) => `${Number(value).toLocaleString("vi-VN")}đ`;

export default function DashboardPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    api
      .get<Overview>("/dashboard/overview")
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const kpis = data?.kpis;
  const occupancyRate =
    kpis && kpis.totalRooms > 0
      ? Math.round((kpis.occupiedRooms / kpis.totalRooms) * 100)
      : 0;

  const chartData = (data?.revenueChart ?? []).map((item) => ({
    name: `T${item.month}/${String(item.year).slice(-2)}`,
    revenue: item.revenue,
    formatted: money(item.revenue),
  }));

  function handleNoticeClick(type: string) {
    if (type === "OVERDUE") navigate("/owner/invoices");
    else if (type === "EXPIRING") navigate("/owner/contracts");
    else if (type === "REPAIR") navigate("/owner/repairs");
  }

  function getNoticeIcon(type: string) {
    switch (type) {
      case "OVERDUE":
        return <AlertTriangle size={16} className="text-rose-600" />;
      case "EXPIRING":
        return <FileText size={16} className="text-amber-600" />;
      case "REPAIR":
        return <Wrench size={16} className="text-blue-600" />;
      default:
        return <Clock size={16} className="text-slate-500" />;
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#2B211A]">Tổng quan</h1>
        <p className="mt-1 text-sm text-[#8A7A68]">
          Theo dõi nhanh tình hình kinh doanh và vận hành nhà trọ.
        </p>
      </div>

      {/* KPI Cards Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {/* Card 1: Tổng số phòng */}
          <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 shadow-xs transition-all hover:shadow-md">
            <div className="flex items-center justify-between text-xs font-medium text-[#8A7A68]">
              <span>Tổng số phòng</span>
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#FAF4EB] text-[#7C4A2D]">
                <Home size={18} />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold text-[#2B211A]">
              {kpis?.totalRooms ?? 0}
            </div>
            <p className="mt-1 text-xs text-[#8A7A68]">Quy mô nhà trọ</p>
          </div>

          {/* Card 2: Phòng đang thuê */}
          <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 shadow-xs transition-all hover:shadow-md">
            <div className="flex items-center justify-between text-xs font-medium text-[#8A7A68]">
              <span>Phòng đang thuê</span>
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#EDF2F7] text-[#45556B]">
                <Building2 size={18} />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold text-[#45556B]">
              {kpis?.occupiedRooms ?? 0}
              <span className="text-xs font-normal text-[#8A7A68] ml-1.5">
                / {kpis?.totalRooms ?? 0} phòng
              </span>
            </div>
            <p className="mt-1 text-xs text-[#8A7A68]">Đang có khách ở</p>
          </div>

          {/* Card 3: Tỷ lệ lấp đầy */}
          <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 shadow-xs transition-all hover:shadow-md">
            <div className="flex items-center justify-between text-xs font-medium text-[#8A7A68]">
              <span>Tỷ lệ lấp đầy</span>
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#EBF2EB] text-[#3D5A3D]">
                <Percent size={17} />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#3D5A3D]">
                {occupancyRate}%
              </span>
            </div>
            {/* Progress bar */}
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#FAF4EB]">
              <div
                className="h-full rounded-full bg-[#5C7A5C] transition-all duration-500"
                style={{ width: `${occupancyRate}%` }}
              />
            </div>
          </div>

          {/* Card 4: Doanh thu tháng này */}
          <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 shadow-xs transition-all hover:shadow-md">
            <div className="flex items-center justify-between text-xs font-medium text-[#8A7A68]">
              <span>Doanh thu tháng này</span>
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#FAF4EB] text-[#B08D57]">
                <Wallet size={18} />
              </div>
            </div>
            <div className="mt-3 text-xl font-bold text-[#7C4A2D] truncate">
              {kpis ? money(kpis.revenue) : "0đ"}
            </div>
            <div className="mt-1 flex items-center gap-1 text-xs text-[#8A7A68]">
              <TrendingUp size={13} className="text-[#B5651D]" />
              <span>Tiền đã thu thực tế</span>
            </div>
          </div>

          {/* Card 5: Hóa đơn quá hạn */}
          <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 shadow-xs transition-all hover:shadow-md">
            <div className="flex items-center justify-between text-xs font-medium text-[#8A7A68]">
              <span>Hóa đơn quá hạn</span>
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#FDF0EE] text-[#A6483C]">
                <AlertTriangle size={18} />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold text-[#A6483C]">
              {kpis?.overdueCount ?? 0}
            </div>
            <p className="mt-1 text-xs text-[#A6483C]">Cần nhắc thanh toán</p>
          </div>
        </div>
      )}

      {/* Main Charts & Activity Section */}
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* Revenue Chart Section */}
        <section className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 md:p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-[#2B211A] text-base">
                Biểu đồ doanh thu
              </h2>
              <p className="text-xs text-[#8A7A68] mt-0.5">
                Doanh thu đã thu thực tế 6 tháng gần nhất
              </p>
            </div>
          </div>

          {loading ? (
            <div className="h-64 flex items-center justify-center">
              <Skeleton className="h-full w-full rounded-xl" />
            </div>
          ) : chartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-[#8A7A68] text-sm">
              Chưa có dữ liệu doanh thu
            </div>
          ) : (
            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C4A2D" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#B08D57" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0E8DD" />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={{ stroke: "#E8DFD3" }}
                    tick={{ fill: "#8A7A68", fontSize: 12 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={{ stroke: "#E8DFD3" }}
                    tick={{ fill: "#8A7A68", fontSize: 11 }}
                    tickFormatter={(val) =>
                      val >= 1000000 ? `${(val / 1000000).toFixed(0)}Tr` : val
                    }
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-3 shadow-lg text-xs">
                            <p className="font-semibold text-[#2B211A]">
                              {payload[0].payload.name}
                            </p>
                            <p className="mt-1 font-bold text-[#7C4A2D] text-sm">
                              {money(Number(payload[0].value))}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#7C4A2D"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorRev)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Recent Notifications / Activity */}
        <section className="rounded-xl border border-[#E8DFD3] bg-[#FFFDF9] p-5 md:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E8DFD3]">
              <h2 className="font-bold text-[#2B211A] text-base">
                Hoạt động & Cần chú ý
              </h2>
              <span className="rounded-full bg-[#FAF6F0] px-2 py-0.5 text-xs font-semibold text-[#8A7A68]">
                {data?.notifications?.length ?? 0}
              </span>
            </div>

            {loading ? (
              <div className="space-y-3 py-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="h-9 w-9 rounded-xl shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : !data?.notifications?.length ? (
              <div className="py-16 text-center text-[#8A7A68] text-sm">
                <CheckCircle2 size={32} className="mx-auto mb-2 text-[#5C7A5C]" />
                Mọi việc đều đang hoạt động bình thường
              </div>
            ) : (
              <div className="divide-y divide-[#F4EDE4]">
                {data.notifications.slice(0, 6).map((notice, index) => (
                  <div
                    key={`${notice.title}-${index}`}
                    onClick={() => handleNoticeClick(notice.type)}
                    className="group flex items-center justify-between gap-3 py-3 cursor-pointer hover:bg-[#FAF6F0] rounded-lg px-2 -mx-2 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="grid h-8 w-8 place-items-center rounded-lg bg-[#FAF6F0] shrink-0 group-hover:bg-[#FAF4EB] transition-colors">
                        {getNoticeIcon(notice.type)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#2B211A] truncate group-hover:text-[#7C4A2D] transition-colors">
                          {notice.title}
                        </p>
                        <p className="text-xs text-[#8A7A68] truncate mt-0.5">
                          {notice.description}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      size={16}
                      className="text-[#8A7A68]/60 group-hover:text-[#7C4A2D] transition-colors shrink-0"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#E8DFD3] text-center">
            <button
              onClick={() => navigate("/owner/notifications")}
              className="text-xs font-semibold text-[#7C4A2D] hover:text-[#5E3820]"
            >
              Xem tất cả thông báo →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
