import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { tasksService } from "../../services/tasks.service";

const schema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters."),
  description: z.string().trim().optional(),
  assigneeId: z.string().min(1, "Select an assignee."),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  status: z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "COMPLETED"]),
  dueDate: z.string().optional(),
});

export default function TaskEditPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [assignees, setAssignees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const form = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    let active = true;
    Promise.all([tasksService.getById(taskId), tasksService.assignees()])
      .then(([taskRes, assignRes]) => {
        if (!active) return;
        const t = taskRes.task || taskRes;
        setAssignees(assignRes.items || assignRes || []);
        form.reset({
          title: t.title || "",
          description: t.description || "",
          assigneeId: t.assigneeId || "",
          priority: t.priority || "MEDIUM",
          status: t.status || "TODO",
          dueDate: t.dueDate ? t.dueDate.slice(0, 10) : "",
        });
      })
      .catch((err) => {
        if (active) setError(err?.message || "Could not load task for editing.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [taskId, form]);

  const onSubmit = async (values) => {
    setError(null);
    try {
      await tasksService.update(taskId, { ...values, dueDate: values.dueDate || null });
      navigate(`/tasks/${taskId}`, { replace: true });
    } catch (err) {
      setError(err?.message || "Failed to save changes.");
    }
  };

  if (loading) return <div className="tf-card h-48 animate-pulse" />;

  return (
    <div className="tf-card w-full max-w-[720px] p-5">
      <h1 className="text-[18px] font-semibold text-[#111827]">Edit Task</h1>
      {error && (
        <div className="mt-3 rounded-[6px] border border-[#FCA5A5] bg-[#FEF2F2] p-2.5 text-xs text-[#DC2626]">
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
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111827]">Due date</label>
            <input type="date" {...form.register("dueDate")} className="tf-input mt-1 w-full px-3" />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-[13px] font-medium text-[#111827]">Status</label>
            <select {...form.register("status")} className="tf-input mt-1 w-full px-2.5">
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="COMPLETED">Done</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111827]">Priority</label>
            <select {...form.register("priority")} className="tf-input mt-1 w-full px-2.5">
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="tf-btn-secondary px-3.5">
            Cancel
          </button>
          <button type="submit" disabled={form.formState.isSubmitting} className="tf-btn-primary px-3.5 disabled:opacity-50">
            {form.formState.isSubmitting ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
