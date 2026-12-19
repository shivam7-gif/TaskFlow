import { Router } from "express";
import { authController } from "./auth.controller.js";
import { requireAuth } from "../../middlewares/auth.middlewares.js";

const router = Router();

router.get("/me", requireAuth, authController.me);
router.post("/login", authController.login);
router.post("/register", authController.register);
router.post("/logout", requireAuth, authController.logout);
router.post("/register-company", authController.registerCompany);
router.post("/accept-invite", authController.acceptInvite);
router.post("/password-reset/request", authController.requestReset);
router.post("/password-reset/confirm", authController.confirmReset);

export default router;
