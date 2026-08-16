import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const menu = [
  { to: "/owner/dashboard", label: "Tổng quan", icon: "📊" },
  { to: "/owner/rooms", label: "Phòng", icon: "🏠" },
  { to: "/owner/tenants", label: "Người thuê", icon: "👥" },
  { to: "/owner/contracts", label: "Hợp đồng", icon: "📄" },
  { to: "/owner/utilities", label: "Chỉ số điện nước", icon: "💡" },
  { to: "/owner/invoices", label: "Hóa đơn", icon: "🧾" },
  { to: "/owner/payments", label: "Thanh toán", icon: "💰" },
  { to: "/owner/repairs", label: "Sửa chữa", icon: "🔧" },
  { to: "/owner/notifications", label: "Thông báo", icon: "🔔" },
];

export default function OwnerLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-60 bg-white border-r border-slate-200 flex flex-col">
        <div className="px-4 py-4 border-b border-slate-100">
          <div className="font-bold text-teal-700">BoardingSaaS</div>
          <div className="text-xs text-slate-400">Quản lý vận hành</div>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          {menu.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 text-sm ${
                  isActive
                    ? "bg-teal-50 text-teal-700 font-medium border-r-2 border-teal-600"
                    : "text-slate-600 hover:bg-slate-50"
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-3 border-t border-slate-100">
          <NavLink
            to="/owner/settings"
            className="flex items-center gap-2 text-sm text-slate-600 mb-2"
          >
            ⚙️ Cài đặt
          </NavLink>
          <button onClick={logout} className="text-sm text-red-500">
            Đăng xuất
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6">
          <input
            placeholder="Tìm kiếm..."
            className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm w-72"
          />
          <div className="text-sm text-slate-600">{user?.fullName}</div>
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
