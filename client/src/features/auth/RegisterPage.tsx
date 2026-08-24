import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerRequest } from "./api";
import { useAuth } from "../../context/useAuth";
import { toast } from "sonner";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight,
  Home,
} from "lucide-react";
import authBg from "../../assets/auth_tenant_bg.jpg";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!fullName || !email || !phone || !password) {
      setError("Vui lòng điền đầy đủ các thông tin bắt buộc");
      return;
    }
    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }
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
        role: "TENANT",
      });
      login(token, user);
      toast.success("Đăng ký tài khoản người thuê thành công!");
      navigate(user.role === "TENANT" ? "/tenant" : "/owner/dashboard");
    } catch (err: any) {
      const msg = err.response?.data?.message || "Đăng ký thất bại. Vui lòng thử lại.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-white font-[Inter]">
      {/* Left Form Container */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12 lg:w-1/2 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          {/* Brand header */}
          <div className="flex items-center gap-2.5 mb-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-700 font-extrabold text-white text-base shadow-sm">
              B
            </span>
            <span className="text-lg font-extrabold text-teal-800">
              BoardingSaaS
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Đăng ký tài khoản người thuê
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
              Tạo tài khoản để theo dõi hóa đơn, hợp đồng và tiện ích phòng trọ.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 animate-in fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Họ và tên *
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <User size={16} />
                </div>
                <input
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Địa chỉ Email *
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Mail size={16} />
                </div>
                <input
                  required
                  type="email"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Số điện thoại liên hệ *
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Phone size={16} />
                </div>
                <input
                  required
                  type="tel"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  placeholder="0912345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mật khẩu *
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Lock size={15} />
                  </div>
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-8 text-xs font-medium text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    placeholder="Tối thiểu 6 ký tự"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-slate-400 hover:text-slate-600"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Xác nhận MK *
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Lock size={15} />
                  </div>
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-xs font-medium text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    placeholder="Nhập lại mật khẩu"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 w-full rounded-xl bg-teal-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 transition-colors active:scale-[0.99]"
              >
                <span>{loading ? "Đang đăng ký..." : "Tạo tài khoản người thuê"}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </form>

          <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
            Bạn đã có tài khoản?{" "}
            <Link
              to="/login"
              className="font-bold text-teal-700 hover:text-teal-800 hover:underline ml-1"
            >
              Đăng nhập ngay
            </Link>
          </div>
        </div>
      </div>

      {/* Right Visual Hero Banner with High-Resolution Studio Apartment Photo */}
      <div className="hidden lg:relative lg:flex lg:w-1/2 overflow-hidden bg-slate-900">
        <img
          src={authBg}
          alt="Không gian phòng trọ tiện nghi"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-80 scale-105 transition-transform duration-1000 hover:scale-100"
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

          {/* Bottom Feature Box */}
          <div className="space-y-5 max-w-lg">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-teal-200">
              <Home size={15} />
              <span>Dành riêng cho Khách thuê Phòng</span>
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight leading-tight text-white">
              Trải nghiệm thuê trọ hiện đại, minh bạch & tiện lợi
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed">
              Dễ dàng theo dõi hóa đơn tiền phòng, đối chiếu chỉ số điện nước chụp từ công tơ, thanh toán quét mã QR nhanh chóng và gửi phản ánh sự cố kỹ thuật 24/7.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 p-3 text-xs text-slate-200">
                <CheckCircle2 size={16} className="text-teal-400 shrink-0" />
                <span>Minh bạch hóa đơn hàng tháng</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 p-3 text-xs text-slate-200">
                <CheckCircle2 size={16} className="text-teal-400 shrink-0" />
                <span>Báo sự cố & sửa chữa tức thì</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
