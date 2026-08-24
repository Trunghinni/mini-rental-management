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
    <div className="flex h-full w-64 flex-col border-r border-slate-200 bg-white">
      {/* Brand Header */}
      <div className="border-b border-slate-100 px-5 py-5">
        <div className="flex items-center gap-2.5 font-bold text-teal-700">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-700 text-sm font-extrabold text-white shadow-sm">
            B
          </span>
          <span className="text-base font-extrabold text-teal-800 tracking-tight">
            BoardingSaaS
          </span>
        </div>
        <p className="mt-1 text-xs font-medium text-slate-400">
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

      {/* Footer User Info & Logout */}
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

export default function TenantLayout() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const initials = user?.fullName?.slice(0, 1)?.toUpperCase() ?? "?";

  return (
    <div className="flex min-h-screen bg-[#f7f8fc] pb-16 lg:pb-0">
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
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-7 shadow-sm">
          {/* Mobile hamburger menu */}
          <button
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Mở menu"
          >
            <Menu size={20} />
          </button>

          {/* Brand on Mobile */}
          <div className="font-bold text-teal-700 lg:hidden flex items-center gap-1.5">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-teal-700 text-xs font-bold text-white">
              B
            </span>
            <span>BoardingSaaS</span>
          </div>

          {/* Desktop Subtitle */}
          <div className="hidden lg:block text-xs font-medium text-slate-400">
            Xin chào, <span className="font-semibold text-slate-700">{user?.fullName}</span>
          </div>

          {/* Avatar Profile Link */}
          <NavLink
            to="/tenant/profile"
            className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 hover:text-teal-700 transition-colors"
          >
            <span className="hidden sm:inline">{user?.fullName}</span>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-100 text-xs font-bold text-teal-700 border border-teal-200">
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
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex h-16 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(0,0,0,0.04)] lg:hidden">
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
                    ? "text-teal-700"
                    : "text-slate-400 hover:text-slate-600"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-7 rounded-full bg-teal-600 shadow-sm" />
                  )}
                  <span
                    className={`transition-transform duration-200 ${
                      isActive ? "scale-110 text-teal-700" : ""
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
