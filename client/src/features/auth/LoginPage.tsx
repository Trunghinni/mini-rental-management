import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginRequest } from "./api";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!emailOrPhone || !password) {
      setError("Vui lòng nhập đầy đủ thông tin");
      return;
    }
    setLoading(true);
    try {
      const { token, user } = await loginRequest(emailOrPhone, password);
      login(token, user);
      navigate(user.role === "TENANT" ? "/tenant" : "/owner/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden md:flex flex-1 bg-gradient-to-br from-teal-600 to-teal-800 items-center justify-center text-white p-12">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-6 flex items-center justify-center text-3xl">
            🏢
          </div>
          <h2 className="text-2xl font-semibold mb-2">
            Quản lý vận hành thông minh & hiệu quả
          </h2>
          <p className="text-teal-100">
            Hệ thống toàn diện dành cho chủ trọ, tối ưu quy trình, minh bạch tài
            chính.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <h1 className="text-xl font-bold text-slate-900 mb-1">
            BoardingSaaS
          </h1>
          <p className="text-slate-500 mb-6">
            Đăng nhập để tiếp tục quản lý hệ thống của bạn
          </p>

          {error && (
            <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <label className="block text-sm font-medium text-slate-700 mb-1">
            Email hoặc số điện thoại
          </label>
          <input
            className="w-full border border-slate-300 rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-teal-500"
            value={emailOrPhone}
            onChange={(e) => setEmailOrPhone(e.target.value)}
            placeholder="Nhập email hoặc số điện thoại"
          />

          <label className="block text-sm font-medium text-slate-700 mb-1">
            Mật khẩu
          </label>
          <div className="relative mb-2">
            <input
              type={showPassword ? "text" : "password"}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 pr-12 focus:outline-none focus:ring-2 focus:ring-teal-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
            />
            <button
              type="button"
              className="absolute right-3 top-2.5 text-slate-400 text-sm"
              onClick={() => setShowPassword((s) => !s)}
            >
              {showPassword ? "Ẩn" : "Hiện"}
            </button>
          </div>

          <div className="flex items-center justify-between mb-6 text-sm">
            <label className="flex items-center gap-2 text-slate-600">
              <input type="checkbox" /> Ghi nhớ đăng nhập
            </label>
            <a
              href="/forgot-password"
              className="text-teal-600 hover:underline"
            >
              Quên mật khẩu?
            </a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-700 hover:bg-teal-800 text-white rounded-lg py-2.5 font-medium disabled:opacity-60"
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>

          <p className="text-center text-sm text-slate-500 mt-4">
            Chưa có tài khoản?{" "}
            <a href="/register" className="text-teal-600 hover:underline">
              Đăng ký ngay
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
