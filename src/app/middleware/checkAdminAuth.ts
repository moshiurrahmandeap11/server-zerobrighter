import { NextFunction, Request, Response } from "express";
import status from "http-status";
import { env } from "../config/env.js";
import AppError from "../errorHelpers/AppError.js";
import { prisma } from "../lib/prisma.js";
import { cookieUtils } from "../utils/cookie.js";
import { jwtUtils } from "../utils/jwt.js";

export const checkAdminAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : undefined;
    const cookieToken = cookieUtils.getCookie(req, "accessToken");
    const accessToken = bearerToken || cookieToken;

    if (!accessToken) {
      throw new AppError(
        status.UNAUTHORIZED,
        "Unauthorized access! Admin token is missing."
      );
    }

    const verified = jwtUtils.verifyToken(accessToken, env.ACCESS_TOKEN_SECRET);
    if (!verified.success || !verified.data?.adminId) {
      throw new AppError(
        status.UNAUTHORIZED,
        "Unauthorized access! Invalid or expired admin token."
      );
    }

    const admin = await prisma.admin.findUnique({
      where: { id: verified.data.adminId },
      select: { id: true, email: true, name: true, isActive: true },
    });

    if (!admin || !admin.isActive) {
      throw new AppError(
        status.UNAUTHORIZED,
        "Unauthorized access! Admin account not found or inactive."
      );
    }

    req.admin = {
      adminId: admin.id,
      email: admin.email,
      name: admin.name,
    };

    next();
  } catch (error) {
    next(error);
  }
};
