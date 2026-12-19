import api from "./axios";

export const authApi = {
  me: () => api.get("/auth/me"),
  login: (payload) => api.post("/auth/login", payload),
  logout: () => api.post("/auth/logout"),
  registerCompany: (payload) => api.post("/auth/register-company", payload),
  acceptInvite: (payload) => api.post("/auth/accept-invite", payload),
  requestReset: (email) => api.post("/auth/password-reset/request", { email }),
  confirmReset: (payload) => api.post("/auth/password-reset/confirm", payload),
};
