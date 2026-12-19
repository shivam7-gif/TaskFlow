import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { tasksService } from "../../services/tasks.service";
import { departmentsService } from "../../services/org.service";

const schema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters."),
  description: z.string().trim().optional(),
  assigneeId: z.string().min(1, "Select an assignee."),
  departmentId: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  dueDate: z.string().optional(),
});

export default function TaskCreatePage() {
  const navigate = useNavigate();
  const [assignees, setAssignees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState(null);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      assigneeId: "",
      departmentId: "",
      priority: "MEDIUM",
      dueDate: "",
    },
  });

  useEffect(() => {
    Promise.allSettled([tasksService.assignees(), departmentsService.list()]).then(([aRes, dRes]) => {
      if (aRes.status === "fulfilled") setAssignees(aRes.value.items || aRes.value || []);
      if (dRes.status === "fulfilled") setDepartments(dRes.value.items || dRes.value || []);
    });
  }, []);

  const onSubmit = async (values) => {
    setError(null);
    try {
      const created = await tasksService.create({
        ...values,
        departmentId: values.departmentId || null,
        dueDate: values.dueDate || null,
      });
      navigate(`/tasks/${created.id || created.task?.id}`, { replace: true });
    } catch (err) {
      setError(err?.message || "Failed to create task.");
    }
  };

  return (
    <div className="tf-card w-full max-w-[720px] p-5">
      <h1 className="text-[18px] font-semibold text-[#111827]">Create Task</h1>
      <p className="mt-0.5 text-xs text-[#6B7280]">Assignees are scoped to your reporting tree.</p>

      {error && (
        <div role="alert" className="mt-3 rounded-[6px] border border-[#FCA5A5] bg-[#FEF2F2] p-2.5 text-xs text-[#DC2626]">
          {error}
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-3.5">
        <div>
          <label className="block text-[13px] font-medium text-[#111827]">Title</label>
          <input {...form.register("title")} className="tf-input mt-1 w-full px-3" />
          {form.formState.errors.title && (
            <p className="mt-1 text-xs text-[#DC2626]">{form.formState.errors.title.message}</p>
          )}
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#111827]">Description</label>
          <textarea rows={4} {...form.register("description")} className="tf-textarea mt-1 w-full px-3 py-2" />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-[13px] font-medium text-[#111827]">Assignee</label>
            <select {...form.register("assigneeId")} className="tf-input mt-1 w-full px-2.5">
              <option value="">Select employee</option>
              {assignees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.role})
                </option>
              ))}
            </select>
            {form.formState.errors.assigneeId && (
              <p className="mt-1 text-xs text-[#DC2626]">{form.formState.errors.assigneeId.message}</p>
            )}
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111827]">Department</label>
            <select {...form.register("departmentId")} className="tf-input mt-1 w-full px-2.5">
              <option value="">Optional</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-[13px] font-medium text-[#111827]">Priority</label>
            <select {...form.register("priority")} className="tf-input mt-1 w-full px-2.5">
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111827]">Due date</label>
            <input type="date" {...form.register("dueDate")} className="tf-input mt-1 w-full px-3" />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="tf-btn-secondary px-3.5">
            Cancel
          </button>
          <button type="submit" disabled={form.formState.isSubmitting} className="tf-btn-primary px-3.5 disabled:opacity-50">
            {form.formState.isSubmitting ? "Creating..." : "Create task"}
          </button>
        </div>
      </form>
    </div>
  );
}
