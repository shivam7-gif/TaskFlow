import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { tasksService } from "../../services/tasks.service";
import { PriorityBadge, StatusBadge } from "../../Components/tasks/TaskBadges";

export default function TaskDetailPage() {
  const { taskId } = useParams();
  const [task, setTask] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [savingStatus, setSavingStatus] = useState(false);

  const loadTask = async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await tasksService.getById(taskId);
      setTask(data.task || data);
    } catch (err) {
      setError(err?.message || "Unable to load task.");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    tasksService
      .getById(taskId)
      .then((data) => {
        if (active) {
          setTask(data.task || data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err?.message || "Unable to load task.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [taskId]);

  const handleStatusChange = async (nextStatus) => {
    setSavingStatus(true);
    try {
      await tasksService.update(taskId, { status: nextStatus });
      await loadTask(true);
    } catch (err) {
      setError(err?.message || "Status update failed.");
    } finally {
      setSavingStatus(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await tasksService.addComment(taskId, commentText.trim());
      setCommentText("");
      await loadTask(true);
    } catch (err) {
      setError(err?.message || "Could not post comment.");
    }
  };

  if (loading) return <div className="tf-card h-48 animate-pulse" />;
  if (error && !task) {
    return <div className="tf-card border-[#FCA5A5] p-4 text-sm text-[#DC2626]">{error}</div>;
  }
  if (!task) return null;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <div className="tf-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-[18px] font-semibold text-[#111827]">{task.title}</h1>
              <div className="mt-2 flex items-center gap-4">
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
              </div>
            </div>
            {task.canEdit && (
              <Link to={`/tasks/${task.id}/edit`} className="tf-btn-secondary px-3">
                Edit
              </Link>
            )}
          </div>
          <p className="mt-4 whitespace-pre-wrap text-sm text-[#111827]">
            {task.description || "No description."}
          </p>
        </div>

        <div className="tf-card p-5">
          <h2 className="text-[14px] font-semibold text-[#111827]">Comments</h2>
          <form onSubmit={handleCommentSubmit} className="mt-3 flex gap-2">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              className="tf-input flex-1 px-3"
            />
            <button type="submit" className="tf-btn-primary px-3.5">
              Post
            </button>
          </form>

          <div className="mt-4 space-y-2.5">
            {(task.comments || []).length === 0 ? (
              <p className="text-xs text-[#6B7280]">No comments yet.</p>
            ) : (
              task.comments.map((c) => (
                <div key={c.id} className="border-t border-[#E5E7EB] pt-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#111827]">{c.authorName || c.author?.name}</span>
                    <span className="text-[#6B7280]">{new Date(c.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="mt-1 text-sm text-[#111827]">{c.body || c.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <div className="tf-card space-y-3 p-4 text-[13px]">
          <h2 className="text-[14px] font-semibold text-[#111827]">Details</h2>
          <div>
            <label className="block text-xs font-medium text-[#6B7280]">Status</label>
            <select
              disabled={savingStatus}
              value={task.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="tf-input mt-1 w-full px-2.5"
            >
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="COMPLETED">Done</option>
            </select>
          </div>
          <div className="flex justify-between pt-1">
            <span className="text-[#6B7280]">Assignee</span>
            <span className="font-medium text-[#111827]">{task.assigneeName || task.assignee?.name || "—"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Created by</span>
            <span className="font-medium text-[#111827]">{task.createdByName || task.creator?.name || "—"}</span>
          </div>
        </div>

        <div className="tf-card p-4">
          <h2 className="text-[14px] font-semibold text-[#111827]">Activity</h2>
          <ul className="mt-3 space-y-2 text-xs text-[#6B7280]">
            {(task.activities || []).length === 0 ? (
              <li>No recorded updates.</li>
            ) : (
              task.activities.map((act) => (
                <li key={act.id} className="border-l-2 border-[#E5E7EB] pl-2.5">
                  <p className="text-[#111827]">{act.summary || act.actionType}</p>
                  <span>{new Date(act.createdAt || act.timestamp).toLocaleString()}</span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
