import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import {
  LayoutDashboard,
  Home,
  Users,
  FileText,
  Zap,
  Receipt,
  Wrench,
  Bell,
  Settings,
  User,
  LogOut,
  Menu,
} from "lucide-react";

const menu = [
  { to: "/owner/dashboard", label: "Tổng quan", icon: LayoutDashboard },
  { to: "/owner/rooms", label: "Phòng", icon: Home },
  { to: "/owner/tenants", label: "Người thuê", icon: Users },
  { to: "/owner/contracts", label: "Hợp đồng", icon: FileText },
  { to: "/owner/utilities", label: "Điện nước", icon: Zap },
  { to: "/owner/invoices", label: "Hóa đơn", icon: Receipt },
  { to: "/owner/repairs", label: "Sửa chữa", icon: Wrench },
  { to: "/owner/notifications", label: "Thông báo", icon: Bell },
  { to: "/owner/settings", label: "Cài đặt", icon: Settings },
  { to: "/owner/profile", label: "Tài khoản", icon: User },
];

function Sidebar({ onClose }: { onClose?: () => void }) {
  const { user, logout } = useAuth();
  return (
    <div className="flex h-full w-64 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-5 py-5">
        <div className="flex items-center gap-2.5 font-bold text-teal-700">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-700 text-sm font-extrabold text-white shadow-sm">
            B
          </span>
          <span className="text-base font-extrabold text-teal-800 tracking-tight">
            BoardingSaaS
          </span>
        </div>
        <p className="mt-1 text-xs font-medium text-slate-400">Quản lý vận hành nhà trọ</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 space-y-0.5">
        {menu.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `mx-3 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-teal-50 font-bold text-teal-700 shadow-sm"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`
              }
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 px-5 py-4">
        <p className="text-xs font-bold text-slate-800 truncate">{user?.fullName}</p>
        <p className="text-xs text-slate-400 truncate">{user?.email}</p>
        <button
          onClick={logout}
          className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:text-red-700 transition-colors"
        >
          <LogOut size={14} />
          <span>Đăng xuất</span>
        </button>
      </div>
    </div>
  );
}

export default function OwnerLayout() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const initials = user?.fullName?.slice(0, 1)?.toUpperCase() ?? "?";

  return (
    <div className="flex min-h-screen bg-[#f7f8fc]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          {/* Drawer */}
          <div className="absolute left-0 top-0 h-full shadow-2xl">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-7 shadow-sm">
          {/* Hamburger (mobile only) */}
          <button
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Mở menu"
          >
            <Menu size={20} />
          </button>

          {/* Logo — visible on mobile when sidebar is closed */}
          <div className="font-bold text-teal-700 lg:hidden flex items-center gap-1.5">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-teal-700 text-xs font-bold text-white">
              B
            </span>
            <span>BoardingSaaS</span>
          </div>

          {/* Search */}
          <input
            placeholder="Tìm kiếm nhanh..."
            className="hidden w-72 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 focus:bg-white transition-all md:block"
          />

          {/* User name */}
          <NavLink
            to="/owner/profile"
            className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 hover:text-teal-700 transition-colors"
          >
            <span className="hidden sm:inline">{user?.fullName}</span>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-100 text-xs font-bold text-teal-700 border border-teal-200">
              {initials}
            </span>
          </NavLink>
        </header>

        <main className="flex-1 p-4 md:p-7 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
