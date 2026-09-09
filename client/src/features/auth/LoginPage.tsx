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
    <div className="min-h-screen flex bg-[#FAF6F0] font-[Inter]">
      {/* Left Visual Hero Banner with High-Resolution Architecture Photo */}
      <div className="hidden lg:relative lg:flex lg:w-1/2 overflow-hidden bg-slate-900">
        <img
          src={authBg}
          alt="Không gian phòng trọ cao cấp"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-75 scale-105 transition-transform duration-1000 hover:scale-100"
        />
        {/* Dark Warm Wood Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1F1510] via-[#2D1C15]/80 to-[#7C4A2D]/40" />

        {/* Content over image */}
        <div className="relative z-10 flex h-full w-full flex-col justify-between p-12 text-white">
          {/* Top Brand */}
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#7C4A2D] font-extrabold text-white text-lg shadow-lg border border-[#965A37]">
              B
            </span>
            <span className="text-xl font-extrabold tracking-tight text-white">
              BoardingSaaS
            </span>
          </div>

          {/* Bottom Card / Tagline */}
          <div className="space-y-6 max-w-lg">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-[#F2E9DD]">
              <ShieldCheck size={15} className="text-[#B08D57]" />
              <span>Nền tảng Quản lý Nhà trọ Thông minh #1</span>
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight leading-tight text-white">
              Vận hành nhà trọ thông minh, quản lý tài chính chuẩn xác
            </h2>

            <p className="text-sm text-[#D6C7B7] leading-relaxed">
              Tự động hóa tính toán chỉ số điện nước, quản lý hợp đồng thuê, đối soát thanh toán và tương tác với khách thuê chuyên nghiệp.
            </p>

            {/* Feature Bullets in Glass Box */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 p-3 text-xs text-slate-200">
                <CheckCircle2 size={16} className="text-[#B08D57] shrink-0" />
                <span>Thanh toán VietQR & VNPay</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 p-3 text-xs text-slate-200">
                <CheckCircle2 size={16} className="text-[#B08D57] shrink-0" />
                <span>Báo cáo doanh thu trực quan</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Container */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12 lg:w-1/2 bg-[#FFFDF9]">
        <div className="w-full max-w-md space-y-7">
          {/* Mobile Brand */}
          <div className="flex items-center gap-2.5 lg:hidden mb-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#7C4A2D] font-extrabold text-white text-base shadow-sm">
              B
            </span>
            <span className="text-lg font-extrabold text-[#2B211A]">
              BoardingSaaS
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#2B211A]">
              Đăng nhập tài khoản
            </h1>
            <p className="mt-1.5 text-sm text-[#8A7A68]">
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
              <label className="mb-1.5 block text-xs font-semibold text-[#2B211A]">
                Email hoặc Số điện thoại
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8A7A68]">
                  <Mail size={17} />
                </div>
                <input
                  required
                  className="w-full rounded-xl border border-[#E8DFD3] bg-[#FAF6F0] py-2.5 pl-10 pr-3.5 text-sm font-medium text-[#2B211A] placeholder-[#8A7A68] focus:border-[#7C4A2D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C4A2D]/20"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  placeholder="name@example.com hoặc 0912345678"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#2B211A]">
                Mật khẩu
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8A7A68]">
                  <Lock size={17} />
                </div>
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  className="w-full rounded-xl border border-[#E8DFD3] bg-[#FAF6F0] py-2.5 pl-10 pr-11 text-sm font-medium text-[#2B211A] placeholder-[#8A7A68] focus:border-[#7C4A2D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C4A2D]/20"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu của bạn"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#8A7A68] hover:text-[#2B211A]"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 text-[#8A7A68] cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded border-[#E8DFD3] text-[#7C4A2D] focus:ring-[#7C4A2D]"
                />
                <span>Ghi nhớ đăng nhập</span>
              </label>
              <Link
                to="/forgot-password"
                className="font-semibold text-[#7C4A2D] hover:text-[#5E3820] hover:underline"
              >
                Quên mật khẩu?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full rounded-xl bg-[#7C4A2D] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#5E3820] disabled:opacity-60 transition-colors active:scale-[0.99]"
            >
              <span>{loading ? "Đang đăng nhập..." : "Đăng nhập ngay"}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="text-center text-xs text-[#8A7A68] pt-2 border-t border-[#E8DFD3]">
            Bạn là khách thuê chưa có tài khoản?{" "}
            <Link
              to="/register"
              className="font-bold text-[#7C4A2D] hover:text-[#5E3820] hover:underline ml-1"
            >
              Đăng ký tài khoản
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
