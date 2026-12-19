import { PRIORITY_META, STATUS_META } from "../../lib/theme";

export function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.TODO;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${meta.textClass}`}>
      <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
      <span>{meta.label}</span>
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const meta = PRIORITY_META[priority] || PRIORITY_META.MEDIUM;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${meta.textClass}`}>
      <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
      <span>{meta.label}</span>
    </span>
  );
}
