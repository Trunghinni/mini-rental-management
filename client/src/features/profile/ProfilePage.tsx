import { useEffect, useState } from "react";
import { useAuth } from "../../context/useAuth";
import { api } from "../../services/api";
import { toast } from "sonner";
import {
  User,
  Lock,
  Calendar,
  Shield,
  Save,
  KeyRound,
} from "lucide-react";
import Skeleton from "../../components/ui/Skeleton";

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

  // Profile form
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .get<ProfileData>("/auth/me")
      .then((r) => {
        setProfile(r.data);
        setFullName(r.data.fullName);
        setPhone(r.data.phone ?? "");
      })
      .catch(() => toast.error("Không thể tải thông tin tài khoản."))
      .finally(() => setLoading(false));
  }, []);

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put<ProfileData>("/auth/me", { fullName, phone });
      setProfile(res.data);
      if (user) {
        login(localStorage.getItem("token") ?? "", {
          ...user,
          fullName: res.data.fullName,
        });
      }
      toast.success("Đã cập nhật thông tin cá nhân thành công!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Cập nhật thông tin thất bại.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Mật khẩu mới và xác nhận mật khẩu không khớp.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }
    setSaving(true);
    try {
      await api.post("/auth/me/change-password", {
        currentPassword,
        newPassword,
      });
      toast.success("Đổi mật khẩu thành công!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Đổi mật khẩu thất bại.");
    } finally {
      setSaving(false);
    }
  }

  const initials = profile?.fullName
    ? profile.fullName.slice(0, 1).toUpperCase()
    : user?.fullName?.slice(0, 1).toUpperCase() ?? "?";

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tài khoản của tôi</h1>
        <p className="mt-1 text-sm text-slate-500">
          Xem và cập nhật thông tin cá nhân hoặc thay đổi mật khẩu bảo mật.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {/* Profile Header Banner */}
          <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 p-6 md:p-8 text-white">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
              {/* Avatar */}
              <div className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-white/20 text-3xl font-extrabold text-white shadow-inner ring-4 ring-white/20">
                {initials}
              </div>

              {/* Info */}
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  <h2 className="text-2xl font-bold tracking-tight">
                    {profile?.fullName}
                  </h2>
                  <span className="inline-flex items-center rounded-full bg-white/20 backdrop-blur-md px-3 py-0.5 text-xs font-semibold text-teal-100">
                    {roleLabels[profile?.role ?? ""] ?? profile?.role}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-teal-100/80 font-medium">
                  {profile?.email} {profile?.phone ? `· ${profile.phone}` : ""}
                </p>
                <div className="flex items-center justify-center sm:justify-start gap-1 text-[11px] text-teal-200/70 pt-1">
                  <Calendar size={13} />
                  <span>
                    Tham gia ngày{" "}
                    {profile?.createdAt
                      ? new Date(profile.createdAt).toLocaleDateString("vi-VN")
                      : "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs Bar - Clean & Non-overlapping */}
          <div className="border-b border-slate-200 bg-slate-50/70 px-6 pt-3 flex gap-2">
            <button
              onClick={() => setTab("profile")}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
                tab === "profile"
                  ? "border-teal-700 text-teal-700 bg-white rounded-t-xl shadow-xs"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/70 rounded-t-xl"
              }`}
            >
              <User size={16} />
              <span>Thông tin cá nhân</span>
            </button>

            <button
              onClick={() => setTab("password")}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
                tab === "password"
                  ? "border-teal-700 text-teal-700 bg-white rounded-t-xl shadow-xs"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/70 rounded-t-xl"
              }`}
            >
              <Lock size={16} />
              <span>Đổi mật khẩu</span>
            </button>
          </div>

          {/* Form Content Area */}
          <div className="p-6 md:p-8">
            {tab === "profile" && (
              <form onSubmit={handleProfileSave} className="space-y-6 max-w-xl">
                <div className="rounded-xl border border-slate-200 p-5 space-y-4 bg-slate-50/30">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-slate-800 font-bold text-sm">
                    <User size={16} className="text-teal-700" />
                    <span>Thông tin cơ bản</span>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Họ và tên *
                    </label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nhập họ và tên đầy đủ"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Địa chỉ Email
                    </label>
                    <div className="relative">
                      <input
                        disabled
                        value={profile?.email ?? ""}
                        className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed"
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Email là tài khoản đăng nhập cố định, không thể thay đổi.
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Số điện thoại liên hệ
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="VD: 0912345678"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                  </div>
                </div>

                {/* Account Details Box */}
                <div className="rounded-xl border border-slate-200 p-5 space-y-3 bg-slate-50/30">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-slate-800 font-bold text-sm">
                    <Shield size={16} className="text-teal-700" />
                    <span>Chi tiết tài khoản</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="rounded-xl bg-white p-3.5 border border-slate-100 shadow-2xs">
                      <span className="text-slate-400 block font-medium">Vai trò hệ thống</span>
                      <span className="font-bold text-teal-700 text-sm mt-0.5 block">
                        {roleLabels[profile?.role ?? ""] ?? profile?.role}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white p-3.5 border border-slate-100 shadow-2xs">
                      <span className="text-slate-400 block font-medium">Ngày kích hoạt</span>
                      <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                        {profile?.createdAt
                          ? new Date(profile.createdAt).toLocaleDateString("vi-VN")
                          : "—"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-start pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 transition-colors active:scale-[0.99]"
                  >
                    <Save size={16} />
                    <span>{saving ? "Đang lưu..." : "Lưu thay đổi"}</span>
                  </button>
                </div>
              </form>
            )}

            {tab === "password" && (
              <form onSubmit={handlePasswordChange} className="space-y-5 max-w-lg">
                <div className="rounded-xl border border-slate-200 p-5 space-y-4 bg-slate-50/30">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-slate-800 font-bold text-sm">
                    <KeyRound size={16} className="text-teal-700" />
                    <span>Thay đổi mật khẩu đăng nhập</span>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Mật khẩu hiện tại *
                    </label>
                    <input
                      required
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Nhập mật khẩu hiện tại của bạn"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Mật khẩu mới *
                    </label>
                    <input
                      required
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Tối thiểu 6 ký tự"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Xác nhận mật khẩu mới *
                    </label>
                    <input
                      required
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Nhập lại chính xác mật khẩu mới"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                  </div>
                </div>

                <div className="flex justify-start pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 transition-colors active:scale-[0.99]"
                  >
                    <KeyRound size={16} />
                    <span>{saving ? "Đang đổi..." : "Cập nhật mật khẩu"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
