import { Router } from "express";
import { checkAdminAuth } from "../../middleware/checkAdminAuth.js";
import { createRateLimiter } from "../../middleware/rateLimit.js";
import { validateRequest } from "../../middleware/validateRequest.js";
import { contactController } from "./contact.controller.js";
import { contactValidation } from "./contact.validation.js";

const router = Router();

const contactRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many contact submissions, please try again later.",
});

// Public route
router.post(
  "/",
  contactRateLimiter,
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
