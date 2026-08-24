import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginRequest } from "./api";
import { useAuth } from "../../context/useAuth";
import { toast } from "sonner";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import authBg from "../../assets/auth_owner_bg.jpg";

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
      setError("Vui lòng nhập đầy đủ thông tin đăng nhập");
      return;
    }
    setLoading(true);
    try {
      const { token, user } = await loginRequest(emailOrPhone, password);
      login(token, user);
      toast.success(`Chào mừng ${user.fullName} đã quay trở lại!`);
      navigate(user.role === "TENANT" ? "/tenant" : "/owner/dashboard");
    } catch (err: any) {
      const msg = err.response?.data?.message || "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-white font-[Inter]">
      {/* Left Visual Hero Banner with High-Resolution Architecture Photo */}
      <div className="hidden lg:relative lg:flex lg:w-1/2 overflow-hidden bg-slate-900">
        <img
          src={authBg}
          alt="Không gian phòng trọ cao cấp"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-75 scale-105 transition-transform duration-1000 hover:scale-100"
        />
        {/* Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-teal-950/40" />

        {/* Content over image */}
        <div className="relative z-10 flex h-full w-full flex-col justify-between p-12 text-white">
          {/* Top Brand */}
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-600 font-extrabold text-white text-lg shadow-lg">
              B
            </span>
            <span className="text-xl font-extrabold tracking-tight text-white">
              BoardingSaaS
            </span>
          </div>

          {/* Bottom Card / Tagline */}
          <div className="space-y-6 max-w-lg">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-teal-200">
              <ShieldCheck size={15} />
              <span>Nền tảng Quản lý Nhà trọ Thông minh #1</span>
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight leading-tight text-white">
              Vận hành nhà trọ thông minh, quản lý tài chính chuẩn xác
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed">
              Tự động hóa tính toán chỉ số điện nước, quản lý hợp đồng thuê, đối soát thanh toán và tương tác với khách thuê chuyên nghiệp.
            </p>

            {/* Feature Bullets in Glass Box */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 p-3 text-xs text-slate-200">
                <CheckCircle2 size={16} className="text-teal-400 shrink-0" />
                <span>Thanh toán VietQR & VNPay</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 p-3 text-xs text-slate-200">
                <CheckCircle2 size={16} className="text-teal-400 shrink-0" />
                <span>Báo cáo doanh thu trực quan</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Container */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12 lg:w-1/2">
        <div className="w-full max-w-md space-y-7">
          {/* Mobile Brand */}
          <div className="flex items-center gap-2.5 lg:hidden mb-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-700 font-extrabold text-white text-base shadow-sm">
              B
            </span>
            <span className="text-lg font-extrabold text-teal-800">
              BoardingSaaS
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Đăng nhập tài khoản
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Nhập email hoặc số điện thoại để tiếp tục vào hệ thống.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 animate-in fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email hoặc Số điện thoại
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Mail size={17} />
                </div>
                <input
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  placeholder="name@example.com hoặc 0912345678"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Mật khẩu
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock size={17} />
                </div>
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm font-medium text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu của bạn"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                <span>Ghi nhớ đăng nhập</span>
              </label>
              <Link
                to="/forgot-password"
                className="font-semibold text-teal-700 hover:text-teal-800 hover:underline"
              >
                Quên mật khẩu?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full rounded-xl bg-teal-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 transition-colors active:scale-[0.99]"
            >
              <span>{loading ? "Đang đăng nhập..." : "Đăng nhập ngay"}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
            Bạn là khách thuê chưa có tài khoản?{" "}
            <Link
              to="/register"
              className="font-bold text-teal-700 hover:text-teal-800 hover:underline ml-1"
            >
              Đăng ký tài khoản
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
