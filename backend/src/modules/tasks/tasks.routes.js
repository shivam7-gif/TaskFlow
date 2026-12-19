import { Router } from "express";
import { prisma } from "../../config/db.js";
import { requireAuth, requireRole } from "../../middlewares/auth.middlewares.js";
import { ApiError } from "../../utils/ApiError.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize) || 10));
    const where = { companyId: req.user.companyId };

    if (req.query.status) where.status = req.query.status;
    if (req.query.priority) where.priority = req.query.priority;
    if (req.query.search) {
      where.title = { contains: String(req.query.search), mode: "insensitive" };
    }

    const [total, rows] = await Promise.all([
      prisma.task.count({ where }),
      prisma.task.findMany({
        where,
        include: { assignee: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    const items = rows.map((t) => ({
      ...t,
      assigneeName: t.assignee?.name || null,
    }));

    res.json({ items, tasks: items, total, page, pageSize });
  } catch (err) {
    next(err);
  }
});

router.get("/my", async (req, res, next) => {
  try {
    const rows = await prisma.task.findMany({
      where: { companyId: req.user.companyId, assigneeId: req.user.id },
      include: { assignee: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });
    const items = rows.map((t) => ({ ...t, assigneeName: t.assignee?.name || null }));
    res.json({ items, total: items.length, page: 1, pageSize: items.length || 10 });
  } catch (err) {
    next(err);
  }
});

router.get("/assignees", async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      where: { companyId: req.user.companyId, isActive: true },
      select: { id: true, name: true, email: true, role: true },
      orderBy: { name: "asc" },
    });
    res.json(users);
  } catch (err) {
    next(err);
  }
});

router.get("/:taskId", async (req, res, next) => {
  try {
    const task = await prisma.task.findFirst({
      where: { id: req.params.taskId, companyId: req.user.companyId },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        creator: { select: { id: true, name: true, email: true } },
        comments: {
          include: { author: { select: { id: true, name: true } } },
          orderBy: { createdAt: "asc" },
        },
        activities: {
          include: { actor: { select: { id: true, name: true } } },
          orderBy: { timestamp: "desc" },
        },
      },
    });
    if (!task) throw new ApiError(404, "Task not found.");
    res.json({
      task: {
        ...task,
        assigneeName: task.assignee?.name || null,
        createdByName: task.creator?.name || null,
        canEdit: ["ADMIN", "MANAGER", "TEAM_LEAD"].includes(req.user.role) || task.creatorId === req.user.id,
        comments: task.comments.map((c) => ({
          ...c,
          authorName: c.author?.name || "User",
          body: c.content,
        })),
        activities: task.activities.map((a) => ({
          ...a,
          summary: `${a.actor?.name || "User"}: ${a.actionType}`,
          createdAt: a.timestamp,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/", requireRole("ADMIN", "MANAGER", "TEAM_LEAD"), async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, assigneeId } = req.body;
    if (!title?.trim()) throw new ApiError(400, "Task title is required.");

    const task = await prisma.task.create({
      data: {
        companyId: req.user.companyId,
        title: title.trim(),
        description: description?.trim() || null,
        priority: priority || "MEDIUM",
        dueDate: dueDate ? new Date(dueDate) : null,
        creatorId: req.user.id,
        assigneeId: assigneeId || req.user.id,
      },
    });
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
});

router.patch("/:taskId", async (req, res, next) => {
  try {
    const existing = await prisma.task.findFirst({
      where: { id: req.params.taskId, companyId: req.user.companyId },
    });
    if (!existing) throw new ApiError(404, "Task not found.");

    const { status, priority, title, description, dueDate } = req.body;
    const task = await prisma.task.update({
      where: { id: existing.id },
      data: {
        ...(status ? { status, completedAt: status === "COMPLETED" ? new Date() : null } : {}),
        ...(priority ? { priority } : {}),
        ...(title ? { title: title.trim() } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate) : null } : {}),
      },
    });
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

router.post("/:taskId/comments", async (req, res, next) => {
  try {
    const content = (req.body.body || req.body.content || "").trim();
    if (!content) throw new ApiError(400, "Comment cannot be empty.");

    const existing = await prisma.task.findFirst({
      where: { id: req.params.taskId, companyId: req.user.companyId },
    });
    if (!existing) throw new ApiError(404, "Task not found.");

    const comment = await prisma.comment.create({
      data: {
        taskId: existing.id,
        authorId: req.user.id,
        content,
      },
      include: { author: { select: { id: true, name: true } } },
    });
    res.status(201).json({ comment });
  } catch (err) {
    next(err);
  }
});

export default router;
