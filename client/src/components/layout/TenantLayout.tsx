import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import {
  Home,
  Receipt,
  FileText,
  Zap,
  Wrench,
  User,
  LogOut,
  Menu,
} from "lucide-react";

const tenantMenu = [
  { to: "/tenant", label: "Trang chủ", icon: Home, end: true },
  { to: "/tenant/invoices", label: "Hóa đơn", icon: Receipt, end: false },
  { to: "/tenant/contract", label: "Hợp đồng", icon: FileText, end: false },
  { to: "/tenant/utilities", label: "Điện nước", icon: Zap, end: false },
  { to: "/tenant/repairs", label: "Sửa chữa", icon: Wrench, end: false },
  { to: "/tenant/profile", label: "Tài khoản", icon: User, end: false },
];

function TenantSidebar({ onClose }: { onClose?: () => void }) {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-full w-64 flex-col border-r border-[#4A3528] bg-[#3B2A20] text-[#F2E9DD]">
      {/* Brand Header */}
      <div className="border-b border-[#4A3528] px-5 py-5">
        <div className="flex items-center gap-2.5 font-bold">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#7C4A2D] text-sm font-extrabold text-[#FFFDF9] shadow-sm border border-[#965A37]">
            B
          </span>
          <span className="text-base font-extrabold text-[#F2E9DD] tracking-tight">
            BoardingSaaS
          </span>
        </div>
        <p className="mt-1 text-xs font-medium text-[#A89A8A]">
          Cổng thông tin người thuê
        </p>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-0.5">
        {tenantMenu.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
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

      {/* Footer User Info & Logout */}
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

export default function TenantLayout() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const initials = user?.fullName?.slice(0, 1)?.toUpperCase() ?? "?";

  return (
    <div className="flex min-h-screen bg-[#FAF6F0] pb-16 lg:pb-0">
      {/* Desktop Left Sidebar (Giống Chủ trọ) */}
      <aside className="hidden lg:flex lg:flex-col lg:flex-shrink-0">
        <TenantSidebar />
      </aside>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full shadow-2xl">
            <TenantSidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E8DFD3] bg-[#FFFDF9] px-4 md:px-7 shadow-xs">
          {/* Mobile hamburger menu */}
          <button
            className="grid h-9 w-9 place-items-center rounded-xl text-[#2B211A] hover:bg-[#FAF6F0] lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Mở menu"
          >
            <Menu size={20} />
          </button>

          {/* Brand on Mobile */}
          <div className="font-bold text-[#7C4A2D] lg:hidden flex items-center gap-1.5">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#7C4A2D] text-xs font-bold text-white">
              B
            </span>
            <span className="text-[#2B211A]">BoardingSaaS</span>
          </div>

          {/* Desktop Subtitle */}
          <div className="hidden lg:block text-xs font-medium text-[#8A7A68]">
            Xin chào, <span className="font-semibold text-[#2B211A]">{user?.fullName}</span>
          </div>

          {/* Avatar Profile Link */}
          <NavLink
            to="/tenant/profile"
            className="flex items-center gap-2.5 text-sm font-semibold text-[#2B211A] hover:text-[#7C4A2D] transition-colors"
          >
            <span className="hidden sm:inline">{user?.fullName}</span>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#7C4A2D] text-xs font-bold text-white border border-[#B08D57]">
              {initials}
            </span>
          </NavLink>
        </header>

        {/* Content View */}
        <main className="flex-1 p-4 md:p-7 max-w-5xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Fixed Mobile Bottom Bar (Chỉ hiện trên mobile lg:hidden) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex h-16 border-t border-[#E8DFD3] bg-[#FFFDF9]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(0,0,0,0.04)] lg:hidden">
        {tenantMenu.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors ${
                  isActive
                    ? "text-[#7C4A2D]"
                    : "text-[#8A7A68] hover:text-[#2B211A]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-7 rounded-full bg-[#7C4A2D] shadow-sm" />
                  )}
                  <span
                    className={`transition-transform duration-200 ${
                      isActive ? "scale-110 text-[#7C4A2D]" : ""
                    }`}
                  >
                    <Icon size={19} />
                  </span>
                  <span className="truncate max-w-[50px]">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
