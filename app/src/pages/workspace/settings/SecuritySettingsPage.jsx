import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../../../services/auth.service";
import { settingsService } from "../../../services/settings.service";
import { useAuthStore } from "../../../store/authStore";
import { useAuth } from "../../../context/AuthContext";

export default function SecuritySettingsPage() {
  const navigate = useNavigate();
  const clearSession = useAuthStore((s) => s.clearSession);
  const { logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState(null);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setStatus(null);
    try {
      await settingsService.changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setStatus({ type: "ok", text: "Password updated." });
    } catch (err) {
      setStatus({ type: "err", text: err?.message || "Could not update password." });
    }
  };

  const handleLogout = async () => {
    await authService.logout().catch(() => {});
    await logout().catch(() => {});
    clearSession();
    navigate("/login", { replace: true });
  };

  return (
    <div className="tf-card w-full max-w-[720px] space-y-5 p-5">
      <div>
        <h1 className="text-[18px] font-semibold text-[#111827]">Security</h1>
        <p className="mt-0.5 text-xs text-[#6B7280]">Update your password or sign out.</p>
      </div>

      {status && (
        <div
          className={`rounded-[6px] border p-2.5 text-xs ${
            status.type === "ok"
              ? "border-[#86EFAC] bg-[#F0FDF4] text-[#15803D]"
              : "border-[#FCA5A5] bg-[#FEF2F2] text-[#DC2626]"
          }`}
        >
          {status.text}
        </div>
      )}

      <form onSubmit={handleChangePassword} className="space-y-3">
        <div>
          <label className="block text-[13px] font-medium text-[#111827]">Current password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="tf-input mt-1 w-full px-3"
          />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#111827]">New password</label>
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            className="tf-input mt-1 w-full px-3"
          />
        </div>
        <button type="submit" className="tf-btn-primary px-3.5">
          Change password
        </button>
      </form>

      <div className="border-t border-[#E5E7EB] pt-4">
        <button
          type="button"
          onClick={handleLogout}
          className="tf-btn-secondary border-[#FCA5A5] px-3.5 text-[#DC2626]"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
