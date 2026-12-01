import { Router } from "express";
import { checkAdminAuth } from "../../middleware/checkAdminAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { contactController } from "./contact.controller";
import { contactValidation } from "./contact.validation";

const router = Router();

// Public route
router.post(
  "/",
  validateRequest(contactValidation.createContactSchema),
  contactController.submitContact
);

// Admin routes
router.get("/", checkAdminAuth, contactController.getSubmissions);
router.get("/:id", checkAdminAuth, contactController.getSubmissionById);
router.patch(
  "/:id/status",
  checkAdminAuth,
  validateRequest(contactValidation.updateContactStatusSchema),
  contactController.updateSubmissionStatus
);
router.delete("/:id", checkAdminAuth, contactController.deleteSubmission);

export const contactRoutes = router;
