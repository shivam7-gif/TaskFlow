import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { reportsService } from "../../services/reports.service";
import { CHART_PRIMARY, STATUS_META } from "../../lib/theme";
import { StatusBadge } from "../../Components/tasks/TaskBadges";

const ALL_STATUSES = ["TODO", "IN_PROGRESS", "IN_REVIEW", "COMPLETED", "OVERDUE"];

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await reportsService.dashboard();
      setData(res);
    } catch (err) {
      setError(err?.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    reportsService
      .dashboard()
      .then((res) => {
        if (active) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err?.message || "Failed to load dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-full flex-col gap-5">
        <div className="tf-card h-16 animate-pulse" />
        <div className="tf-card min-h-[240px] flex-1 animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="tf-card p-5">
        <p className="text-sm text-[#DC2626]">{error}</p>
        <button type="button" onClick={loadDashboard} className="tf-btn-secondary mt-3 px-3">
          Retry
        </button>
      </div>
    );
  }

  const kpis = data?.kpis || { total: 0, assignedToMe: 0, inProgress: 0, completed: 0, overdue: 0 };
  const statusDist = data?.statusDistribution || [];
  const workload = data?.workload || [];
  const recentTasks = data?.recentTasks || [];

  const summaryItems = [
    { label: "Total tasks", value: kpis.total },
    { label: "Assigned to me", value: kpis.assignedToMe },
    { label: "In progress", value: kpis.inProgress },
    { label: "Completed", value: kpis.completed },
    {
      label: "Overdue",
      value: kpis.overdue,
      className: kpis.overdue > 0 ? "text-[#DC2626]" : "text-[#111827]",
    },
  ];

  const statusCountMap = new Map(statusDist.map((s) => [s.name, s.value || 0]));
  statusCountMap.set("OVERDUE", kpis.overdue || 0);
  const totalForShare = Math.max(1, kpis.total || 0);

  return (
    <div className="flex min-h-full w-full flex-col gap-5">
      <div className="flex shrink-0 items-baseline justify-between border-b border-[#E5E7EB] pb-3">
        <h1 className="text-[18px] font-semibold text-[#111827]">Dashboard</h1>
        <span className="text-xs text-[#6B7280]">
          {new Date().toLocaleDateString("en-IN", { dateStyle: "medium" })}
        </span>
      </div>

      <div className="grid w-full shrink-0 grid-cols-2 divide-y divide-[#E5E7EB] border-b border-[#E5E7EB] pb-4 sm:grid-cols-5 sm:divide-x sm:divide-y-0">
        {summaryItems.map((item, idx) => (
          <div
            key={item.label}
            className={`py-2 sm:py-0 ${idx === 0 ? "sm:pr-5" : "sm:px-5"}`}
          >
            <p className="text-xs text-[#6B7280]">{item.label}</p>
            <p className={`mt-1 text-[24px] font-normal tabular-nums ${item.className || "text-[#111827]"}`}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid w-full shrink-0 grid-cols-1 gap-5 min-[900px]:grid-cols-[1fr_2fr]">
        <div className="tf-card flex flex-col justify-between p-4">
          <h2 className="text-[14px] font-semibold text-[#111827]">Status breakdown</h2>
          <div className="mt-4 space-y-3">
            {ALL_STATUSES.map((key) => {
              const meta = STATUS_META[key];
              const count = statusCountMap.get(key) || 0;
              const pct = kpis.total > 0 ? Math.round((count / totalForShare) * 100) : 0;
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#111827]">{meta.label}</span>
                    <span className="text-[#6B7280] tabular-nums">{count}</span>
                  </div>
                  <div className="h-[6px] w-full overflow-hidden rounded-[2px] bg-[#E5E7EB]">
                    <div
                      className="h-full"
                      style={{ width: `${pct}%`, backgroundColor: meta.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="tf-card flex min-h-[240px] flex-col p-4">
          <h2 className="shrink-0 text-[14px] font-semibold text-[#111827]">Team workload</h2>
          <div className="mt-3 min-h-[220px] w-full flex-1">
            {workload.length === 0 ? (
              <p className="text-xs text-[#6B7280]">No assigned tasks in your scope.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%" minHeight={220}>
                <BarChart data={workload}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "#6B7280" }}
                    axisLine={{ stroke: "#E5E7EB" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: "#6B7280" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip />
                  <Bar dataKey="tasks" fill={CHART_PRIMARY} radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="tf-card flex min-h-[220px] w-full flex-1 flex-col overflow-hidden">
        <div className="flex shrink-0 items-center justify-between border-b border-[#E5E7EB] px-4 py-3">
          <h2 className="text-[14px] font-semibold text-[#111827]">Recent tasks</h2>
          <Link to="/tasks" className="text-xs font-medium text-[#2563EB] hover:underline">
            View all
          </Link>
        </div>
        {recentTasks.length === 0 ? (
          <p className="px-4 py-6 text-xs text-[#6B7280]">No tasks created yet.</p>
        ) : (
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="sticky top-0 border-b border-[#E5E7EB] bg-[#FAFAFA] text-[12px] uppercase text-[#6B7280]">
                <tr>
                  <th className="px-4 py-2 font-medium">Title</th>
                  <th className="px-4 py-2 font-medium">Assignee</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium">Due date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {recentTasks.map((t) => (
                  <tr key={t.id} className="h-[38px] hover:bg-[#F9FAFB]">
                    <td className="px-4 py-2 font-medium text-[#111827]">
                      <Link to={`/tasks/${t.id}`} className="hover:text-[#2563EB] hover:underline">
                        {t.title}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-[#6B7280]">{t.assigneeName || "—"}</td>
                    <td className="px-4 py-2"><StatusBadge status={t.status} /></td>
                    <td className="px-4 py-2 text-[#6B7280] tabular-nums">
                      {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
