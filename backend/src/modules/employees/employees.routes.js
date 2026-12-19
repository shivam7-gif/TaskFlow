import crypto from "crypto";
import { Router } from "express";
import { prisma } from "../../config/db.js";
import { env } from "../../config/env.js";
import { requireAuth, requireRole } from "../../middlewares/auth.middlewares.js";
import { ApiError } from "../../utils/ApiError.js";
import { sendInviteEmail } from "../../utils/mailer.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const where = { companyId: req.user.companyId };
    if (req.query.activeOnly === "true") where.isActive = true;
    if (req.query.search) {
      where.OR = [
        { name: { contains: String(req.query.search), mode: "insensitive" } },
        { email: { contains: String(req.query.search), mode: "insensitive" } },
      ];
    }

    const rows = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        isActive: true,
        manager: { select: { id: true, name: true } },
      },
      orderBy: { name: "asc" },
    });

    const items = rows.map((u) => ({
      ...u,
      departmentName: u.department,
      managerName: u.manager?.name || null,
    }));

    res.json({ items, employees: items });
  } catch (err) {
    next(err);
  }
});

router.get("/:employeeId", async (req, res, next) => {
  try {
    const employee = await prisma.user.findFirst({
      where: { id: req.params.employeeId, companyId: req.user.companyId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        isActive: true,
        manager: { select: { id: true, name: true } },
      },
    });
    if (!employee) throw new ApiError(404, "Employee not found.");
    res.json({ employee });
  } catch (err) {
    next(err);
  }
});

router.post("/invite", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const { email, role, managerId, department, departmentId } = req.body;
    if (!email?.trim()) throw new ApiError(400, "Email is required.");

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existingUser) throw new ApiError(409, "A user with this email already exists.");

    const resolvedDepartment =
      department?.trim() || (departmentId ? decodeURIComponent(departmentId) : null);

    const rawToken = crypto.randomBytes(24).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

    const [company, invitation] = await Promise.all([
      prisma.company.findUnique({
        where: { id: req.user.companyId },
        select: { legalName: true },
      }),
      prisma.invitation.create({
        data: {
          companyId: req.user.companyId,
          email: normalizedEmail,
          role: role || "EMPLOYEE",
          managerId: managerId || null,
          department: resolvedDepartment,
          tokenHash,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      }),
    ]);

    const inviteUrl = `${env.CLIENT_URL.replace(/\/$/, "")}/invite/${rawToken}`;
    const emailSent = await sendInviteEmail({
      to: normalizedEmail,
      role: invitation.role,
      companyName: company?.legalName || "TaskFlow Workspace",
      inviteUrl,
    });

    res.status(201).json({
      invitationId: invitation.id,
      emailSent,
      ...(emailSent ? {} : { inviteUrl }),
    });
  } catch (err) {
    next(err);
  }
});

router.patch("/:employeeId", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const existing = await prisma.user.findFirst({
      where: { id: req.params.employeeId, companyId: req.user.companyId },
    });
    if (!existing) throw new ApiError(404, "Employee not found.");

    const { role, department, managerId } = req.body;
    const employee = await prisma.user.update({
      where: { id: existing.id },
      data: {
        ...(role ? { role } : {}),
        ...(department !== undefined ? { department } : {}),
        ...(managerId !== undefined ? { managerId } : {}),
      },
    });
    res.json({ employee });
  } catch (err) {
    next(err);
  }
});

router.post("/:employeeId/deactivate", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const existing = await prisma.user.findFirst({
      where: { id: req.params.employeeId, companyId: req.user.companyId },
    });
    if (!existing) throw new ApiError(404, "Employee not found.");

    await prisma.user.update({
      where: { id: existing.id },
      data: { isActive: false },
    });
    res.json({ message: "Employee deactivated." });
  } catch (err) {
    next(err);
  }
});

export default router;
