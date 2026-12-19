import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";
import { WORKSPACE_NAV, canCreateTask } from "../../lib/rbac";
import { useAuthStore } from "../../store/authStore";
import { authService } from "../../services/auth.service";
import { useAuth } from "../../context/AuthContext";

const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/tasks": "Tasks",
  "/tasks/create": "Create Task",
  "/my-tasks": "My Tasks",
  "/employees": "Employees",
  "/employees/add": "Invite Employee",
  "/departments": "Departments",
  "/departments/create": "Create Department",
  "/hierarchy": "Hierarchy",
  "/reports": "Reports",
  "/notifications": "Notifications",
  "/settings": "Settings",
  "/settings/profile": "Profile Settings",
  "/settings/company": "Company Settings",
  "/settings/roles": "Roles & Permissions",
  "/settings/security": "Security Settings",
};

function getPageTitle(pathname) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith("/tasks/") && pathname.endsWith("/edit")) return "Edit Task";
  if (pathname.startsWith("/tasks/")) return "Task Details";
  if (pathname.startsWith("/employees/") && pathname.endsWith("/edit")) return "Edit Employee";
  if (pathname.startsWith("/employees/")) return "Employee Profile";
  if (pathname.startsWith("/departments/")) return "Department Details";
  const seg = pathname.split("/").filter(Boolean)[0] || "Dashboard";
  return seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, " ");
}

export default function WorkspaceLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, company, unreadCount, clearSession } = useAuthStore();
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = WORKSPACE_NAV.filter((item) =>
    user ? item.roles.includes(user.role) : false
  );

  const handleLogout = async () => {
    await authService.logout().catch(() => {});
    await logout().catch(() => {});
    clearSession();
    navigate("/login", { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-white">
      <div className="shrink-0 border-b border-[#E5E7EB] px-4 py-3.5">
        <Link to="/dashboard" className="block text-[16px] font-semibold text-[#111827]">
          TaskFlow
        </Link>
        {company?.legalName && (
          <p className="mt-0.5 truncate text-xs text-[#6B7280]">{company.legalName}</p>
        )}
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3" aria-label="Workspace navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block border-l-2 px-3 py-1.5 text-[13px] ${
                isActive
                  ? "border-[#2563EB] font-semibold text-[#111827]"
                  : "border-transparent font-normal text-[#6B7280] hover:text-[#111827]"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      {user && (
        <div className="shrink-0 border-t border-[#E5E7EB] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#FAFAFA] text-[11px] font-medium text-[#111827]">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-[#111827]">{user.name}</p>
              <p className="truncate text-[11px] text-[#6B7280]">{user.role.replace("_", " ")}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2.5 text-xs text-[#6B7280] hover:text-[#111827] hover:underline"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#FAFAFA] text-[#111827]">
      <aside className="hidden h-dvh w-[240px] shrink-0 border-r border-[#E5E7EB] bg-white md:block">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="h-dvh w-[240px] border-r border-[#E5E7EB] bg-white">{sidebar}</div>
          <button
            type="button"
            className="flex-1 bg-black/25"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          />
        </div>
      )}

      <div className="flex h-dvh min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-[#E5E7EB] bg-white px-4 lg:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded border border-[#E5E7EB] p-1 text-[#111827] md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h2 className="text-[15px] font-semibold text-[#111827]">{getPageTitle(pathname)}</h2>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/notifications"
              className="text-xs text-[#6B7280] hover:text-[#111827]"
            >
              Notifications{unreadCount > 0 ? ` (${unreadCount})` : ""}
            </Link>
            {canCreateTask(user?.role) && (
              <Link to="/tasks/create" className="tf-btn-primary px-3">
                New Task
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
