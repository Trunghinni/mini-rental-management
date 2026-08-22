import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteTenant, listTenants } from "./api";
import type { Tenant } from "./types";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(-2)
    .join("")
    .toUpperCase();
}

export default function TenantsListPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      setTenants(await listTenants({ search }));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Xóa người thuê này? Hành động không thể hoàn tác.")) return;
    await deleteTenant(id);
    await load();
  }

  const occupied = tenants.filter((t) => t.contracts && t.contracts.length > 0).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản lý Người thuê</h1>
          <p className="mt-1 text-sm text-slate-500">
            Danh sách tất cả người thuê phòng.
          </p>
        </div>
        <Link
          to="/owner/tenants/new"
          className="flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors"
        >
          + Thêm người thuê
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-400">Tổng người thuê</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-800">{tenants.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-400">Đang thuê phòng</p>
          <p className="mt-1.5 text-2xl font-bold text-teal-600">{occupied}</p>
        </div>
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:col-span-1">
          <p className="text-xs font-medium text-slate-400">Chưa có phòng</p>
          <p className="mt-1.5 text-2xl font-bold text-amber-600">
            {tenants.length - occupied}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && void load()}
          placeholder="Tìm tên, số điện thoại, email..."
          className="flex-1 min-w-0 max-w-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
        />
        <button
          onClick={() => void load()}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
        >
          Tìm
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="divide-y divide-slate-50">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4">
                <div className="h-9 w-9 animate-pulse rounded-full bg-slate-100 shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-28 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-20 animate-pulse rounded bg-slate-50" />
                </div>
                <div className="h-3.5 w-16 animate-pulse rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : tenants.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-2xl">
              👤
            </div>
            <p className="font-medium text-slate-700">Chưa có người thuê nào</p>
            <p className="mt-1 text-sm text-slate-400">
              Thêm người thuê mới để bắt đầu quản lý.
            </p>
            <Link
              to="/owner/tenants/new"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              + Thêm người thuê
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">Người thuê</th>
                    <th className="px-5 py-3.5">Điện thoại</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Phòng hiện tại</th>
                    <th className="px-5 py-3.5">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {tenants.map((tenant) => (
                    <tr
                      key={tenant.id}
                      className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal-100 text-xs font-bold text-teal-700">
                            {getInitials(tenant.fullName)}
                          </div>
                          <span className="font-medium text-slate-900">
                            {tenant.fullName}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{tenant.phone}</td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {tenant.email || <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-5 py-3.5">
                        {tenant.contracts?.[0] ? (
                          <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700">
                            Phòng {tenant.contracts[0].room.roomNumber}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Link
                            to={`/owner/tenants/${tenant.id}/edit`}
                            className="font-medium text-slate-600 hover:text-slate-800"
                          >
                            Sửa
                          </Link>
                          <button
                            onClick={() => void handleDelete(tenant.id)}
                            className="font-medium text-red-500 hover:text-red-700"
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-slate-100 md:hidden">
              {tenants.map((tenant) => (
                <div key={tenant.id} className="flex items-center gap-3 p-4">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal-100 text-sm font-bold text-teal-700">
                    {getInitials(tenant.fullName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 truncate">
                      {tenant.fullName}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {tenant.phone}
                      {tenant.contracts?.[0] && (
                        <span className="ml-2 text-teal-600">
                          · Phòng {tenant.contracts[0].room.roomNumber}
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-sm shrink-0">
                    <Link
                      to={`/owner/tenants/${tenant.id}/edit`}
                      className="font-medium text-slate-600"
                    >
                      Sửa
                    </Link>
                    <button
                      onClick={() => void handleDelete(tenant.id)}
                      className="font-medium text-red-500"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <p className="text-right text-xs text-slate-400">
        Hiển thị {tenants.length} người thuê
      </p>
    </div>
  );
}
