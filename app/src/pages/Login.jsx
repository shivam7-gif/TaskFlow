import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAuthStore } from "../store/authStore";

export default function LoginPage() {
  const { login } = useAuth();
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await login({ email: email.trim().toLowerCase(), password });
      setSession(data);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-4">
      <div className="tf-card w-full max-w-sm p-6">
        <h1 className="text-[18px] font-semibold text-[#111827]">Sign in to TaskFlow</h1>
        <p className="mt-0.5 text-xs text-[#6B7280]">Workspace authentication</p>

        {error && (
          <p className="mt-3 rounded-[6px] border border-[#FCA5A5] bg-[#FEF2F2] p-2.5 text-xs text-[#DC2626]">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-[13px] font-medium text-[#111827]">Email</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="tf-input mt-1 w-full px-3"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111827]">Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="tf-input mt-1 w-full px-3"
            />
          </div>
          <button
            disabled={submitting}
            className="tf-btn-primary w-full disabled:opacity-50"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-xs">
          <Link to="/register" className="font-medium text-[#2563EB] hover:underline">
            Register user
          </Link>
          <Link to="/forgot-password" className="text-[#6B7280] hover:text-[#111827] hover:underline">
            Reset password
          </Link>
        </div>
      </div>
    </div>
  );
}
