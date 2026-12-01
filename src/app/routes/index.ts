import { Router } from "express";
import { adminAuthRoutes } from "../module/adminAuth/adminAuth.route";
import { cmsRoutes } from "../module/cms/cms.route";
import { contactRoutes } from "../module/contact/contact.route";
import { serviceRoutes } from "../module/service/service.route";
import { uploadRoutes } from "../module/upload/upload.route";

const router = Router();

router.use("/admin/auth", adminAuthRoutes);
router.use("/cms", cmsRoutes);
router.use("/services", serviceRoutes);
router.use("/contact", contactRoutes);
router.use("/uploads", uploadRoutes);

export const IndexRoutes = router;
