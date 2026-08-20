import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth";
import { requireRole } from "../../middleware/requireRole";
import * as invoicesController from "./invoices.controller";

const router = Router();
router.use(requireAuth, requireRole("OWNER", "STAFF"));

router.get("/", invoicesController.list);
router.get("/:id", invoicesController.detail);
router.post("/", invoicesController.create);
router.post("/bulk", invoicesController.bulkCreate);
router.post("/:id/pay", invoicesController.markAsPaid);

export default router;
