import { Router } from "express";
import { checkAdminAuth } from "../../middleware/checkAdminAuth.js";
import { createRateLimiter } from "../../middleware/rateLimit.js";
import { validateRequest } from "../../middleware/validateRequest.js";
import { adminAuthController } from "./adminAuth.controller.js";
import { adminAuthValidation } from "./adminAuth.validation.js";

const router = Router();

const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: "Too many login attempts, please try again later.",
});

router.post(
  "/login",
  loginRateLimiter,
  validateRequest(adminAuthValidation.loginSchema),
  adminAuthController.login
);

router.post(
  "/refresh-token",
  validateRequest(adminAuthValidation.refreshTokenSchema),
  adminAuthController.refreshToken
);

router.post("/logout", adminAuthController.logout);

router.get("/me", checkAdminAuth, adminAuthController.getMe);

router.patch(
  "/change-password",
  checkAdminAuth,
  validateRequest(adminAuthValidation.changePasswordSchema),
  adminAuthController.changePassword
);

export const adminAuthRoutes = router;
