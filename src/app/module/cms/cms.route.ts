import { Router } from "express";
import { checkAdminAuth } from "../../middleware/checkAdminAuth.js";
import { validateRequest } from "../../middleware/validateRequest.js";
import { cmsController } from "./cms.controller.js";
import { cmsValidation } from "./cms.validation.js";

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
  (req, _res, next) => {
    const parsed = cmsValidation.cmsKeyParamSchema.safeParse(req.params);
    if (!parsed.success) return next(parsed.error);
    next();
  },
  validateRequest(cmsValidation.upsertCmsSchema),
  cmsController.upsertByKey
);

router.delete("/:id", checkAdminAuth, cmsController.deleteSection);

export const cmsRoutes = router;
