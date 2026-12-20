import { Router } from "express";
import { prisma } from "../../config/db.js";
import { requireAuth, requireRole } from "../../middlewares/auth.middlewares.js";
import { ApiError } from "../../utils/ApiError.js";

export const departmentsRouter = Router();
departmentsRouter.use(requireAuth);

departmentsRouter.get("/", async (req, res, next) => {
  try {
    const [savedDepartments, users, tasks] = await Promise.all([
      prisma.department.findMany({
        where: { companyId: req.user.companyId },
        orderBy: { name: "asc" },
      }),
      prisma.user.findMany({
        where: { companyId: req.user.companyId, isActive: true },
        select: { id: true, name: true, department: true, role: true },
      }),
      prisma.task.findMany({
        where: { companyId: req.user.companyId },
        select: { assigneeId: true, status: true },
      }),
    ]);

    const userById = new Map(users.map((u) => [u.id, u]));
    const deptMap = new Map();

    for (const d of savedDepartments) {
      const headUser = d.headId ? userById.get(d.headId) : null;
      deptMap.set(d.name, {
        id: encodeURIComponent(d.name),
        name: d.name,
        description: d.description || null,
        headName: headUser?.name || null,
        memberIds: new Set(),
      });
    }

    for (const u of users) {
      const name = u.department || "General";
      if (!deptMap.has(name)) {
        deptMap.set(name, {
          id: encodeURIComponent(name),
          name,
          description: null,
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
        description: d.description,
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

    const existing = await prisma.department.findFirst({
      where: {
        companyId: req.user.companyId,
        name: { equals: name, mode: "insensitive" },
      },
    });
    if (existing) throw new ApiError(409, "A department with this name already exists.");

    const headId = req.body?.headId?.trim() || null;
    if (headId) {
      const headUser = await prisma.user.findFirst({
        where: { id: headId, companyId: req.user.companyId },
        select: { id: true },
      });
      if (!headUser) throw new ApiError(404, "Selected department head was not found.");

      await prisma.user.update({
        where: { id: headId },
        data: { department: name },
      });
    }

    const created = await prisma.department.create({
      data: {
        companyId: req.user.companyId,
        name,
        description: req.body?.description?.trim() || null,
        headId,
      },
    });

    res.status(201).json({
      id: encodeURIComponent(created.name),
      name: created.name,
      description: created.description,
    });
  } catch (err) {
    next(err);
  }
});

departmentsRouter.get("/:departmentId", async (req, res, next) => {
  try {
    const decodedName = decodeURIComponent(req.params.departmentId);
    const saved = await prisma.department.findFirst({
      where: {
        companyId: req.user.companyId,
        OR: [{ id: req.params.departmentId }, { name: decodedName }],
      },
    });

    const deptName = saved?.name || decodedName;
    const members = await prisma.user.findMany({
      where: { companyId: req.user.companyId, isActive: true, department: deptName },
      select: { id: true, name: true, email: true, role: true },
    });

    const memberIds = members.map((m) => m.id);
    const tasks = memberIds.length
      ? await prisma.task.findMany({
          where: { companyId: req.user.companyId, assigneeId: { in: memberIds } },
          select: { status: true },
        })
      : [];

    let headName = "Unassigned";
    if (saved?.headId) {
      const head = await prisma.user.findFirst({
        where: { id: saved.headId, companyId: req.user.companyId },
        select: { name: true },
      });
      if (head) headName = head.name;
    } else {
      const fallbackHead = members.find((m) => m.role === "ADMIN" || m.role === "MANAGER");
      if (fallbackHead) headName = fallbackHead.name;
    }

    res.json({
      department: {
        id: encodeURIComponent(deptName),
        name: deptName,
        description: saved?.description || null,
        headName,
        activeTasks: tasks.filter((t) => t.status !== "COMPLETED").length,
        completedTasks: tasks.filter((t) => t.status === "COMPLETED").length,
        members,
      },
    });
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
