import { Router } from "express";
import { register, login, getMe, updateMe, changePassword } from "./auth.controller";
import { requireAuth } from "../../middleware/requireAuth";

const router = Router();
router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, getMe);
router.put("/me", requireAuth, updateMe);
router.post("/me/change-password", requireAuth, changePassword);

export default router;
