import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { authService } from "../services/auth.service";
import { useAuth } from "../context/AuthContext";
import { useAuthStore } from "../store/authStore";

export default function AcceptInvitePage() {
  const { token } = useParams();
  const { refresh } = useAuth();
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await authService.acceptInvite({ token, name, password });
      setSession(data);
      await refresh();
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err?.message || "Invalid or expired invitation.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-4">
      <form onSubmit={handleSubmit} className="tf-card w-full max-w-sm space-y-3.5 p-6">
        <div>
          <h1 className="text-[18px] font-semibold text-[#111827]">Accept Invitation</h1>
          <p className="mt-0.5 text-xs text-[#6B7280]">Create your account to join the workspace</p>
        </div>
        {error && (
          <p className="rounded-[6px] border border-[#FCA5A5] bg-[#FEF2F2] p-2.5 text-xs text-[#DC2626]">
            {error}
          </p>
        )}
        <div>
          <label className="block text-[13px] font-medium text-[#111827]">Full name</label>
          <input
            required
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="tf-input mt-1 w-full px-3"
          />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#111827]">Password</label>
          <input
            type="password"
            minLength={8}
            required
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="tf-input mt-1 w-full px-3"
          />
        </div>
        <button disabled={submitting} className="tf-btn-primary w-full disabled:opacity-50">
          {submitting ? "Joining..." : "Join workspace"}
        </button>
      </form>
    </div>
  );
}
