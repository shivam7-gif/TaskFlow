import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { employeesService } from "../../services/employees.service";
import { departmentsService } from "../../services/org.service";

const schema = z.object({
  name: z.string().trim().min(2, "Full name is required."),
  email: z.string().trim().email("Enter a valid work email."),
  role: z.enum(["ADMIN", "MANAGER", "TEAM_LEAD", "EMPLOYEE"]),
  departmentId: z.string().optional(),
  managerId: z.string().optional(),
});

export default function EmployeeAddPage() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [managers, setManagers] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", role: "EMPLOYEE", departmentId: "", managerId: "" },
  });

  useEffect(() => {
    Promise.allSettled([departmentsService.list(), employeesService.list()]).then(([dRes, eRes]) => {
      if (dRes.status === "fulfilled") setDepartments(dRes.value.items || dRes.value || []);
      if (eRes.status === "fulfilled") setManagers(eRes.value.items || eRes.value || []);
    });
  }, []);

  const onSubmit = async (values) => {
    setError(null);
    setSuccess(null);
    try {
      const res = await employeesService.invite({
        ...values,
        departmentId: values.departmentId || null,
        managerId: values.managerId || null,
      });
      if (res?.emailSent) {
        setSuccess(`Invitation email sent to ${values.email}.`);
      } else if (res?.inviteUrl) {
        setSuccess(`SMTP is not configured yet. Share this invite link: ${res.inviteUrl}`);
      } else {
        setSuccess("Invitation created.");
      }
      form.reset();
    } catch (err) {
      setError(err?.message || "Could not send invitation.");
    }
  };

  return (
    <div className="tf-card w-full max-w-[720px] p-5">
      <h1 className="text-[18px] font-semibold text-[#111827]">Invite Employee</h1>
      <p className="mt-0.5 text-xs text-[#6B7280]">Send an invite link to add a team member.</p>

      {error && <div className="mt-3 rounded-[6px] border border-[#FCA5A5] bg-[#FEF2F2] p-2.5 text-xs text-[#DC2626]">{error}</div>}
      {success && <div className="mt-3 rounded-[6px] border border-[#86EFAC] bg-[#F0FDF4] p-2.5 text-xs text-[#15803D]">{success}</div>}

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-3.5">
        <div>
          <label className="block text-[13px] font-medium text-[#111827]">Full name</label>
          <input {...form.register("name")} className="tf-input mt-1 w-full px-3" />
          {form.formState.errors.name && <p className="mt-1 text-xs text-[#DC2626]">{form.formState.errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#111827]">Work email</label>
          <input type="email" {...form.register("email")} className="tf-input mt-1 w-full px-3" />
          {form.formState.errors.email && <p className="mt-1 text-xs text-[#DC2626]">{form.formState.errors.email.message}</p>}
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
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#111827]">Reporting manager</label>
          <select {...form.register("managerId")} className="tf-input mt-1 w-full px-2.5">
            <option value="">None / Top-level</option>
            {managers.map((m) => (
              <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => navigate("/employees")} className="tf-btn-secondary px-3.5">
            Back
          </button>
          <button type="submit" disabled={form.formState.isSubmitting} className="tf-btn-primary px-3.5 disabled:opacity-50">
            {form.formState.isSubmitting ? "Sending..." : "Send invitation"}
          </button>
        </div>
      </form>
    </div>
  );
}
