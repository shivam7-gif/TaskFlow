import { Link, Outlet } from "react-router-dom";

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827]">
      <header className="border-b border-[#E5E7EB] bg-white">
        <div className="flex h-12 w-full items-center justify-between px-4 sm:px-6">
          <Link to="/" className="text-[16px] font-semibold text-[#111827]">
            TaskFlow
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-[13px] font-medium text-[#6B7280] hover:text-[#111827]">
              Sign in
            </Link>
            <Link to="/register" className="tf-btn-primary px-3">
              Register
            </Link>
          </div>
        </div>
      </header>
      <main className="w-full px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
