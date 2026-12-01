import { Router } from "express";
import { checkAdminAuth } from "../../middleware/checkAdminAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { adminAuthController } from "./adminAuth.controller";
import { adminAuthValidation } from "./adminAuth.validation";

const router = Router();

router.post(
  "/login",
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
