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
    <div className="flex h-full w-64 flex-col border-r border-[#4A3528] bg-[#3B2A20] text-[#F2E9DD]">
      <div className="border-b border-[#4A3528] px-5 py-5">
        <div className="flex items-center gap-2.5 font-bold">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#7C4A2D] text-sm font-extrabold text-[#FFFDF9] shadow-sm border border-[#965A37]">
            B
          </span>
          <span className="text-base font-extrabold text-[#F2E9DD] tracking-tight">
            BoardingSaaS
          </span>
        </div>
        <p className="mt-1 text-xs font-medium text-[#A89A8A]">Quản lý vận hành nhà trọ</p>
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
                    ? "bg-[#7C4A2D] font-bold text-white shadow-sm border-l-4 border-[#B08D57]"
                    : "text-[#D6C7B7] hover:bg-[#4A3528] hover:text-[#FFFDF9]"
                }`
              }
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#4A3528] px-5 py-4">
        <p className="text-xs font-bold text-[#F2E9DD] truncate">{user?.fullName}</p>
        <p className="text-xs text-[#A89A8A] truncate">{user?.email}</p>
        <button
          onClick={logout}
          className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-rose-300 hover:text-rose-200 transition-colors"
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
    <div className="flex min-h-screen bg-[#FAF6F0]">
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
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E8DFD3] bg-[#FFFDF9] px-4 md:px-7 shadow-xs">
          {/* Hamburger (mobile only) */}
          <button
            className="grid h-9 w-9 place-items-center rounded-xl text-[#2B211A] hover:bg-[#FAF6F0] lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Mở menu"
          >
            <Menu size={20} />
          </button>

          {/* Logo — visible on mobile when sidebar is closed */}
          <div className="font-bold text-[#7C4A2D] lg:hidden flex items-center gap-1.5">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#7C4A2D] text-xs font-bold text-white">
              B
            </span>
            <span className="text-[#2B211A]">BoardingSaaS</span>
          </div>

          {/* Search */}
          <input
            placeholder="Tìm kiếm nhanh..."
            className="hidden w-72 rounded-xl border border-[#E8DFD3] bg-[#FAF6F0] px-3.5 py-2 text-sm text-[#2B211A] placeholder-[#8A7A68] focus:outline-none focus:ring-2 focus:ring-[#7C4A2D]/20 focus:border-[#7C4A2D] focus:bg-white transition-all md:block"
          />

          {/* User name */}
          <NavLink
            to="/owner/profile"
            className="flex items-center gap-2.5 text-sm font-semibold text-[#2B211A] hover:text-[#7C4A2D] transition-colors"
          >
            <span className="hidden sm:inline">{user?.fullName}</span>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#7C4A2D] text-xs font-bold text-white border border-[#B08D57]">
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
