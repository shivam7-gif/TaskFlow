import { Router } from "express";
import { gstController } from "./gst.controller.js";

const router = Router();

router.post("/gstin-lookup", gstController.lookup);

export default router;
