import { Router } from "express";
import { checkAdminAuth } from "../../middleware/checkAdminAuth.js";
import { validateRequest } from "../../middleware/validateRequest.js";
import { uploadMiddleware } from "../../utils/multer.js";
import { uploadController } from "./upload.controller.js";
import { uploadValidation } from "./upload.validation.js";

const router = Router();

router.post(
  "/",
  checkAdminAuth,
  uploadMiddleware.single("file"),
  validateRequest(uploadValidation.uploadBodySchema),
  uploadController.uploadFile
);

router.get("/", checkAdminAuth, uploadController.getAssets);

router.delete("/:id", checkAdminAuth, uploadController.deleteAsset);

export const uploadRoutes = router;
