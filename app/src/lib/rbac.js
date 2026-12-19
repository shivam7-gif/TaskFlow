export const WORKSPACE_NAV = [
    { label: "Dashboard", to: "/dashboard", roles: ["ADMIN", "MANAGER", "TEAM_LEAD", "EMPLOYEE"] },
    { label: "Tasks", to: "/tasks", roles: ["ADMIN", "MANAGER", "TEAM_LEAD"] },
    { label: "My Tasks", to: "/my-tasks", roles: ["ADMIN", "MANAGER", "TEAM_LEAD", "EMPLOYEE"] },
    { label: "Employees", to: "/employees", roles: ["ADMIN", "MANAGER", "TEAM_LEAD"] },
    { label: "Departments", to: "/departments", roles: ["ADMIN", "MANAGER"] },
    { label: "Hierarchy", to: "/hierarchy", roles: ["ADMIN", "MANAGER", "TEAM_LEAD"] },
    { label: "Reports", to: "/reports", roles: ["ADMIN", "MANAGER", "TEAM_LEAD"] },
    { label: "Notifications", to: "/notifications", roles: ["ADMIN", "MANAGER", "TEAM_LEAD", "EMPLOYEE"] },
    { label: "Settings", to: "/settings", roles: ["ADMIN", "MANAGER", "TEAM_LEAD", "EMPLOYEE"] },
];

export const canCreateTask = (role) =>
    role === "ADMIN" || role === "MANAGER" || role === "TEAM_LEAD";
