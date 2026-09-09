import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth";
import { requireRole } from "../../middleware/requireRole";
import { uploadRoomImage } from "../../lib/upload";
import * as roomsController from "./rooms.controller";

const router = Router();
router.use(requireAuth, requireRole("OWNER", "STAFF"));

router.get("/", roomsController.list);
router.get("/:id", roomsController.detail);
router.post("/upload-image", uploadRoomImage.single("image"), roomsController.uploadImage);
router.post("/", roomsController.create);
router.put("/:id", roomsController.update);
router.delete("/:id", roomsController.remove);

export default router;
