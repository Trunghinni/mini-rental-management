import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth";
import * as controller from "./payments.controller";

const router = Router();

// Tạo URL thanh toán VNPay (cần đăng nhập — Owner hoặc Tenant)
router.post("/vnpay/create", requireAuth, controller.createPaymentUrl);

// Callback từ VNPay sau khi người dùng thanh toán (không cần auth — VNPay redirect browser)
router.get("/vnpay/return", controller.vnpayReturn);

// IPN từ VNPay server (không cần auth — gọi từ server VNPay)
router.get("/vnpay/ipn", controller.vnpayIpn);

export default router;
