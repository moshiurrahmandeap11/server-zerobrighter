import { Router } from "express";
import { checkAdminAuth } from "../../middleware/checkAdminAuth";
import { uploadMiddleware } from "../../utils/multer";
import { uploadController } from "./upload.controller";

const router = Router();

router.post(
  "/",
  checkAdminAuth,
  uploadMiddleware.single("file"),
  uploadController.uploadFile
);

router.get("/", checkAdminAuth, uploadController.getAssets);

router.delete("/:id", checkAdminAuth, uploadController.deleteAsset);

export const uploadRoutes = router;
