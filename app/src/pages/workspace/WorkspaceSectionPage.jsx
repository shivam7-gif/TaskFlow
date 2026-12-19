import { Link } from "react-router-dom";

export default function WorkspaceSectionPage({ title, description, backTo = "/dashboard", backLabel = "Back to Dashboard" }) {
  return (
    <div className="space-y-4">
      <div className="border-b border-[#E5E7EB] pb-3">
        <h1 className="text-[18px] font-semibold text-[#111827]">{title}</h1>
        {description && <p className="mt-0.5 text-xs text-[#6B7280]">{description}</p>}
      </div>
      <div className="tf-card p-5">
        <p className="text-sm text-[#6B7280]">
          This section is ready for backend integration.
        </p>
        <Link to={backTo} className="tf-btn-primary mt-4 px-3.5">
          {backLabel}
        </Link>
      </div>
    </div>
  );
}
