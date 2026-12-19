import axios from "axios";

export const GSTIN_REGEX = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

const rawUrl = import.meta.env.VITE_API_URL || "";
const rootApiBase = rawUrl ? `${rawUrl.replace(/\/$/, "")}/api` : "/api";

export const gstService = {
  async lookupGstin(gstin) {
    try {
      const { data } = await axios.post(
        `${rootApiBase}/gstin-lookup`,
        { gstin },
        { timeout: 20000, headers: { "Content-Type": "application/json" } }
      );
      return data;
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        "Unable to fetch GSTIN details. Check backend connection.";
      throw new Error(message, { cause: err });
    }
  },
};
