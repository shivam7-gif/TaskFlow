import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { hierarchyService } from "../../services/org.service";

function OrgNode({ node }) {
  const [open, setOpen] = useState(true);
  const children = node.reports || [];

  return (
    <div className="space-y-2">
      <div className="tf-card flex items-center justify-between gap-3 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          {children.length > 0 ? (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="w-5 text-xs text-[#6B7280] hover:text-[#111827]"
              aria-label="Toggle direct reports"
            >
              {open ? "▾" : "▸"}
            </button>
          ) : (
            <span className="w-5" />
          )}
          <div className="min-w-0">
            <Link to={`/employees/${node.id}`} className="truncate text-sm font-medium text-[#111827] hover:text-[#2563EB] hover:underline">
              {node.name}
            </Link>
            <p className="truncate text-xs text-[#6B7280]">
              {node.role.replace("_", " ")} · {node.departmentName || "General"}
            </p>
          </div>
        </div>
        <span className="shrink-0 text-xs text-[#6B7280] tabular-nums">
          {children.length} direct
        </span>
      </div>

      {open && children.length > 0 && (
        <div className="ml-5 space-y-2 border-l border-[#E5E7EB] pl-4 sm:ml-6">
          {children.map((child) => (
            <OrgNode key={child.id} node={child} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function HierarchyPage() {
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    hierarchyService
      .tree()
      .then((res) => {
        if (active) setTree(Array.isArray(res) ? res : res.roots || []);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Failed to load hierarchy.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-4">
      <div className="border-b border-[#E5E7EB] pb-3">
        <h1 className="text-[18px] font-semibold text-[#111827]">Hierarchy</h1>
        <p className="text-xs text-[#6B7280]">Reporting lines in your scope</p>
      </div>
      {error && <div className="tf-card border-[#FCA5A5] p-3 text-sm text-[#DC2626]">{error}</div>}
      {loading ? (
        <div className="tf-card h-40 animate-pulse" />
      ) : tree.length === 0 ? (
        <p className="py-6 text-xs text-[#6B7280]">No reporting hierarchy available.</p>
      ) : (
        <div className="space-y-3">
          {tree.map((root) => (
            <OrgNode key={root.id} node={root} />
          ))}
        </div>
      )}
    </div>
  );
}
