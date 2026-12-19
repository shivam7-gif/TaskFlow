import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { departmentsService } from "../../services/org.service";

export default function DepartmentDetailPage() {
  const { departmentId } = useParams();
  const [dept, setDept] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    departmentsService
      .getById(departmentId)
      .then((res) => {
        if (active) setDept(res.department || res);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Failed to load department.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [departmentId]);

  if (loading) return <div className="tf-card h-40 animate-pulse" />;
  if (error) return <div className="tf-card border-[#FCA5A5] p-4 text-sm text-[#DC2626]">{error}</div>;
  if (!dept) return null;

  const members = dept.members || [];

  return (
    <div className="space-y-5">
      <div className="tf-card p-5">
        <h1 className="text-[18px] font-semibold text-[#111827]">{dept.name}</h1>
        <p className="mt-1 text-sm text-[#6B7280]">{dept.description || "No description."}</p>
        <div className="mt-3 flex flex-wrap gap-6 text-xs text-[#6B7280] tabular-nums">
          <span>Head: <strong className="text-[#111827]">{dept.headName || "Unassigned"}</strong></span>
          <span>Active: <strong className="text-[#111827]">{dept.activeTasks ?? 0}</strong></span>
          <span>Completed: <strong className="text-[#15803D]">{dept.completedTasks ?? 0}</strong></span>
        </div>
      </div>

      <div className="tf-card overflow-hidden">
        <div className="border-b border-[#E5E7EB] px-4 py-3">
          <h2 className="text-[14px] font-semibold text-[#111827]">Department members</h2>
        </div>
        {members.length === 0 ? (
          <p className="px-4 py-5 text-xs text-[#6B7280]">No members in your scope.</p>
        ) : (
          <ul className="divide-y divide-[#E5E7EB]">
            {members.map((m) => (
              <li key={m.id} className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-[#F9FAFB]">
                <Link to={`/employees/${m.id}`} className="font-medium text-[#111827] hover:text-[#2563EB] hover:underline">
                  {m.name}
                </Link>
                <span className="text-xs text-[#6B7280]">{m.role}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
