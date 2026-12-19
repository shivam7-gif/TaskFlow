import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Badge } from "../common/Primitives";

export default function AppShell() {
  const { user, company, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const canManageEmployees = ["ADMIN", "MANAGER", "TEAM_LEAD"].includes(user?.role);
  const isAdmin = user?.role === "ADMIN";

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const navClass = ({ isActive }) =>
    `block rounded-lg px-3 py-2 text-sm font-medium ${
      isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-700 hover:bg-slate-100"
    }`;

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="border-b border-slate-200 bg-white md:w-64 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
          <div>
            <p className="text-sm font-bold text-slate-900">TaskFlow</p>
            {company?.legalName && (
              <p className="truncate text-xs text-slate-500">{company.legalName}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 md:hidden"
          >
            Menu
          </button>
        </div>

        <nav className={`space-y-1 p-3 ${menuOpen ? "block" : "hidden md:block"}`}>
          <NavLink to="/dashboard" className={navClass}>
            Dashboard
          </NavLink>
          <NavLink to="/tasks" className={navClass}>
            Tasks
          </NavLink>
          {canManageEmployees && (
            <NavLink to="/employees" className={navClass}>
              Employees
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/settings" className={navClass}>
              Settings
            </NavLink>
          )}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{user?.name || "User"}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
            {user?.role && <Badge tone="blue">{user.role}</Badge>}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
