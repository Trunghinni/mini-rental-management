import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

const menu = [
  { to: "/owner/dashboard", label: "Tổng quan", icon: "▦" },
  { to: "/owner/rooms", label: "Phòng", icon: "⌂" },
  { to: "/owner/tenants", label: "Người thuê", icon: "♙" },
  { to: "/owner/contracts", label: "Hợp đồng", icon: "▤" },
  { to: "/owner/utilities", label: "Điện nước", icon: "ϟ" },
  { to: "/owner/invoices", label: "Hóa đơn", icon: "▣" },
  { to: "/owner/repairs", label: "Sửa chữa", icon: "⚒" },
  { to: "/owner/notifications", label: "Thông báo", icon: "◉" },
  { to: "/owner/profile", label: "Tài khoản", icon: "◎" },
];

function Sidebar({ onClose }: { onClose?: () => void }) {
  const { user, logout } = useAuth();
  return (
    <div className="flex h-full w-64 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-5 py-5">
        <div className="flex items-center gap-2 font-bold text-teal-700">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-teal-700 text-sm text-white">
            B
          </span>
          BoardingSaaS
        </div>
        <p className="mt-1 text-xs text-slate-400">Quản lý vận hành</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-3">
        {menu.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={({ isActive }) =>
              `mx-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? "bg-teal-50 font-semibold text-teal-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`
            }
          >
            <span className="w-4 text-center">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-100 px-5 py-4">
        <p className="text-xs font-medium text-slate-500">{user?.fullName}</p>
        <p className="text-xs text-slate-400">{user?.email}</p>
        <button
          onClick={logout}
          className="mt-3 text-sm text-red-500 hover:text-red-700"
        >
          Đăng xuất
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
            className="absolute inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          {/* Drawer */}
          <div className="absolute left-0 top-0 h-full shadow-xl">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-7">
          {/* Hamburger (mobile only) */}
          <button
            className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Mở menu"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M3 5h14M3 10h14M3 15h14"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* Logo — visible on mobile when sidebar is closed */}
          <div className="font-bold text-teal-700 lg:hidden">BoardingSaaS</div>

          {/* Search */}
          <input
            placeholder="Tìm kiếm..."
            className="hidden w-72 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 md:block"
          />

          {/* User name */}
          <NavLink
            to="/owner/profile"
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-teal-700"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-100 text-xs font-bold text-teal-700">
              {initials}
            </span>
          </NavLink>
        </header>

        <main className="flex-1 p-4 md:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
