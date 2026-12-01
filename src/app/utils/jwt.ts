/* eslint-disable @typescript-eslint/no-explicit-any */
import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";

const createToken = (
  payload: JwtPayload,
  secret: string,
  { expiresIn }: SignOptions
) => {
  return jwt.sign(payload, secret, { expiresIn });
};

const verifyToken = (token: string, secret: string) => {
  try {
    const decoded = jwt.verify(token, secret) as JwtPayload;
    return {
      success: true as const,
      data: decoded,
    };
  } catch (error: any) {
    return {
      success: false as const,
      message: error.message as string,
      error,
    };
  }
};

const decodeToken = (token: string) => {
  return jwt.decode(token) as JwtPayload | null;
};

export const jwtUtils = {
  createToken,
  verifyToken,
  decodeToken,
};
