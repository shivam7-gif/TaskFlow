import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./src/config/env.js";
import { prisma } from "./src/config/db.js";
import authRoutes from "./src/modules/auth/auth.routes.js";
import gstRoutes from "./src/modules/gst/gst.routes.js";
import tasksRoutes from "./src/modules/tasks/tasks.routes.js";
import employeesRoutes from "./src/modules/employees/employees.routes.js";
import reportsRoutes from "./src/modules/reports/reports.routes.js";
import {
  departmentsRouter,
  hierarchyRouter,
  notificationsRouter,
} from "./src/modules/org/org.routes.js";
import settingsRoutes from "./src/modules/settings/settings.routes.js";
import { errorHandler } from "./src/middlewares/error.middleware.js";

const app = express();

const allowedOrigins = env.CLIENT_URL.split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.json({ ok: true, service: "taskflow-backend" });
});

app.get("/api/v1/health", async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, db: "connected" });
  } catch (err) {
    next(err);
  }
});

app.use("/api", gstRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/tasks", tasksRoutes);
app.use("/api/v1/employees", employeesRoutes);
app.use("/api/v1/reports", reportsRoutes);
app.use("/api/v1/departments", departmentsRouter);
app.use("/api/v1/hierarchy", hierarchyRouter);
app.use("/api/v1/notifications", notificationsRouter);
app.use("/api/v1/settings", settingsRoutes);

app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`Server listening on port ${env.PORT}`);
});
