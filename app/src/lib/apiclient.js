import axios from "axios";

const rawUrl = import.meta.env.VITE_API_URL || "";

export const apiClient = axios.create({
    baseURL: rawUrl ? `${rawUrl.replace(/\/$/, "")}/api/v1` : "/api/v1",
    withCredentials: true,
    timeout: 20000,
    headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.response.use(
    (res) => res,
    (error) => {
        const status = error?.response?.status ?? 0;
        const data = error?.response?.data || {};
        const normalized = {
            status,
            code: data.code,
            message:
                data.message ||
                (status === 0
                    ? "Network error. Check your connection or backend availability."
                    : status === 401
                        ? "Session expired. Please sign in again."
                        : status === 403
                            ? "You do not have permission for this action."
                            : status === 404
                                ? "Requested resource was not found."
                                : status === 422
                                    ? "Validation failed. Please review your inputs."
                                    : "Unexpected server error."),
            fieldErrors: data.errors,
        };

        if (status === 401) {
            window.dispatchEvent(new CustomEvent("taskflow:unauthorized"));
        }
        return Promise.reject(normalized);
    }
);
