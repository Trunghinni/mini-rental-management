import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth";
import { requireRole } from "../../middleware/requireRole";
import * as tenantPortalController from "./tenant-portal.controller";

const router = Router();
router.use(requireAuth, requireRole("TENANT"));

router.get("/contract", tenantPortalController.myContract);
router.get("/invoices", tenantPortalController.myInvoices);
router.get("/invoices/:id", tenantPortalController.myInvoiceDetail);
router.post("/invoices/:id/pay", tenantPortalController.payInvoice);
router.get("/meter-readings", tenantPortalController.myMeterReadings);

export default router;
