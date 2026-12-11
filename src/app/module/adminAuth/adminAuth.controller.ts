import { Request, Response } from "express";
import status from "http-status";
import { catchAsync } from "../../shared/catchAsync.js";
import { sendResponse } from "../../shared/sendResponse.js";
import { cookieUtils } from "../../utils/cookie.js";
import { env } from "../../config/env.js";
import { adminAuthService, parseExpiryMs } from "./adminAuth.service.js";

const ACCESS_COOKIE_MAX_AGE = parseExpiryMs(env.ACCESS_TOKEN_EXPIRES_IN);
const REFRESH_COOKIE_MAX_AGE = parseExpiryMs(env.REFRESH_TOKEN_EXPIRES_IN);

const login = catchAsync(async (req: Request, res: Response) => {
  const result = await adminAuthService.login(req.body);

  cookieUtils.setCookie(res, "accessToken", result.accessToken, {
    maxAge: ACCESS_COOKIE_MAX_AGE,
  });
  cookieUtils.setCookie(res, "refreshToken", result.refreshToken, {
    maxAge: REFRESH_COOKIE_MAX_AGE,
  });

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Admin logged in successfully",
    data: { admin: result.admin },
  });
});

const refreshToken = catchAsync(async (req: Request, res: Response) => {
  const token =
    cookieUtils.getCookie(req, "refreshToken") || req.body?.refreshToken;
  const result = await adminAuthService.refreshAccessToken(token);

  cookieUtils.setCookie(res, "accessToken", result.accessToken, {
    maxAge: ACCESS_COOKIE_MAX_AGE,
  });
  cookieUtils.setCookie(res, "refreshToken", result.refreshToken, {
    maxAge: REFRESH_COOKIE_MAX_AGE,
  });

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Access token refreshed successfully",
    data: { admin: result.admin },
  });
});

const logout = catchAsync(async (req: Request, res: Response) => {
  const token =
    cookieUtils.getCookie(req, "refreshToken") || req.body?.refreshToken;
  await adminAuthService.logout(token);

  cookieUtils.clearCookie(res, "accessToken");
  cookieUtils.clearCookie(res, "refreshToken");

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Admin logged out successfully",
  });
});

const getMe = catchAsync(async (req: Request, res: Response) => {
  const result = await adminAuthService.getMe(req.admin!.adminId);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Admin profile fetched successfully",
    data: result,
  });
});

const changePassword = catchAsync(async (req: Request, res: Response) => {
  await adminAuthService.changePassword(req.admin!.adminId, req.body);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Password updated successfully",
  });
});

export const adminAuthController = {
  login,
  refreshToken,
  logout,
  getMe,
  changePassword,
};
