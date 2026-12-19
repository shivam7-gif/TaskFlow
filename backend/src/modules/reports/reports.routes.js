import { Router } from "express";
import { prisma } from "../../config/db.js";
import { requireAuth } from "../../middlewares/auth.middlewares.js";

const router = Router();
router.use(requireAuth);

router.get("/dashboard", async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const userId = req.user.id;
    const now = new Date();

    const tasks = await prisma.task.findMany({
      where: { companyId },
      include: { assignee: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });

    const total = tasks.length;
    const assignedToMe = tasks.filter((t) => t.assigneeId === userId).length;
    const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;
    const completed = tasks.filter((t) => t.status === "COMPLETED").length;
    const overdue = tasks.filter(
      (t) => t.dueDate && t.status !== "COMPLETED" && new Date(t.dueDate) < now
    ).length;

    const statusCounts = { TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, COMPLETED: 0 };
    const workloadMap = new Map();

    for (const t of tasks) {
      if (statusCounts[t.status] !== undefined) statusCounts[t.status] += 1;
      const name = t.assignee?.name || "Unassigned";
      workloadMap.set(name, (workloadMap.get(name) || 0) + 1);
    }

    const statusDistribution = Object.entries(statusCounts)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));

    const workload = Array.from(workloadMap.entries()).map(([name, count]) => ({
      name,
      tasks: count,
    }));

    const recentTasks = tasks.slice(0, 5).map((t) => ({
      id: t.id,
      title: t.title,
      status: t.status,
      priority: t.priority,
      dueDate: t.dueDate,
      assigneeName: t.assignee?.name || null,
    }));

    res.json({
      kpis: { total, assignedToMe, inProgress, completed, overdue },
      statusDistribution,
      workload,
      recentTasks,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/summary", async (req, res, next) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { companyId: req.user.companyId },
      include: { assignee: { select: { department: true } } },
    });
    const now = new Date();
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "COMPLETED").length;
    const overdueCount = tasks.filter(
      (t) => t.dueDate && t.status !== "COMPLETED" && new Date(t.dueDate) < now
    ).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const deptMap = new Map();
    for (const t of tasks) {
      const deptName = t.assignee?.department || "General";
      if (!deptMap.has(deptName)) deptMap.set(deptName, { name: deptName, completed: 0 });
      if (t.status === "COMPLETED") {
        deptMap.get(deptName).completed += 1;
      }
    }

    res.json({
      total,
      completionRate,
      overdueCount,
      departments: Array.from(deptMap.values()),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
