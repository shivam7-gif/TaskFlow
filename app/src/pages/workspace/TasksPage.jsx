import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tasksService } from "../../services/tasks.service";
import { PriorityBadge, StatusBadge } from "../../Components/tasks/TaskBadges";
import { useAuthStore } from "../../store/authStore";
import { canCreateTask } from "../../lib/rbac";

export default function TasksPage() {
  const user = useAuthStore((s) => s.user);
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const pageSize = 10;

  useEffect(() => {
    let active = true;
    tasksService
      .list({
        page,
        pageSize,
        search: search.trim() || undefined,
        status: status || undefined,
        priority: priority || undefined,
      })
      .then((res) => {
        if (!active) return;
        setItems(res.items || []);
        setTotal(res.total || 0);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Failed to load tasks.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [page, search, status, priority]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
        <div>
          <h1 className="text-[18px] font-semibold text-[#111827]">Tasks</h1>
          <p className="text-xs text-[#6B7280]">{total} total</p>
        </div>
        {canCreateTask(user?.role) && (
          <Link to="/tasks/create" className="tf-btn-primary px-3">
            Create task
          </Link>
        )}
      </div>

      <div className="grid gap-2.5 sm:grid-cols-4">
        <input
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          placeholder="Search tasks..."
          className="tf-input px-3 sm:col-span-2"
        />
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="tf-input px-2.5"
        >
          <option value="">All statuses</option>
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="IN_REVIEW">In Review</option>
          <option value="COMPLETED">Done</option>
        </select>
        <select
          value={priority}
          onChange={(e) => {
            setPage(1);
            setPriority(e.target.value);
          }}
          className="tf-input px-2.5"
        >
          <option value="">All priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>
      </div>

      {error && (
        <div className="tf-card border-[#FCA5A5] p-3 text-sm text-[#DC2626]">{error}</div>
      )}

      {loading ? (
        <div className="tf-card h-44 animate-pulse" />
      ) : items.length === 0 ? (
        <p className="py-6 text-xs text-[#6B7280]">No tasks match the current filters.</p>
      ) : (
        <>
          <div className="space-y-2 md:hidden">
            {items.map((task) => (
              <Link key={task.id} to={`/tasks/${task.id}`} className="tf-card block p-3 hover:bg-[#F9FAFB]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-[#111827]">{task.title}</p>
                  <StatusBadge status={task.status} />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-[#6B7280]">
                  <span>{task.assigneeName || "Unassigned"}</span>
                  <PriorityBadge priority={task.priority} />
                </div>
              </Link>
            ))}
          </div>

          <div className="tf-card hidden overflow-x-auto md:block">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-[12px] uppercase text-[#6B7280]">
                <tr>
                  <th className="px-4 py-2 font-medium">Title</th>
                  <th className="px-4 py-2 font-medium">Assignee</th>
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
                    <td className="px-4 py-2 text-[#6B7280]">{task.assigneeName || "—"}</td>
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

          <div className="flex items-center justify-between text-xs text-[#6B7280]">
            <span>Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="tf-btn-secondary px-3 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="tf-btn-secondary px-3 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
