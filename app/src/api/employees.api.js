import api from "./axios";

export const employeesApi = {
  list: (params) => api.get("/employees", { params }),
  invite: (payload) => api.post("/employees/invite", payload),
  update: (id, payload) => api.patch(`/employees/${id}`, payload),
  deactivate: (id) => api.patch(`/employees/${id}`, { isActive: false }),
};
