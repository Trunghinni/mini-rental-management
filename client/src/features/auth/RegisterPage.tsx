import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerRequest } from "./api";
import { useAuth } from "../../context/useAuth";

export default function RegisterPage() {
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
    if (!fullName || !email || !phone || !password) {
      setError("Vui lòng điền đầy đủ các thông tin bắt buộc");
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
      navigate(user.role === "TENANT" ? "/tenant" : "/owner/dashboard");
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
          <div className="w-16 h-16 bg-white/20 rounded-2xl mb-6 flex items-center justify-center text-3xl">
            🏠
          </div>
          <h2 className="text-3xl font-bold mb-3">Dành cho khách thuê phòng</h2>
          <p className="text-teal-100 leading-relaxed">
            Theo dõi hóa đơn tiền phòng, số điện nước hàng tháng, hợp đồng thuê
            và gửi yêu cầu sửa chữa một cách nhanh chóng, minh bạch.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <form onSubmit={handleSubmit} className="w-full max-w-md">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">
            Đăng ký người thuê
          </h1>
          <p className="text-slate-500 mb-6 text-sm">
            Tạo tài khoản người thuê để theo dõi phòng trọ của bạn
          </p>

          {error && (
            <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <div className="space-y-4 mb-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Họ và tên *
              </label>
              <input
                required
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Ví dụ: Nguyễn Văn A"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email *
              </label>
              <input
                required
                type="email"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Số điện thoại *
              </label>
              <input
                required
                type="tel"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="0912345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Mật khẩu *
              </label>
              <input
                required
                type="password"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Tối thiểu 6 ký tự"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Xác nhận mật khẩu *
              </label>
              <input
                required
                type="password"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Nhập lại mật khẩu"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-700 hover:bg-teal-800 text-white rounded-lg py-2.5 font-medium disabled:opacity-60 transition-colors"
          >
            {loading ? "Đang đăng ký..." : "Đăng ký tài khoản người thuê"}
          </button>

          <p className="text-center text-sm text-slate-500 mt-5">
            Đã có tài khoản?{" "}
            <a
              href="/login"
              className="text-teal-600 font-medium hover:underline"
            >
              Đăng nhập
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
