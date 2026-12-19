import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { reportsService } from "../../services/reports.service";
import { CHART_PRIMARY } from "../../lib/theme";

export default function ReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    reportsService
      .summary()
      .then((res) => {
        if (active) setReport(res);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Failed to load reports.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <div className="tf-card h-56 animate-pulse" />;
  if (error) return <div className="tf-card border-[#FCA5A5] p-4 text-sm text-[#DC2626]">{error}</div>;

  const departments = report?.departments || [];

  return (
    <div className="flex min-h-full w-full flex-col gap-5">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
        <div>
          <h1 className="text-[18px] font-semibold text-[#111827]">Reports</h1>
          <p className="text-xs text-[#6B7280]">Completion and overdue metrics</p>
        </div>
        <div className="flex gap-4 text-xs text-[#6B7280] tabular-nums">
          <span>Completion: <strong className="text-[#111827]">{report?.completionRate ?? 0}%</strong></span>
          <span>Overdue: <strong className={(report?.overdueCount ?? 0) > 0 ? "text-[#DC2626]" : "text-[#111827]"}>{report?.overdueCount ?? 0}</strong></span>
        </div>
      </div>

      <div className="tf-card flex min-h-[260px] w-full flex-1 flex-col p-4">
        <h2 className="shrink-0 text-[14px] font-semibold text-[#111827]">Department completion</h2>
        <div className="mt-4 min-h-[220px] w-full flex-1">
          {departments.length === 0 ? (
            <p className="text-xs text-[#6B7280]">No department metrics yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%" minHeight={220}>
              <BarChart data={departments}>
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
                <Bar dataKey="completed" fill={CHART_PRIMARY} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
