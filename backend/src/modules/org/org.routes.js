import { Router } from "express";
import { prisma } from "../../config/db.js";
import { requireAuth, requireRole } from "../../middlewares/auth.middlewares.js";
import { ApiError } from "../../utils/ApiError.js";

export const departmentsRouter = Router();
departmentsRouter.use(requireAuth);

departmentsRouter.get("/", async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      where: { companyId: req.user.companyId, isActive: true },
      select: { id: true, name: true, department: true, role: true },
    });
    const tasks = await prisma.task.findMany({
      where: { companyId: req.user.companyId },
      select: { assigneeId: true, status: true },
    });

    const deptMap = new Map();
    for (const u of users) {
      const name = u.department || "General";
      if (!deptMap.has(name)) {
        deptMap.set(name, {
          id: encodeURIComponent(name),
          name,
          headName: u.role === "ADMIN" || u.role === "MANAGER" ? u.name : null,
          memberIds: new Set(),
        });
      }
      const entry = deptMap.get(name);
      entry.memberIds.add(u.id);
      if (!entry.headName && (u.role === "ADMIN" || u.role === "MANAGER")) {
        entry.headName = u.name;
      }
    }

    const items = Array.from(deptMap.values()).map((d) => {
      const deptTasks = tasks.filter((t) => d.memberIds.has(t.assigneeId));
      return {
        id: d.id,
        name: d.name,
        headName: d.headName || "Unassigned",
        memberCount: d.memberIds.size,
        activeTasks: deptTasks.filter((t) => t.status !== "COMPLETED").length,
        completedTasks: deptTasks.filter((t) => t.status === "COMPLETED").length,
      };
    });

    res.json({ items });
  } catch (err) {
    next(err);
  }
});

departmentsRouter.post("/", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const name = req.body?.name?.trim();
    if (!name) throw new ApiError(400, "Department name is required.");

    if (req.body.headId) {
      await prisma.user.updateMany({
        where: { id: req.body.headId, companyId: req.user.companyId },
        data: { department: name },
      });
    }

    res.status(201).json({ id: encodeURIComponent(name), name });
  } catch (err) {
    next(err);
  }
});

departmentsRouter.get("/:departmentId", async (req, res, next) => {
  try {
    const name = decodeURIComponent(req.params.departmentId);
    const members = await prisma.user.findMany({
      where: { companyId: req.user.companyId, department: name },
      select: { id: true, name: true, email: true, role: true },
    });
    res.json({ department: { id: req.params.departmentId, name, members } });
  } catch (err) {
    next(err);
  }
});

export const hierarchyRouter = Router();
hierarchyRouter.use(requireAuth);

hierarchyRouter.get("/", async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      where: { companyId: req.user.companyId, isActive: true },
      select: { id: true, name: true, role: true, department: true, managerId: true },
      orderBy: { name: "asc" },
    });

    const nodeMap = new Map(
      users.map((u) => [
        u.id,
        {
          id: u.id,
          name: u.name,
          role: u.role,
          departmentName: u.department || "General",
          managerId: u.managerId,
          reports: [],
        },
      ])
    );

    const roots = [];
    for (const node of nodeMap.values()) {
      if (node.managerId && nodeMap.has(node.managerId)) {
        nodeMap.get(node.managerId).reports.push(node);
      } else {
        roots.push(node);
      }
    }

    res.json({ roots });
  } catch (err) {
    next(err);
  }
});

hierarchyRouter.patch("/:employeeId/manager", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const existing = await prisma.user.findFirst({
      where: { id: req.params.employeeId, companyId: req.user.companyId },
    });
    if (!existing) throw new ApiError(404, "Employee not found.");

    const updated = await prisma.user.update({
      where: { id: existing.id },
      data: { managerId: req.body.managerId || null },
    });
    res.json({ employee: updated });
  } catch (err) {
    next(err);
  }
});

export const notificationsRouter = Router();
notificationsRouter.use(requireAuth);

notificationsRouter.get("/", async (req, res, next) => {
  try {
    const rows = await prisma.notification.findMany({
      where: { companyId: req.user.companyId, recipientId: req.user.id },
      orderBy: { createdAt: "desc" },
    });
    const items = rows.map((n) => ({ ...n, read: n.isRead }));
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

departmentsRouter.post("/", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const name = req.body?.name?.trim();
    if (!name) throw new ApiError(400, "Department name is required.");

    if (req.body.headId) {
      await prisma.user.updateMany({
        where: { id: req.body.headId, companyId: req.user.companyId },
        data: { department: name },
      });
    }

    res.status(201).json({ id: encodeURIComponent(name), name });
  } catch (err) {
    next(err);
  }
});

departmentsRouter.get("/:departmentId", async (req, res, next) => {
  try {
    const name = decodeURIComponent(req.params.departmentId);
    const members = await prisma.user.findMany({
      where: { companyId: req.user.companyId, department: name },
      select: { id: true, name: true, email: true, role: true },
    });
    res.json({ department: { id: req.params.departmentId, name, members } });
  } catch (err) {
    next(err);
  }
});

notificationsRouter.patch("/:notificationId/read", async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: {
        id: req.params.notificationId,
        companyId: req.user.companyId,
        recipientId: req.user.id,
      },
      data: { isRead: true },
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

notificationsRouter.post("/read-all", async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { companyId: req.user.companyId, recipientId: req.user.id, isRead: false },
      data: { isRead: true },
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
