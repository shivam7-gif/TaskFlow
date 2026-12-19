import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";

const GSTIN_REGEX = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const GSTIN_CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

let cachedToken = null;
let tokenExpiresAt = 0;

export function isValidGstinChecksum(gstin) {
  if (!GSTIN_REGEX.test(gstin)) return false;
  let sum = 0;
  for (let i = 0; i < 14; i += 1) {
    const codePoint = GSTIN_CHARSET.indexOf(gstin[i]);
    if (codePoint === -1) return false;
    const factor = i % 2 === 0 ? 1 : 2;
    const product = codePoint * factor;
    sum += Math.floor(product / 36) + (product % 36);
  }
  const checkCodePoint = (36 - (sum % 36)) % 36;
  return GSTIN_CHARSET[checkCodePoint] === gstin[14];
}

function decodeJwtExpiryMs(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

async function fetchWithTimeout(url, options, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new ApiError(504, "Sandbox API request timed out.");
    }
    throw new ApiError(503, "Sandbox API is currently unavailable.");
  } finally {
    clearTimeout(timer);
  }
}

async function authenticateSandbox(forceRefresh = false) {
  if (!env.SANDBOX_API_KEY || !env.SANDBOX_API_SECRET) {
    throw new ApiError(
      503,
      "Sandbox API credentials are not configured. Set SANDBOX_API_KEY and SANDBOX_API_SECRET in backend/.env."
    );
  }

  if (!forceRefresh && cachedToken && Date.now() < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  const baseUrl = env.SANDBOX_BASE_URL.replace(/\/$/, "");
  const res = await fetchWithTimeout(`${baseUrl}/authenticate`, {
    method: "POST",
    headers: {
      "x-api-key": env.SANDBOX_API_KEY,
      "x-api-secret": env.SANDBOX_API_SECRET,
      "x-api-version": env.SANDBOX_API_VERSION,
      "Content-Type": "application/json",
    },
  });

  if (res.status === 401 || res.status === 403) {
    throw new ApiError(502, "Sandbox API authentication failed. Check SANDBOX_API_KEY and SANDBOX_API_SECRET.");
  }
  if (res.status === 429) {
    throw new ApiError(429, "Sandbox API rate limit exceeded during authentication. Try again shortly.");
  }
  if (!res.ok) {
    throw new ApiError(502, `Sandbox authentication failed with status ${res.status}.`);
  }

  const body = await res.json();
  const token = body?.access_token || body?.data?.access_token;
  if (!token) {
    throw new ApiError(502, "Sandbox authentication response did not include an access token.");
  }

  cachedToken = token;
  tokenExpiresAt = decodeJwtExpiryMs(token) || Date.now() + 23 * 60 * 60 * 1000;
  return cachedToken;
}

function formatAddress(pradr) {
  if (!pradr) return undefined;
  if (typeof pradr === "string") return pradr.trim() || undefined;
  const addr = pradr.addr || pradr;
  const parts = [
    addr.bnm,
    addr.bno,
    addr.flno,
    addr.st,
    addr.loc,
    addr.dst,
    addr.stcd,
    addr.pncd,
  ]
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter(Boolean);
  return parts.length ? parts.join(", ") : undefined;
}

function normalizeSandboxResponse(raw, gstin) {
  const record = raw?.data?.data || raw?.data || raw || {};
  const result = {};

  result.gstin = record.gstin || gstin;
  if (record.lgnm || record.legalName) result.legalName = record.lgnm || record.legalName;
  if (record.tradeNam || record.tradeName) result.tradeName = record.tradeNam || record.tradeName;
  if (record.sts || record.status) result.status = record.sts || record.status;
  if (record.rgdt || record.regStartDate) result.registrationDate = record.rgdt || record.regStartDate;
  if (record.dty || record.taxpayerType) result.taxpayerType = record.dty || record.taxpayerType;

  const address = formatAddress(record.pradr) || record.principalAddress;
  if (address) result.address = address;

  const businessNature =
    (Array.isArray(record.nba) && record.nba.length ? record.nba.join(", ") : null) ||
    record.pradr?.ntr ||
    record.bussNature;
  if (businessNature) result.businessNature = businessNature;

  return result;
}

export const gstService = {
  async lookupGstin(rawGstin) {
    const gstin = String(rawGstin || "").trim().toUpperCase();
    if (!GSTIN_REGEX.test(gstin)) {
      throw new ApiError(400, "Invalid GSTIN format. Expected a 15-character GSTIN.");
    }
    if (!isValidGstinChecksum(gstin)) {
      throw new ApiError(400, "Invalid GSTIN checksum. Verify the 15th check digit.");
    }

    const baseUrl = env.SANDBOX_BASE_URL.replace(/\/$/, "");
    let token = await authenticateSandbox(false);

    let res = await fetchWithTimeout(`${baseUrl}/gst/compliance/public/gstin/search`, {
      method: "POST",
      headers: {
        authorization: token,
        "x-api-key": env.SANDBOX_API_KEY,
        "x-api-version": env.SANDBOX_API_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ gstin }),
    });

    if (res.status === 401 || res.status === 403) {
      cachedToken = null;
      token = await authenticateSandbox(true);
      res = await fetchWithTimeout(`${baseUrl}/gst/compliance/public/gstin/search`, {
        method: "POST",
        headers: {
          authorization: token,
          "x-api-key": env.SANDBOX_API_KEY,
          "x-api-version": env.SANDBOX_API_VERSION,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ gstin }),
      });
    }

    if (res.status === 401 || res.status === 403) {
      throw new ApiError(502, "Sandbox API rejected credentials (401/403).");
    }
    if (res.status === 404) {
      throw new ApiError(404, "GSTIN not found.");
    }
    if (res.status === 429) {
      throw new ApiError(429, "Sandbox API rate limit exceeded. Please wait and retry.");
    }
    if (res.status >= 500) {
      throw new ApiError(502, "Sandbox GSTIN service is temporarily unavailable.");
    }

    const body = await res.json();
    if (!res.ok || body?.data?.status_cd === "0") {
      const msg = body?.message || body?.data?.error?.message || "GSTIN not found.";
      throw new ApiError(res.status === 400 ? 400 : 404, msg);
    }

    const taxpayer = normalizeSandboxResponse(body, gstin);
    if (!taxpayer.legalName) {
      throw new ApiError(404, "GSTIN not found.");
    }

    const statusLower = String(taxpayer.status || "").toLowerCase();
    if (statusLower === "cancelled" || statusLower === "suspended") {
      throw new ApiError(
        422,
        `GSTIN status is "${taxpayer.status}" and cannot be used for registration.`
      );
    }

    return taxpayer;
  },
};
