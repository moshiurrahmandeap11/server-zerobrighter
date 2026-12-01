import { Router } from "express";
import { checkAdminAuth } from "../../middleware/checkAdminAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { cmsController } from "./cms.controller";
import { cmsValidation } from "./cms.validation";

const router = Router();

// Public routes
router.get("/", cmsController.getPublishedSections);
router.get("/admin/all", checkAdminAuth, cmsController.getAllAdminSections);
router.get("/:key", cmsController.getPublishedByKey);

// Admin routes
router.post(
  "/",
  checkAdminAuth,
  validateRequest(cmsValidation.createCmsSchema),
  cmsController.createSection
);

router.put(
  "/:key",
  checkAdminAuth,
  validateRequest(cmsValidation.upsertCmsSchema),
  cmsController.upsertByKey
);

router.delete("/:id", checkAdminAuth, cmsController.deleteSection);

export const cmsRoutes = router;
