const ROLE_MATRIX = [
  ["Company Admin", "Company-wide tasks, departments, employee invites, hierarchy edits, workspace settings."],
  ["Manager", "Team tasks, permitted department/employee views, hierarchy & reports in scope."],
  ["Team Lead", "Task creation & assignment for direct/permitted scope, team hierarchy & reports."],
  ["Employee", "Personal tasks (/my-tasks), notifications, and own profile/security settings."],
];

export default function RolesSettingsPage() {
  return (
    <div className="tf-card w-full p-5">
      <h1 className="text-[18px] font-semibold text-[#111827]">Roles &amp; Permissions</h1>
      <p className="mt-0.5 text-xs text-[#6B7280]">
        UI visibility mirrors backend RBAC; final authorization is enforced by Express.
      </p>
      <div className="mt-4 divide-y divide-[#E5E7EB] border-t border-[#E5E7EB]">
        {ROLE_MATRIX.map(([role, scope]) => (
          <div key={role} className="grid gap-1 py-2.5 sm:grid-cols-3">
            <span className="text-sm font-medium text-[#111827]">{role}</span>
            <span className="text-xs text-[#6B7280] sm:col-span-2">{scope}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
