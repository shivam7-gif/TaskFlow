import bcrypt from "bcryptjs";
import { Router } from "express";
import { prisma } from "../../config/db.js";
import { requireAuth } from "../../middlewares/auth.middlewares.js";
import { ApiError } from "../../utils/ApiError.js";

const router = Router();
router.use(requireAuth);

router.patch("/profile", async (req, res, next) => {
  try {
    const { name, department } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name?.trim() ? { name: name.trim() } : {}),
        ...(department !== undefined ? { department: department?.trim() || null } : {}),
      },
      select: { id: true, name: true, email: true, role: true, department: true },
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.post("/security/password", async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      throw new ApiError(400, "Current password and new password (min 8 chars) are required.");
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) throw new ApiError(404, "User not found.");

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) throw new ApiError(400, "Current password is incorrect.");

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    res.json({ message: "Password updated." });
  } catch (err) {
    next(err);
  }
});

export default router;
