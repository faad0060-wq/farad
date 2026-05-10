import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Lock, Mail, ArrowLeft } from "lucide-react";

const LoginPage = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user && user.role === "admin") {
      navigate("/admin");
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("الرجاء إدخال البريد وكلمة المرور");
      return;
    }
    try {
      setSubmitting(true);
      await login(email, password);
      toast.success("تم تسجيل الدخول");
      navigate("/admin");
    } catch (err) {
      const detail = err.response?.data?.detail;
      toast.error(typeof detail === "string" ? detail : "فشل تسجيل الدخول");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-testid="login-page"
      className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6 relative overflow-hidden"
    >
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1758798219572-512a03a60ce0?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MTJ8MHwxfHNlYXJjaHwyfHxzYXVkaSUyMGFyYWJpYSUyMHJpeWFkaCUyMG1vZGVybiUyMGFyY2hpdGVjdHVyZSUyMHNreWxpbmV8ZW58MHx8fHwxNzc4NDUyMTM1fDA&ixlib=rb-4.1.0&q=85')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#FDFBF7] via-[#FDFBF7]/70 to-transparent" />

      <div className="relative w-full max-w-md">
        <Link
          to="/"
          data-testid="back-home-link"
          className="inline-flex items-center gap-2 text-[#737373] hover:text-[#C6A87C] mb-6"
        >
          <ArrowLeft size={16} />
          العودة للموقع
        </Link>

        <div className="bg-white border border-[#E5E0D8] p-10 shadow-[0_24px_60px_rgba(0,0,0,0.06)]">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 border border-[#C6A87C] mb-4">
              <span className="font-display text-3xl font-bold text-[#C6A87C]">S</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-[#1A1A1A]">لوحة الإدارة</h1>
            <p className="text-[#737373] text-sm mt-2">ساد العقارية</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" data-testid="login-form">
            <div>
              <label className="text-[#737373] text-sm mb-2 block">البريد الإلكتروني</label>
              <div className="relative">
                <Mail
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C6A87C]"
                  strokeWidth={1.5}
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@sad.sa"
                  data-testid="login-email-input"
                  className="input-luxe pr-10"
                />
              </div>
            </div>
            <div>
              <label className="text-[#737373] text-sm mb-2 block">كلمة المرور</label>
              <div className="relative">
                <Lock
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C6A87C]"
                  strokeWidth={1.5}
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  data-testid="login-password-input"
                  className="input-luxe pr-10"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              data-testid="login-submit-button"
              className="btn-primary w-full justify-center disabled:opacity-60"
            >
              {submitting ? "جاري التحقق..." : "تسجيل الدخول"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
