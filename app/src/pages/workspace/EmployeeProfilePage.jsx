import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { employeesService } from "../../services/employees.service";
import { useAuthStore } from "../../store/authStore";

export default function EmployeeProfilePage() {
  const { employeeId } = useParams();
  const role = useAuthStore((s) => s.user?.role);
  const [emp, setEmp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    employeesService
      .getById(employeeId)
      .then((res) => {
        if (active) setEmp(res.employee || res);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Could not load employee profile.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [employeeId]);

  if (loading) return <div className="tf-card h-40 animate-pulse" />;
  if (error) return <div className="tf-card border-[#FCA5A5] p-4 text-sm text-[#DC2626]">{error}</div>;
  if (!emp) return null;

  return (
    <div className="w-full space-y-4">
      <div className="tf-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h1 className="text-[18px] font-semibold text-[#111827]">{emp.name}</h1>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            {emp.role?.replace("_", " ")} · {emp.email}
          </p>
        </div>
        {role === "ADMIN" && (
          <Link to={`/employees/${emp.id}/edit`} className="tf-btn-secondary px-3">
            Edit employee
          </Link>
        )}
      </div>

      <div className="tf-card grid divide-y divide-[#E5E7EB] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-4">
          <p className="text-xs text-[#6B7280]">Department</p>
          <p className="mt-1 text-sm font-medium text-[#111827]">{emp.departmentName || emp.department || "—"}</p>
        </div>
        <div className="p-4">
          <p className="text-xs text-[#6B7280]">Reporting manager</p>
          <p className="mt-1 text-sm font-medium text-[#111827]">{emp.managerName || emp.manager?.name || "—"}</p>
        </div>
        <div className="p-4">
          <p className="text-xs text-[#6B7280]">Status</p>
          <p className="mt-1 text-sm font-medium text-[#111827]">{emp.isActive ? "Active" : "Inactive"}</p>
        </div>
      </div>
    </div>
  );
}
