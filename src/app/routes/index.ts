import { Router } from "express";
import { adminAuthRoutes } from "../module/adminAuth/adminAuth.route.js";
import { cmsRoutes } from "../module/cms/cms.route.js";
import { contactRoutes } from "../module/contact/contact.route.js";
import { serviceRoutes } from "../module/service/service.route.js";
import { uploadRoutes } from "../module/upload/upload.route.js";

const router = Router();

router.use("/admin/auth", adminAuthRoutes);
router.use("/cms", cmsRoutes);
router.use("/services", serviceRoutes);
router.use("/contact", contactRoutes);
router.use("/uploads", uploadRoutes);

export const IndexRoutes = router;
