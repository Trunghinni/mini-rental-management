import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

const items = [
  {
    to: "/tenant",
    label: "Trang chủ",
    end: true,
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path
          d="M3 9.5L10 3l7 6.5V17a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M7.5 18V13h5v5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    to: "/tenant/invoices",
    label: "Hóa đơn",
    end: false,
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect
          x="4"
          y="2"
          width="12"
          height="16"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M7 7h6M7 10.5h6M7 14h4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    to: "/tenant/contract",
    label: "Hợp đồng",
    end: false,
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path
          d="M5 2h7l4 4v12a1 1 0 01-1 1H5a1 1 0 01-1-1V3a1 1 0 011-1z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M12 2v5h4M7 10h6M7 13h4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    to: "/tenant/utilities",
    label: "Điện nước",
    end: false,
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path
          d="M11 2L4 11h7l-2 7 9-9h-7l2-8z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    to: "/tenant/repairs",
    label: "Hỗ trợ",
    end: false,
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path
          d="M15.5 4.5a3 3 0 00-4.24 4.24L4 16l1.5 1.5 7.26-7.26A3 3 0 0015.5 4.5z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="5.5" cy="14.5" r="1" fill="currentColor" />
      </svg>
    ),
  },
];

export default function TenantLayout() {
  const { user } = useAuth();
  const initials = user?.fullName?.slice(0, 1)?.toUpperCase() ?? "?";

  return (
    <div className="min-h-screen bg-[#f7f8fc] pb-[calc(3.5rem+env(safe-area-inset-bottom))]">
      {/* Top header — same style as OwnerLayout */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-7 shadow-sm">
        {/* Brand */}
        <div className="flex items-center gap-2 font-bold text-teal-700">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-teal-700 text-sm text-white">
            B
          </span>
          <span className="hidden sm:block">BoardingSaaS</span>
        </div>

        {/* Center label */}
        <p className="text-xs text-slate-400 hidden sm:block">Cổng thông tin người thuê</p>

        {/* User avatar */}
        <NavLink
          to="/tenant/profile"
          className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-teal-700"
        >
          <span className="hidden sm:block text-sm font-medium text-slate-600">
            {user?.fullName}
          </span>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-100 text-xs font-bold text-teal-700">
            {initials}
          </span>
        </NavLink>
      </header>

      {/* Page content */}
      <main className="mx-auto max-w-2xl p-4 md:p-6">
        <Outlet />
      </main>

      {/* Bottom nav — mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-20 flex h-14 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `relative flex flex-1 flex-col items-center justify-center gap-0.5 pt-1 text-[10px] font-medium transition-colors ${
                isActive
                  ? "text-teal-700"
                  : "text-slate-400 hover:text-slate-600"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full bg-teal-600" />
                )}
                <span
                  className={`transition-transform ${isActive ? "scale-110" : ""}`}
                >
                  {item.icon}
                </span>
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
