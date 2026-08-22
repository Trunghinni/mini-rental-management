import { useEffect, useState } from "react";
import { useAuth } from "../../context/useAuth";
import { api } from "../../services/api";

type ProfileData = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
  createdAt: string;
};

type Tab = "profile" | "password";

const roleLabels: Record<string, string> = {
  OWNER: "Chủ trọ",
  STAFF: "Nhân viên",
  TENANT: "Người thuê",
};

export default function ProfilePage() {
  const { user, login } = useAuth();
  const [tab, setTab] = useState<Tab>("profile");
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Profile form
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    api
      .get<ProfileData>("/auth/me")
      .then((r) => {
        setProfile(r.data);
        setFullName(r.data.fullName);
        setPhone(r.data.phone ?? "");
      })
      .catch(() => setError("Không thể tải thông tin tài khoản."))
      .finally(() => setLoading(false));
  }, []);

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const res = await api.put<ProfileData>("/auth/me", { fullName, phone });
      setProfile(res.data);
      // Sync AuthContext + localStorage
      if (user) {
        login(localStorage.getItem("token") ?? "", {
          ...user,
          fullName: res.data.fullName,
        });
      }
      setSuccess("Đã cập nhật thông tin thành công!");
    } catch (err: any) {
      setError(err.response?.data?.message || "Cập nhật thất bại.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu mới không khớp.");
      return;
    }
    if (newPassword.length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }
    setSaving(true);
    try {
      await api.post("/auth/me/change-password", { currentPassword, newPassword });
      setSuccess("Mật khẩu đã được thay đổi thành công!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Đổi mật khẩu thất bại.");
    } finally {
      setSaving(false);
    }
  }

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: "profile", label: "Thông tin", icon: "👤" },
    { key: "password", label: "Bảo mật", icon: "🔒" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tài khoản của tôi</h1>
        <p className="mt-1 text-sm text-slate-500">
          Xem và cập nhật thông tin cá nhân.
        </p>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
          Đang tải...
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {/* Avatar banner */}
          <div className="bg-gradient-to-r from-teal-600 to-teal-700 px-6 pt-8 pb-14 relative">
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 place-items-center rounded-full bg-white/20 text-2xl font-bold text-white ring-4 ring-white/30">
                {profile?.fullName.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{profile?.fullName}</h2>
                <span className="mt-1 inline-block rounded-full bg-white/20 px-3 py-0.5 text-xs font-medium text-white">
                  {roleLabels[profile?.role ?? ""] ?? profile?.role}
                </span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="-mt-6 mx-6 mb-0">
            <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm w-fit">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => { setTab(t.key); setError(""); setSuccess(""); }}
                  className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    tab === t.key
                      ? "bg-teal-700 text-white"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span>{t.icon}</span> {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 pt-5">
            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
                ✓ {success}
              </div>
            )}

            {tab === "profile" && (
              <form onSubmit={handleProfileSave} className="space-y-5 max-w-lg">
                <fieldset className="space-y-4 rounded-xl border border-slate-100 p-4">
                  <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Thông tin cá nhân
                  </legend>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Họ và tên
                    </label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Email
                    </label>
                    <input
                      disabled
                      value={profile?.email ?? ""}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-400 cursor-not-allowed"
                    />
                    <p className="mt-1 text-xs text-slate-400">Email không thể thay đổi.</p>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </fieldset>

                <fieldset className="space-y-3 rounded-xl border border-slate-100 p-4">
                  <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Thông tin tài khoản
                  </legend>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg bg-slate-50 p-3">
                      <span className="block text-xs text-slate-400">Vai trò</span>
                      <span className="mt-0.5 font-medium text-teal-700">
                        {roleLabels[profile?.role ?? ""] ?? profile?.role}
                      </span>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3">
                      <span className="block text-xs text-slate-400">Ngày tạo</span>
                      <span className="mt-0.5 font-medium text-slate-700">
                        {profile?.createdAt
                          ? new Date(profile.createdAt).toLocaleDateString("vi-VN")
                          : "—"}
                      </span>
                    </div>
                  </div>
                </fieldset>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-teal-700 px-6 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
                >
                  {saving ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </form>
            )}

            {tab === "password" && (
              <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                <fieldset className="space-y-4 rounded-xl border border-slate-100 p-4">
                  <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Đổi mật khẩu
                  </legend>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Mật khẩu hiện tại
                    </label>
                    <input
                      required
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                      placeholder="Nhập mật khẩu hiện tại"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Mật khẩu mới
                    </label>
                    <input
                      required
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                      placeholder="Tối thiểu 6 ký tự"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Xác nhận mật khẩu mới
                    </label>
                    <input
                      required
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                      placeholder="Nhập lại mật khẩu mới"
                    />
                  </div>
                </fieldset>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-teal-700 px-6 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
                >
                  {saving ? "Đang đổi..." : "Đổi mật khẩu"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
