import { useAuthStore } from "../../../store/authStore";

export default function CompanySettingsPage() {
  const company = useAuthStore((s) => s.company);

  const rows = [
    ["Workspace name", company?.legalName],
    ["Trade name", company?.tradeName],
    ["Address", company?.principalAddress],
  ];

  return (
    <div className="tf-card w-full p-5">
      <h1 className="text-[18px] font-semibold text-[#111827]">Company Settings</h1>
      <p className="mt-0.5 text-xs text-[#6B7280]">Workspace organization details</p>
      <dl className="mt-4 divide-y divide-[#E5E7EB] border-t border-[#E5E7EB]">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 py-2.5 sm:grid-cols-3">
            <dt className="text-xs font-medium text-[#6B7280]">{label}</dt>
            <dd className="text-sm text-[#111827] sm:col-span-2">{value || "—"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
