import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { employeesService } from "../../services/employees.service";
import { useAuthStore } from "../../store/authStore";

export default function EmployeesPage() {
  const role = useAuthStore((s) => s.user?.role);
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    employeesService
      .list({ search: search.trim() || undefined })
      .then((res) => {
        if (active) {
          setEmployees(res.items || res || []);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err?.message || "Failed to load employees.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
        <div>
          <h1 className="text-[18px] font-semibold text-[#111827]">Employees</h1>
          <p className="text-xs text-[#6B7280]">{employees.length} in your scope</p>
        </div>
        {role === "ADMIN" && (
          <Link to="/employees/add" className="tf-btn-primary px-3">
            Invite employee
          </Link>
        )}
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email..."
        className="tf-input w-full max-w-sm px-3"
      />

      {error && <div className="tf-card border-[#FCA5A5] p-3 text-sm text-[#DC2626]">{error}</div>}
      {loading ? (
        <div className="tf-card h-40 animate-pulse" />
      ) : employees.length === 0 ? (
        <p className="py-6 text-xs text-[#6B7280]">No employees found.</p>
      ) : (
        <div className="tf-card overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-[12px] uppercase text-[#6B7280]">
              <tr>
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="px-4 py-2 font-medium">Email</th>
                <th className="px-4 py-2 font-medium">Role</th>
                <th className="px-4 py-2 font-medium">Department</th>
                <th className="px-4 py-2 font-medium">Manager</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {employees.map((emp) => (
                <tr key={emp.id} className="h-[38px] hover:bg-[#F9FAFB]">
                  <td className="px-4 py-2 font-medium text-[#111827]">
                    <Link to={`/employees/${emp.id}`} className="hover:text-[#2563EB] hover:underline">
                      {emp.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2 text-[#6B7280]">{emp.email}</td>
                  <td className="px-4 py-2 text-[#111827]">{emp.role}</td>
                  <td className="px-4 py-2 text-[#6B7280]">{emp.departmentName || emp.department || "—"}</td>
                  <td className="px-4 py-2 text-[#6B7280]">{emp.managerName || emp.manager?.name || "—"}</td>
                  <td className="px-4 py-2">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${emp.isActive ? "text-[#15803D]" : "text-[#6B7280]"}`}>
                      <span className={`h-2 w-2 rounded-full ${emp.isActive ? "bg-[#15803D]" : "bg-[#6B7280]"}`} />
                      <span>{emp.isActive ? "Active" : "Inactive"}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
