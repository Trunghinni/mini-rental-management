import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Mail,
  Lock,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import authBg from "../../assets/auth_owner_bg.jpg";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!emailOrPhone) {
      toast.error("Vui lòng nhập email hoặc số điện thoại");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(2);
      toast.success(
        `Mã xác nhận 6 số đã được gửi tới ${emailOrPhone}! (Mã demo: 123456)`,
      );
    }, 800);
  }

  function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!otpCode) {
      toast.error("Vui lòng nhập mã xác nhận 6 chữ số");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Mật khẩu mới phải có ít nhất 6 ký tự");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới.");
      navigate("/login");
    }, 1000);
  }

  return (
    <div className="min-h-screen flex bg-white font-[Inter]">
      {/* Left Visual Hero Banner */}
      <div className="hidden lg:relative lg:flex lg:w-1/2 overflow-hidden bg-slate-900">
        <img
          src={authBg}
          alt="Không gian căn hộ"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-75 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-teal-950/40" />

        <div className="relative z-10 flex h-full w-full flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-600 font-extrabold text-white text-lg shadow-lg">
              B
            </span>
            <span className="text-xl font-extrabold tracking-tight text-white">
              BoardingSaaS
            </span>
          </div>

          <div className="space-y-5 max-w-lg">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-teal-200">
              <ShieldCheck size={15} />
              <span>Bảo mật tài khoản 2 lớp</span>
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight leading-tight text-white">
              Khôi phục quyền truy cập nhanh chóng & an toàn
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed">
              Hệ thống hỗ trợ đặt lại mật khẩu tức thời qua Email hoặc Số điện thoại đã đăng ký để không làm gián đoạn việc quản lý phòng trọ của bạn.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 p-3 text-xs text-slate-200">
                <CheckCircle2 size={16} className="text-teal-400 shrink-0" />
                <span>Xác thực an toàn qua OTP</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 p-3 text-xs text-slate-200">
                <CheckCircle2 size={16} className="text-teal-400 shrink-0" />
                <span>Bảo vệ dữ liệu cá nhân</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Container */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12 lg:w-1/2">
        <div className="w-full max-w-md space-y-6">
          {/* Back button */}
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-teal-700 transition-colors"
          >
            <ArrowLeft size={15} />
            <span>Quay lại đăng nhập</span>
          </Link>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {step === 1 ? "Quên mật khẩu?" : "Đặt lại mật khẩu mới"}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              {step === 1
                ? "Nhập email hoặc số điện thoại đã đăng ký để nhận mã xác minh."
                : `Nhập mã xác nhận gửi tới ${emailOrPhone} và mật khẩu mới.`}
            </p>
          </div>

          {step === 1 ? (
            /* Bước 1: Gửi yêu cầu */
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email hoặc Số điện thoại đã đăng ký *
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

              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 w-full rounded-xl bg-teal-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 transition-colors active:scale-[0.99]"
              >
                <span>{loading ? "Đang gửi..." : "Gửi mã xác nhận"}</span>
                <ArrowRight size={16} />
              </button>
            </form>
          ) : (
            /* Bước 2: Nhập OTP & Đổi mật khẩu */
            <form onSubmit={handleResetPassword} className="space-y-4 animate-in fade-in">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Mã xác nhận OTP (6 số) *
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <KeyRound size={17} />
                  </div>
                  <input
                    required
                    maxLength={6}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm font-mono font-bold tracking-widest text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Mật khẩu mới *
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Lock size={17} />
                  </div>
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm font-medium text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Xác nhận lại mật khẩu mới *
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Lock size={17} />
                  </div>
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu mới"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-xl border border-slate-300 px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Đổi thông tin
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 transition-colors active:scale-[0.99]"
                >
                  <span>{loading ? "Đang xử lý..." : "Cập nhật mật khẩu"}</span>
                  <CheckCircle2 size={16} />
                </button>
              </div>
            </form>
          )}

          <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
            Nhớ mật khẩu?{" "}
            <Link
              to="/login"
              className="font-bold text-teal-700 hover:text-teal-800 hover:underline ml-1"
            >
              Đăng nhập ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
