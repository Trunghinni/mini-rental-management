import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth";
import { requireRole } from "../../middleware/requireRole";
import * as utilitiesController from "./utilities.controller";

const router = Router();
router.use(requireAuth, requireRole("OWNER", "STAFF"));
router.get("/", utilitiesController.list);
router.get("/:id", utilitiesController.detail);
router.post("/", utilitiesController.upsert);
router.post("/bulk", utilitiesController.bulk);
router.put("/:id", utilitiesController.update);
router.delete("/:id", utilitiesController.remove);
export default router;
