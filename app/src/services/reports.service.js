import { apiClient } from "../lib/apiclient";

export const reportsService = {
  async dashboard() {
    const { data } = await apiClient.get("/reports/dashboard");
    return data;
  },
  async summary(params = {}) {
    const { data } = await apiClient.get("/reports/summary", { params });
    return data;
  },
};
