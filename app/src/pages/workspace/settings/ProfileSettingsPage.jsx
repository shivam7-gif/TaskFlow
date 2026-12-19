import { useState } from "react";
import { settingsService } from "../../../services/settings.service";
import { useAuthStore } from "../../../store/authStore";

export default function ProfileSettingsPage() {
  const { user, company, setSession } = useAuthStore();
  const [name, setName] = useState(user?.name || "");
  const [status, setStatus] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    try {
      const updated = await settingsService.updateProfile({ name: name.trim() });
      setSession({ user: updated.user || { ...user, name: name.trim() }, company });
      setStatus({ type: "ok", text: "Profile updated." });
    } catch (err) {
      setStatus({ type: "err", text: err?.message || "Could not update profile." });
    }
  };

  return (
    <form onSubmit={onSubmit} className="tf-card w-full max-w-[720px] space-y-3.5 p-5">
      <h1 className="text-[18px] font-semibold text-[#111827]">Profile Settings</h1>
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
      <div>
        <label className="block text-[13px] font-medium text-[#111827]">Email</label>
        <input disabled value={user?.email || ""} className="tf-input mt-1 w-full bg-[#FAFAFA] px-3 text-[#6B7280]" />
      </div>
      <div>
        <label className="block text-[13px] font-medium text-[#111827]">Full name</label>
        <input required value={name} onChange={(e) => setName(e.target.value)} className="tf-input mt-1 w-full px-3" />
      </div>
      <button type="submit" className="tf-btn-primary px-3.5">
        Save profile
      </button>
    </form>
  );
}
