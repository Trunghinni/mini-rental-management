import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth";
import { requireRole } from "../../middleware/requireRole";
import * as contractsController from "./contracts.controller";

const router = Router();
router.use(requireAuth, requireRole("OWNER", "STAFF"));
router.get("/", contractsController.list);
router.get("/:id", contractsController.detail);
router.post("/", contractsController.create);
router.put("/:id", contractsController.update);
router.post("/:id/terminate", contractsController.terminate);
export default router;
