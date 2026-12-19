import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../.env.local") });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 5000,
  DATABASE_URL: process.env.DATABASE_URL || "",
  DATABASE_URL_UNPOOLED: process.env.DATABASE_URL_UNPOOLED || "",
  JWT_SECRET: process.env.JWT_SECRET || "dev_jwt_secret",
  SANDBOX_API_KEY: process.env.SANDBOX_API_KEY || "",
  SANDBOX_API_SECRET: process.env.SANDBOX_API_SECRET || "",
  SANDBOX_BASE_URL:
    process.env.SANDBOX_API_KEY?.startsWith("key_live_")
      ? "https://api.sandbox.co.in"
      : process.env.SANDBOX_BASE_URL || "https://test-api.sandbox.co.in",
  SANDBOX_API_VERSION: process.env.SANDBOX_API_VERSION || "1.0.0",
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  COOKIE_SAME_SITE: process.env.COOKIE_SAME_SITE || "lax",
  SMTP_HOST: process.env.SMTP_HOST || "",
  SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
  SMTP_SECURE: process.env.SMTP_SECURE === "true",
  SMTP_USER: process.env.SMTP_USER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",
  SMTP_FROM: process.env.SMTP_FROM || process.env.SMTP_USER || "no-reply@taskflow.local",
};
