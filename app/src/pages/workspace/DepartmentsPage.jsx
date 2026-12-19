import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { departmentsService } from "../../services/org.service";
import { useAuthStore } from "../../store/authStore";

export default function DepartmentsPage() {
  const role = useAuthStore((s) => s.user?.role);
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    departmentsService
      .list()
      .then((res) => {
        if (active) setItems(res.items || res || []);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const filtered = items.filter((d) =>
    d.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
        <h1 className="text-[18px] font-semibold text-[#111827]">Departments</h1>
        {role === "ADMIN" && (
          <Link to="/departments/create" className="tf-btn-primary px-3">
            Create department
          </Link>
        )}
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search departments..."
        className="tf-input w-full max-w-sm px-3"
      />

      {loading ? (
        <div className="tf-card h-40 animate-pulse" />
      ) : filtered.length === 0 ? (
        <p className="py-6 text-xs text-[#6B7280]">No departments found.</p>
      ) : (
        <div className="tf-card overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-[12px] uppercase text-[#6B7280]">
              <tr>
                <th className="px-4 py-2 font-medium">Department</th>
                <th className="px-4 py-2 font-medium">Head</th>
                <th className="px-4 py-2 font-medium">Members</th>
                <th className="px-4 py-2 font-medium">Active</th>
                <th className="px-4 py-2 font-medium">Done</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filtered.map((dept) => (
                <tr key={dept.id} className="h-[38px] hover:bg-[#F9FAFB]">
                  <td className="px-4 py-2 font-medium text-[#111827]">
                    <Link to={`/departments/${dept.id}`} className="hover:text-[#2563EB] hover:underline">
                      {dept.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2 text-[#6B7280]">{dept.headName || "Unassigned"}</td>
                  <td className="px-4 py-2 text-[#111827] tabular-nums">{dept.memberCount ?? 0}</td>
                  <td className="px-4 py-2 text-[#111827] tabular-nums">{dept.activeTasks ?? 0}</td>
                  <td className="px-4 py-2 text-[#15803D] tabular-nums">{dept.completedTasks ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
