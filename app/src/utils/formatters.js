export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function isOverdue(task) {
  if (!task?.dueDate || task.status === "COMPLETED") return false;
  return new Date(task.dueDate).getTime() < Date.now();
}
