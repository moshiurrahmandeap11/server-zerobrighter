import { CookieOptions, Request, Response } from "express";
import { env } from "../config/env.js";

const isProd = env.NODE_ENV === "production" || process.env.VERCEL === "1";

const setCookie = (
  res: Response,
  key: string,
  value: string,
  options: CookieOptions = {}
) => {
  res.cookie(key, value, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
    ...options,
  });
};

const getCookie = (req: Request, key: string): string | undefined => {
  return req.cookies?.[key];
};

const clearCookie = (res: Response, key: string, options: CookieOptions = {}) => {
  res.clearCookie(key, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
    ...options,
  });
};

export const cookieUtils = {
  setCookie,
  getCookie,
  clearCookie,
};
