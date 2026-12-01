import { Router } from "express";
import { checkAdminAuth } from "../../middleware/checkAdminAuth.js";
import { validateRequest } from "../../middleware/validateRequest.js";
import { serviceController } from "./service.controller.js";
import { serviceValidation } from "./service.validation.js";

const router = Router();

// Public routes
router.get("/", serviceController.getActiveServices);
router.get("/admin/all", checkAdminAuth, serviceController.getAllAdminServices);
router.get("/:slugOrId", serviceController.getBySlugOrId);

// Admin routes
router.post(
  "/",
  checkAdminAuth,
  validateRequest(serviceValidation.createServiceSchema),
  serviceController.createService
);

router.patch(
  "/:id",
  checkAdminAuth,
  validateRequest(serviceValidation.updateServiceSchema),
  serviceController.updateService
);

router.delete("/:id", checkAdminAuth, serviceController.deleteService);

export const serviceRoutes = router;
