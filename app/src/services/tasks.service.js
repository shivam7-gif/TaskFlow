import { apiClient } from "../lib/apiclient";

export const tasksService = {
  async list(params = {}) {
    const { data } = await apiClient.get("/tasks", { params });
    return data;
  },
  async myTasks(params = {}) {
    const { data } = await apiClient.get("/tasks/my", { params });
    return data;
  },
  async getById(taskId) {
    const { data } = await apiClient.get(`/tasks/${taskId}`);
    return data;
  },
  async create(payload) {
    const { data } = await apiClient.post("/tasks", payload);
    return data;
  },
  async update(taskId, payload) {
    const { data } = await apiClient.patch(`/tasks/${taskId}`, payload);
    return data;
  },
  async assignees() {
    const { data } = await apiClient.get("/tasks/assignees");
    return data;
  },
  async addComment(taskId, body) {
    const { data } = await apiClient.post(`/tasks/${taskId}/comments`, { body });
    return data;
  },
};
