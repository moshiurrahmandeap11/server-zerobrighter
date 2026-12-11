import { NextFunction, Request, Response } from "express";
import z from "zod";
import status from "http-status";
import AppError from "../errorHelpers/AppError.js";

export const validateRequest = (zodSchema: z.ZodObject<any>) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (req.body?.data && typeof req.body.data === "string") {
      try {
        req.body = JSON.parse(req.body.data);
      } catch {
        return next(
          new AppError(status.BAD_REQUEST, "Invalid JSON in 'data' field")
        );
      }
    }

    const parsedResult = zodSchema.safeParse(req.body ?? {});

    if (!parsedResult.success) {
      return next(parsedResult.error);
    }

    req.body = parsedResult.data;
    next();
  };
};
