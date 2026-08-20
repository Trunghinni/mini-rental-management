import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteTenant, listTenants } from "./api";
import type { Tenant } from "./types";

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
    if (!confirm("Xóa người thuê này?")) return;
    await deleteTenant(id);
    await load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-slate-900">Quản lý Người thuê</h1>
        <Link
          to="/owner/tenants/new"
          className="bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          + Thêm người thuê
        </Link>
      </div>
      <div className="flex gap-2 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && void load()}
          placeholder="Tìm tên, số điện thoại, email..."
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm flex-1 max-w-sm"
        />
        <button
          onClick={() => void load()}
          className="border border-slate-300 rounded-lg px-4 py-2 text-sm"
        >
          Lọc
        </button>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3">Họ tên</th>
              <th className="px-4 py-3">Điện thoại</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phòng hiện tại</th>
              <th className="px-4 py-3">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-slate-400"
                >
                  Đang tải...
                </td>
              </tr>
            ) : tenants.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-slate-400"
                >
                  Chưa có người thuê nào
                </td>
              </tr>
            ) : (
              tenants.map((tenant) => (
                <tr key={tenant.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium">{tenant.fullName}</td>
                  <td className="px-4 py-3">{tenant.phone}</td>
                  <td className="px-4 py-3">{tenant.email || "-"}</td>
                  <td className="px-4 py-3">
                    {tenant.contracts?.[0]?.room.roomNumber || "-"}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/owner/tenants/${tenant.id}/edit`}
                      className="text-slate-600 mr-3"
                    >
                      Sửa
                    </Link>
                    <button
                      onClick={() => void handleDelete(tenant.id)}
                      className="text-red-500"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
