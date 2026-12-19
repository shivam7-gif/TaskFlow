import { apiClient } from "../lib/apiclient";

export const settingsService = {
  async updateProfile(payload) {
    const { data } = await apiClient.patch("/settings/profile", payload);
    return data;
  },
  async changePassword(payload) {
    const { data } = await apiClient.post("/settings/security/password", payload);
    return data;
  },
};
