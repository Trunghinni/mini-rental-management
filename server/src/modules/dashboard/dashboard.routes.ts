import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth";
import { requireRole } from "../../middleware/requireRole";
import { overview } from "./dashboard.controller";
const router = Router();
router.use(requireAuth, requireRole("OWNER", "STAFF"));
router.get("/overview", overview);
export default router;
