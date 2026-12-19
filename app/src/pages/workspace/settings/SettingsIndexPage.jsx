import { Link } from "react-router-dom";

const CARDS = [
  ["Profile", "/settings/profile", "Update your display name."],
  ["Company", "/settings/company", "View workspace organization details."],
  ["Roles & Permissions", "/settings/roles", "Inspect the 4-tier RBAC hierarchy."],
  ["Security", "/settings/security", "Change password and manage sign-out."],
];

export default function SettingsIndexPage() {
  return (
    <div className="space-y-4">
      <div className="border-b border-[#E5E7EB] pb-3">
        <h1 className="text-[18px] font-semibold text-[#111827]">Settings</h1>
      </div>
      <div className="tf-card divide-y divide-[#E5E7EB]">
        {CARDS.map(([title, to, desc]) => (
          <Link key={to} to={to} className="flex items-center justify-between px-4 py-3 hover:bg-[#F9FAFB]">
            <div>
              <h2 className="text-sm font-medium text-[#111827]">{title}</h2>
              <p className="text-xs text-[#6B7280]">{desc}</p>
            </div>
            <span className="text-xs text-[#2563EB]">Open</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
