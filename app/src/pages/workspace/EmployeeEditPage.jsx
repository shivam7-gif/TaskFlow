import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { employeesService } from "../../services/employees.service";
import { departmentsService } from "../../services/org.service";

const schema = z.object({
  name: z.string().trim().min(2, "Name is required."),
  role: z.enum(["ADMIN", "MANAGER", "TEAM_LEAD", "EMPLOYEE"]),
  departmentId: z.string().optional(),
  managerId: z.string().optional(),
});

export default function EmployeeEditPage() {
  const { employeeId } = useParams();
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const [error, setError] = useState(null);

  const form = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    let active = true;
    Promise.all([
      employeesService.getById(employeeId),
      departmentsService.list().catch(() => ({ items: [] })),
      employeesService.list().catch(() => ({ items: [] })),
    ])
      .then(([empRes, deptRes, listRes]) => {
        if (!active) return;
        const emp = empRes.employee || empRes;
        setDepartments(deptRes.items || deptRes || []);
        setEmployees((listRes.items || listRes || []).filter((e) => e.id !== employeeId));
        form.reset({
          name: emp.name || "",
          role: emp.role || "EMPLOYEE",
          departmentId: emp.departmentId || "",
          managerId: emp.managerId || "",
        });
      })
      .catch((err) => {
        if (active) setError(err?.message || "Failed to load employee.");
      });
    return () => {
      active = false;
    };
  }, [employeeId, form]);

  const onSubmit = async (values) => {
    setError(null);
    try {
      await employeesService.update(employeeId, {
        ...values,
        departmentId: values.departmentId || null,
        managerId: values.managerId || null,
      });
      navigate(`/employees/${employeeId}`, { replace: true });
    } catch (err) {
      setError(err?.message || "Failed to update employee.");
    }
  };

  const handleDeactivate = async () => {
    try {
      await employeesService.deactivate(employeeId);
      navigate("/employees", { replace: true });
    } catch (err) {
      setError(err?.message || "Could not deactivate employee.");
    }
  };

  return (
    <div className="w-full max-w-[720px] space-y-4">
      <div className="tf-card p-5">
        <h1 className="text-[18px] font-semibold text-[#111827]">Edit Employee</h1>
        {error && <div className="mt-3 rounded-[6px] border border-[#FCA5A5] bg-[#FEF2F2] p-2.5 text-xs text-[#DC2626]">{error}</div>}

        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-[13px] font-medium text-[#111827]">Full name</label>
            <input {...form.register("name")} className="tf-input mt-1 w-full px-3" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[13px] font-medium text-[#111827]">Role</label>
              <select {...form.register("role")} className="tf-input mt-1 w-full px-2.5">
                <option value="EMPLOYEE">Employee</option>
                <option value="TEAM_LEAD">Team Lead</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#111827]">Department</label>
              <select {...form.register("departmentId")} className="tf-input mt-1 w-full px-2.5">
                <option value="">None</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111827]">Reporting manager</label>
            <select {...form.register("managerId")} className="tf-input mt-1 w-full px-2.5">
              <option value="">None</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.role})</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="tf-btn-secondary px-3.5">
              Cancel
            </button>
            <button type="submit" disabled={form.formState.isSubmitting} className="tf-btn-primary px-3.5">
              {form.formState.isSubmitting ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>

      <div className="tf-card border-[#FCA5A5] p-4">
        <h2 className="text-[14px] font-semibold text-[#DC2626]">Deactivate account</h2>
        <p className="mt-1 text-xs text-[#6B7280]">Revokes workspace access while preserving audit history.</p>
        {!confirmDeactivate ? (
          <button
            type="button"
            onClick={() => setConfirmDeactivate(true)}
            className="tf-btn-secondary mt-3 border-[#FCA5A5] px-3 text-[#DC2626]"
          >
            Deactivate employee
          </button>
        ) : (
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={handleDeactivate}
              className="h-[34px] rounded-[6px] bg-[#DC2626] px-3 text-[13px] font-medium text-white hover:bg-[#B91C1C]"
            >
              Confirm deactivation
            </button>
            <button type="button" onClick={() => setConfirmDeactivate(false)} className="tf-btn-secondary px-3">
              Keep active
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
