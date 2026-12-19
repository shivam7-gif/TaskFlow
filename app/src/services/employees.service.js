import { apiClient } from "../lib/apiclient";

export const employeesService = {
  async list(params = {}) {
    const { data } = await apiClient.get("/employees", { params });
    return data;
  },
  async getById(employeeId) {
    const { data } = await apiClient.get(`/employees/${employeeId}`);
    return data;
  },
  async invite(payload) {
    const { data } = await apiClient.post("/employees/invite", payload);
    return data;
  },
  async update(employeeId, payload) {
    const { data } = await apiClient.patch(`/employees/${employeeId}`, payload);
    return data;
  },
  async deactivate(employeeId) {
    const { data } = await apiClient.post(`/employees/${employeeId}/deactivate`);
    return data;
  },
};
