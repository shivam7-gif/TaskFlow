import { apiClient } from "../lib/apiclient";

export const departmentsService = {
  async list(params = {}) {
    const { data } = await apiClient.get("/departments", { params });
    return data;
  },
  async getById(departmentId) {
    const { data } = await apiClient.get(`/departments/${departmentId}`);
    return data;
  },
  async create(payload) {
    const { data } = await apiClient.post("/departments", payload);
    return data;
  },
};

export const hierarchyService = {
  async tree() {
    const { data } = await apiClient.get("/hierarchy");
    return data;
  },
  async updateManager(employeeId, managerId) {
    const { data } = await apiClient.patch(`/hierarchy/${employeeId}/manager`, { managerId });
    return data;
  },
};

export const notificationsService = {
  async list() {
    const { data } = await apiClient.get("/notifications");
    return data;
  },
  async markRead(notificationId) {
    const { data } = await apiClient.patch(`/notifications/${notificationId}/read`);
    return data;
  },
  async markAllRead() {
    const { data } = await apiClient.post("/notifications/read-all");
    return data;
  },
};
