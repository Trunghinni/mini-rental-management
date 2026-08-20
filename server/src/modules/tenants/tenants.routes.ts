import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth";
import { requireRole } from "../../middleware/requireRole";
import * as tenantsController from "./tenants.controller";

const router = Router();
router.use(requireAuth, requireRole("OWNER", "STAFF"));
router.get("/", tenantsController.list);
router.get("/:id", tenantsController.detail);
router.post("/", tenantsController.create);
router.put("/:id", tenantsController.update);
router.delete("/:id", tenantsController.remove);
export default router;
