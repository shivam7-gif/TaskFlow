import { apiClient } from "../lib/apiclient";

export const authService = {
  async me() {
    const { data } = await apiClient.get("/auth/me");
    return data;
  },
  async login(payload) {
    const { data } = await apiClient.post("/auth/login", payload);
    return data;
  },
  async register(payload) {
    const { data } = await apiClient.post("/auth/register", payload);
    return data;
  },
  async logout() {
    const { data } = await apiClient.post("/auth/logout");
    return data;
  },
  async registerCompany(payload) {
    const { data } = await apiClient.post("/auth/register-company", payload);
    return data;
  },
  async acceptInvite(payload) {
    const { data } = await apiClient.post("/auth/accept-invite", payload);
    return data;
  },
  async requestReset(email) {
    const { data } = await apiClient.post("/auth/password-reset/request", { email });
    return data;
  },
  async confirmReset(payload) {
    const { data } = await apiClient.post("/auth/password-reset/confirm", payload);
    return data;
  },
};
