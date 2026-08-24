import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth";
import { requireRole } from "../../middleware/requireRole";
import * as settingsController from "./settings.controller";

const router = Router();
router.use(requireAuth, requireRole("OWNER"));

router.get("/", settingsController.list);
router.post("/bulk", settingsController.bulkUpsert);
router.get("/:key", settingsController.getByKey);
router.put("/:key", settingsController.upsert);
router.post("/", settingsController.upsert);

export default router;
