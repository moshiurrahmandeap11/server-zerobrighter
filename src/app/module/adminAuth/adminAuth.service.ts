import crypto from "crypto";
import status from "http-status";
import { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env.js";
import AppError from "../../errorHelpers/AppError.js";
import { prisma } from "../../lib/prisma.js";
import { bcryptUtils } from "../../utils/bcrypt.js";
import { jwtUtils } from "../../utils/jwt.js";
import {
  IAdminLoginPayload,
  IChangePasswordPayload,
} from "./adminAuth.interface.js";

const hashToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const parseExpiryMs = (expiresIn: string): number => {
  const trimmed = expiresIn.trim();
  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed) * 1000;
  }
  const match = trimmed.match(/^(\d+)([smhdw])$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const value = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
  };
  return value * (multipliers[unit] || 86400000);
};

const issueTokens = async (admin: {
  id: string;
  email: string;
  name: string;
}) => {
  const payload = {
    adminId: admin.id,
    email: admin.email,
    name: admin.name,
    jti: crypto.randomUUID(),
  };

  const accessToken = jwtUtils.createToken(payload, env.ACCESS_TOKEN_SECRET, {
    expiresIn: env.ACCESS_TOKEN_EXPIRES_IN as SignOptions["expiresIn"],
  });

  const refreshToken = jwtUtils.createToken(payload, env.REFRESH_TOKEN_SECRET, {
    expiresIn: env.REFRESH_TOKEN_EXPIRES_IN as SignOptions["expiresIn"],
  });

  const expiresAt = new Date(
    Date.now() + parseExpiryMs(env.REFRESH_TOKEN_EXPIRES_IN)
  );

  await prisma.adminRefreshToken.create({
    data: {
      tokenHash: hashToken(refreshToken),
      adminId: admin.id,
      expiresAt,
    },
  });

  return { accessToken, refreshToken };
};

const login = async (payload: IAdminLoginPayload) => {
  const admin = await prisma.admin.findUnique({
    where: { email: payload.email.toLowerCase() },
  });

  if (!admin || !admin.isActive) {
    throw new AppError(status.UNAUTHORIZED, "Invalid email or password");
  }

  const isMatch = await bcryptUtils.compare(
    payload.password,
    admin.passwordHash
  );
  if (!isMatch) {
    throw new AppError(status.UNAUTHORIZED, "Invalid email or password");
  }

  const updatedAdmin = await prisma.admin.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() },
  });

  const tokens = await issueTokens(updatedAdmin);

  return {
    admin: {
      id: updatedAdmin.id,
      email: updatedAdmin.email,
      name: updatedAdmin.name,
      lastLoginAt: updatedAdmin.lastLoginAt,
    },
    ...tokens,
  };
};

const refreshAccessToken = async (refreshToken?: string) => {
  if (!refreshToken) {
    throw new AppError(status.UNAUTHORIZED, "Refresh token is required");
  }

  const verified = jwtUtils.verifyToken(refreshToken, env.REFRESH_TOKEN_SECRET);
  if (!verified.success || !verified.data?.adminId) {
    throw new AppError(status.UNAUTHORIZED, "Invalid or expired refresh token");
  }

  const tokenHash = hashToken(refreshToken);
  const storedToken = await prisma.adminRefreshToken.findUnique({
    where: { tokenHash },
    include: { admin: true },
  });

  if (!storedToken) {
    throw new AppError(status.UNAUTHORIZED, "Refresh token is no longer valid");
  }

  if (storedToken.revokedAt) {
    await prisma.adminRefreshToken.updateMany({
      where: { adminId: storedToken.adminId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new AppError(status.UNAUTHORIZED, "Refresh token is no longer valid");
  }

  if (storedToken.expiresAt < new Date() || !storedToken.admin.isActive) {
    throw new AppError(status.UNAUTHORIZED, "Refresh token is no longer valid");
  }

  const revoked = await prisma.adminRefreshToken.updateMany({
    where: { id: storedToken.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  if (revoked.count === 0) {
    await prisma.adminRefreshToken.updateMany({
      where: { adminId: storedToken.adminId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new AppError(status.UNAUTHORIZED, "Refresh token is no longer valid");
  }

  const tokens = await issueTokens(storedToken.admin);

  return {
    admin: {
      id: storedToken.admin.id,
      email: storedToken.admin.email,
      name: storedToken.admin.name,
    },
    ...tokens,
  };
};

const logout = async (refreshToken?: string) => {
  if (refreshToken) {
    await prisma.adminRefreshToken.updateMany({
      where: { tokenHash: hashToken(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
};

const getMe = async (adminId: string) => {
  const admin = await prisma.admin.findUnique({
    where: { id: adminId },
    select: {
      id: true,
      email: true,
      name: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  if (!admin) {
    throw new AppError(status.NOT_FOUND, "Admin not found");
  }

  return admin;
};

const changePassword = async (
  adminId: string,
  payload: IChangePasswordPayload
) => {
  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin) {
    throw new AppError(status.NOT_FOUND, "Admin not found");
  }

  const isMatch = await bcryptUtils.compare(
    payload.currentPassword,
    admin.passwordHash
  );
  if (!isMatch) {
    throw new AppError(status.BAD_REQUEST, "Current password is incorrect");
  }

  const newHash = await bcryptUtils.hash(payload.newPassword);
  await prisma.$transaction([
    prisma.admin.update({
      where: { id: adminId },
      data: { passwordHash: newHash },
    }),
    prisma.adminRefreshToken.updateMany({
      where: { adminId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);
};

export const adminAuthService = {
  login,
  refreshAccessToken,
  logout,
  getMe,
  changePassword,
};
