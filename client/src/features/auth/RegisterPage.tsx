import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerRequest } from "./api";
import { useAuth } from "../../context/AuthContext";

export default function RegisterPage() {
  const [role, setRole] = useState<"OWNER" | "TENANT">("OWNER");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }
    setLoading(true);
    try {
      const { token, user } = await registerRequest({
        fullName,
        email,
        phone,
        password,
        role,
      });
      login(token, user);
      navigate(role === "TENANT" ? "/tenant" : "/owner/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Đăng ký thất bại");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden md:flex flex-1 bg-gradient-to-br from-teal-600 to-teal-800 items-center justify-end text-white p-12">
        <div className="max-w-sm">
          <h2 className="text-3xl font-bold mb-3">
            Quản lý phòng trọ dễ dàng hơn bao giờ hết
          </h2>
          <p className="text-teal-100">
            Nền tảng tối ưu vận hành, quản lý doanh thu và chăm sóc khách thuê
            hiệu quả.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <form onSubmit={handleSubmit} className="w-full max-w-md">
          <h1 className="text-xl font-bold text-slate-900 mb-1">
            Đăng ký tài khoản
          </h1>
          <p className="text-slate-500 mb-6">
            Tạo tài khoản để bắt đầu sử dụng dịch vụ
          </p>

          {error && (
            <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <p className="text-sm font-medium text-slate-700 mb-2">
            Bạn đăng ký với vai trò nào?
          </p>
          <div className="grid grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => setRole("OWNER")}
              className={`text-left border rounded-xl p-3 ${role === "OWNER" ? "border-teal-600 bg-teal-50" : "border-slate-200"}`}
            >
              <div className="font-medium text-slate-900">🏢 Chủ trọ</div>
              <div className="text-xs text-slate-500">
                Quản lý nhà trọ của bạn
              </div>
            </button>
            <button
              type="button"
              onClick={() => setRole("TENANT")}
              className={`text-left border rounded-xl p-3 ${role === "TENANT" ? "border-teal-600 bg-teal-50" : "border-slate-200"}`}
            >
              <div className="font-medium text-slate-900">🙋 Người thuê</div>
              <div className="text-xs text-slate-500">
                Theo dõi hóa đơn và hợp đồng thuê phòng
              </div>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 mb-4">
            <input
              className="border border-slate-300 rounded-lg px-3 py-2"
              placeholder="Họ tên"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <input
              className="border border-slate-300 rounded-lg px-3 py-2"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              className="border border-slate-300 rounded-lg px-3 py-2"
              placeholder="Số điện thoại"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <input
              type="password"
              className="border border-slate-300 rounded-lg px-3 py-2"
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <input
              type="password"
              className="border border-slate-300 rounded-lg px-3 py-2"
              placeholder="Xác nhận mật khẩu"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-700 hover:bg-teal-800 text-white rounded-lg py-2.5 font-medium disabled:opacity-60"
          >
            {loading ? "Đang đăng ký..." : "Đăng ký"}
          </button>

          <p className="text-center text-sm text-slate-500 mt-4">
            Đã có tài khoản?{" "}
            <a href="/login" className="text-teal-600 hover:underline">
              Đăng nhập
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
