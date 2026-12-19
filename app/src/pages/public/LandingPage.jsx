import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div className="space-y-8 py-4">
      <section className="tf-card p-6 sm:p-8">
        <h1 className="max-w-2xl text-[22px] font-semibold text-[#111827] sm:text-[24px]">
          Task management built around reporting lines.
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#6B7280]">
          Create a workspace, set up Admin, Manager, Team Lead, and Employee scopes, and track tasks
          across departments.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link to="/register" className="tf-btn-primary px-4">
            Create workspace
          </Link>
          <Link to="/login" className="tf-btn-secondary px-4">
            Sign in
          </Link>
        </div>
      </section>

      <section className="tf-card grid divide-y divide-[#E5E7EB] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-5">
          <h2 className="text-[14px] font-semibold text-[#111827]">GSTIN lookup</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Auto-populate company registration fields from Sandbox.co.in.
          </p>
        </div>
        <div className="p-5">
          <h2 className="text-[14px] font-semibold text-[#111827]">Role-based access</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Tasks, employees, and reports scoped to your reporting tree.
          </p>
        </div>
        <div className="p-5">
          <h2 className="text-[14px] font-semibold text-[#111827]">Email invitations</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Invite team members with role and manager assignments via SMTP.
          </p>
        </div>
      </section>
    </div>
  );
}
