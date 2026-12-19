import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { departmentsService } from "../../services/org.service";
import { employeesService } from "../../services/employees.service";

const schema = z.object({
  name: z.string().trim().min(2, "Department name is required."),
  description: z.string().trim().optional(),
  headId: z.string().optional(),
});

export default function DepartmentCreatePage() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState(null);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "", headId: "" },
  });

  useEffect(() => {
    employeesService
      .list()
      .then((res) => setEmployees(res.items || res || []))
      .catch(() => {});
  }, []);

  const onSubmit = async (values) => {
    setError(null);
    try {
      const created = await departmentsService.create({
        ...values,
        headId: values.headId || null,
      });
      navigate(`/departments/${created.id || created.department?.id}`, { replace: true });
    } catch (err) {
      setError(err?.message || "Failed to create department.");
    }
  };

  return (
    <div className="tf-card w-full max-w-[720px] p-5">
      <h1 className="text-[18px] font-semibold text-[#111827]">Create Department</h1>
      {error && <div className="mt-3 rounded-[6px] border border-[#FCA5A5] bg-[#FEF2F2] p-2.5 text-xs text-[#DC2626]">{error}</div>}

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-3.5">
        <div>
          <label className="block text-[13px] font-medium text-[#111827]">Department name</label>
          <input {...form.register("name")} className="tf-input mt-1 w-full px-3" />
          {form.formState.errors.name && <p className="mt-1 text-xs text-[#DC2626]">{form.formState.errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#111827]">Description</label>
          <textarea rows={3} {...form.register("description")} className="tf-textarea mt-1 w-full px-3 py-2" />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#111827]">Department head</label>
          <select {...form.register("headId")} className="tf-input mt-1 w-full px-2.5">
            <option value="">Optional</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => navigate("/departments")} className="tf-btn-secondary px-3.5">
            Cancel
          </button>
          <button type="submit" disabled={form.formState.isSubmitting} className="tf-btn-primary px-3.5 disabled:opacity-50">
            {form.formState.isSubmitting ? "Creating..." : "Create department"}
          </button>
        </div>
      </form>
    </div>
  );
}
