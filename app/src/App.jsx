import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import WorkspaceLayout from "./Components/layout/WorkspaceLayout";
import PublicLayout from "./layouts/PublicLayout";
import LandingPage from "./pages/public/LandingPage";
import LoginPage from "./pages/Login";
import RegisterPage from "./pages/public/RegisterPage";
import ForgotPasswordPage from "./pages/ForgetPasswordPage";
import InviteAcceptPage from "./pages/AcceptInvitepage";
import DashboardPage from "./pages/workspace/DashboardPage";
import TasksPage from "./pages/workspace/TasksPage";
import TaskCreatePage from "./pages/workspace/TaskCreatePage";
import TaskDetailPage from "./pages/workspace/TaskDetailPage";
import TaskEditPage from "./pages/workspace/TaskEditPage";
import MyTasksPage from "./pages/workspace/MyTasksPage";
import EmployeesPage from "./pages/workspace/EmployeesPage";
import EmployeeAddPage from "./pages/workspace/EmployeeAddPage";
import EmployeeProfilePage from "./pages/workspace/EmployeeProfilePage";
import EmployeeEditPage from "./pages/workspace/EmployeeEditPage";
import DepartmentsPage from "./pages/workspace/DepartmentsPage";
import DepartmentCreatePage from "./pages/workspace/DepartmentCreatePage";
import DepartmentDetailPage from "./pages/workspace/DepartmentDetailPage";
import HierarchyPage from "./pages/workspace/HierarchyPage";
import ReportsPage from "./pages/workspace/ReportsPage";
import NotificationsPage from "./pages/workspace/NotificationsPage";
import SettingsIndexPage from "./pages/workspace/settings/SettingsIndexPage";
import ProfileSettingsPage from "./pages/workspace/settings/ProfileSettingsPage";
import CompanySettingsPage from "./pages/workspace/settings/CompanySettingsPage";
import RolesSettingsPage from "./pages/workspace/settings/RolesSettingsPage";
import SecuritySettingsPage from "./pages/workspace/settings/SecuritySettingsPage";
import { authService } from "./services/auth.service";
import { useAuthStore } from "./store/authStore";

function ProtectedRoute({ children }) {
  const { user, loadingSession } = useAuthStore();
  if (loadingSession) return <div className="p-8 text-sm text-slate-500">Loading workspace...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function PublicOnlyRoute({ children }) {
  const { user, loadingSession } = useAuthStore();
  if (loadingSession) return <div className="p-8 text-sm text-slate-500">Loading workspace...</div>;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

function RoleRoute({ allowedRoles, children }) {
  const user = useAuthStore((s) => s.user);
  if (!user || !allowedRoles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  const { setSession, clearSession, setLoadingSession } = useAuthStore();

  useEffect(() => {
    authService
      .me()
      .then((data) => setSession(data))
      .catch(() => clearSession())
      .finally(() => setLoadingSession(false));

    const onUnauthorized = () => clearSession();
    window.addEventListener("taskflow:unauthorized", onUnauthorized);
    return () => window.removeEventListener("taskflow:unauthorized", onUnauthorized);
  }, [setSession, clearSession, setLoadingSession]);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
          </Route>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <RegisterPage />
              </PublicOnlyRoute>
            }
          />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ForgotPasswordPage />} />
          <Route path="/invite/:token" element={<InviteAcceptPage />} />

          <Route
            element={
              <ProtectedRoute>
                <WorkspaceLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/tasks/create" element={<TaskCreatePage />} />
            <Route path="/tasks/:taskId" element={<TaskDetailPage />} />
            <Route path="/tasks/:taskId/edit" element={<TaskEditPage />} />
            <Route path="/my-tasks" element={<MyTasksPage />} />

            <Route
              path="/employees"
              element={
                <RoleRoute allowedRoles={["ADMIN", "MANAGER", "TEAM_LEAD"]}>
                  <EmployeesPage />
                </RoleRoute>
              }
            />
            <Route
              path="/employees/add"
              element={
                <RoleRoute allowedRoles={["ADMIN"]}>
                  <EmployeeAddPage />
                </RoleRoute>
              }
            />
            <Route path="/employees/:employeeId" element={<EmployeeProfilePage />} />
            <Route
              path="/employees/:employeeId/edit"
              element={
                <RoleRoute allowedRoles={["ADMIN"]}>
                  <EmployeeEditPage />
                </RoleRoute>
              }
            />

            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/departments/create" element={<DepartmentCreatePage />} />
            <Route path="/departments/:departmentId" element={<DepartmentDetailPage />} />
            <Route path="/hierarchy" element={<HierarchyPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />

            <Route path="/settings" element={<SettingsIndexPage />} />
            <Route path="/settings/profile" element={<ProfileSettingsPage />} />
            <Route path="/settings/company" element={<CompanySettingsPage />} />
            <Route path="/settings/roles" element={<RolesSettingsPage />} />
            <Route path="/settings/security" element={<SecuritySettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
