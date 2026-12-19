import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tasksService } from "../../services/tasks.service";
import { PriorityBadge, StatusBadge } from "../../Components/tasks/TaskBadges";

export default function MyTasksPage() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("");
  const [view, setView] = useState("list");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    tasksService
      .myTasks({ status: status || undefined })
      .then((res) => {
        if (active) {
          setItems(res.items || res || []);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err?.message || "Failed to load your tasks.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [status]);

  const now = new Date();
  const overdueCount = items.filter(
    (t) => t.dueDate && t.status !== "COMPLETED" && new Date(t.dueDate) < now
  ).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
        <div>
          <h1 className="text-[18px] font-semibold text-[#111827]">My Tasks</h1>
          <p className="text-xs text-[#6B7280]">
            {items.length} assigned · {overdueCount} overdue
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="tf-input px-2.5">
            <option value="">All statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="IN_REVIEW">In Review</option>
            <option value="COMPLETED">Done</option>
          </select>

          <button
            type="button"
            onClick={() => setView(view === "list" ? "cards" : "list")}
            className="tf-btn-secondary px-3"
          >
            {view === "list" ? "Grid" : "Table"}
          </button>
        </div>
      </div>

      {error && <div className="tf-card border-[#FCA5A5] p-3 text-sm text-[#DC2626]">{error}</div>}

      {loading ? (
        <div className="tf-card h-40 animate-pulse" />
      ) : items.length === 0 ? (
        <p className="py-6 text-xs text-[#6B7280]">No tasks assigned to you.</p>
      ) : view === "cards" ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((task) => (
            <Link key={task.id} to={`/tasks/${task.id}`} className="tf-card p-3.5 hover:bg-[#F9FAFB]">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-[#111827]">{task.title}</p>
                <PriorityBadge priority={task.priority} />
              </div>
              <div className="mt-2.5 flex items-center justify-between">
                <StatusBadge status={task.status} />
                <span className="text-xs text-[#6B7280] tabular-nums">
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "—"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="tf-card overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-[12px] uppercase text-[#6B7280]">
              <tr>
                <th className="px-4 py-2 font-medium">Title</th>
                <th className="px-4 py-2 font-medium">Priority</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Due date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {items.map((task) => (
                <tr key={task.id} className="h-[38px] hover:bg-[#F9FAFB]">
                  <td className="px-4 py-2 font-medium text-[#111827]">
                    <Link to={`/tasks/${task.id}`} className="hover:text-[#2563EB] hover:underline">
                      {task.title}
                    </Link>
                  </td>
                  <td className="px-4 py-2"><PriorityBadge priority={task.priority} /></td>
                  <td className="px-4 py-2"><StatusBadge status={task.status} /></td>
                  <td className="px-4 py-2 text-[#6B7280] tabular-nums">
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "—"}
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
