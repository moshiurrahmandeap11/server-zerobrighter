/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextFunction, Request, Response } from "express";
import status from "http-status";
import { MulterError } from "multer";
import z from "zod";
import { Prisma } from "../../generated/prisma/index.js";
import { env } from "../config/env.js";
import AppError from "../errorHelpers/AppError.js";
import {
  handlePrismaClientKnownRequestError,
  handlePrismaClientUnknownError,
  handlePrismaClientValidationError,
  handlerPrismaClientInitializationError,
  handlerPrismaClientRustPanicError,
} from "../errorHelpers/handlePrismaErrors.js";
import { handleZodError } from "../errorHelpers/handleZodError.js";
import { TErrorResponse, TErrorSources } from "../interfaces/error.interface.js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const globalErrorHandler = async (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (res.headersSent) {
    return _next(err);
  }

  if (env.NODE_ENV === "development") {
    console.error("GlobalErrorHandler:", err);
  }

  let errorSources: TErrorSources[] = [];
  let statusCode: number = status.INTERNAL_SERVER_ERROR;
  let message = "Internal Server Error";
  let stack: string | undefined = undefined;

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const simplified = handlePrismaClientKnownRequestError(err);
    statusCode = simplified.statusCode as number;
    message = simplified.message;
    errorSources = simplified.errorSources;
    stack = err.stack;
  } else if (err instanceof Prisma.PrismaClientUnknownRequestError) {
    const simplified = handlePrismaClientUnknownError(err);
    statusCode = simplified.statusCode as number;
    message = simplified.message;
    errorSources = simplified.errorSources;
    stack = err.stack;
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    const simplified = handlePrismaClientValidationError(err);
    statusCode = simplified.statusCode as number;
    message = simplified.message;
    errorSources = simplified.errorSources;
    stack = err.stack;
  } else if (err instanceof Prisma.PrismaClientRustPanicError) {
    const simplified = handlerPrismaClientRustPanicError();
    statusCode = simplified.statusCode as number;
    message = simplified.message;
    errorSources = simplified.errorSources;
    stack = err.stack;
  } else if (err instanceof Prisma.PrismaClientInitializationError) {
    const simplified = handlerPrismaClientInitializationError(err);
    statusCode = simplified.statusCode as number;
    message = simplified.message;
    errorSources = simplified.errorSources;
    stack = err.stack;
  } else if (err instanceof z.ZodError) {
    const simplified = handleZodError(err);
    statusCode = simplified.statusCode as number;
    message = simplified.message;
    errorSources = simplified.errorSources;
    stack = err.stack;
  } else if (err instanceof MulterError) {
    statusCode =
      err.code === "LIMIT_FILE_SIZE"
        ? status.REQUEST_ENTITY_TOO_LARGE
        : status.BAD_REQUEST;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? "File size exceeds the 4MB limit"
        : err.message;
    stack = err.stack;
    errorSources = [{ path: err.field || "", message }];
  } else if (err instanceof SyntaxError && (err as { status?: number }).status === 400) {
    statusCode = status.BAD_REQUEST;
    message = "Invalid JSON";
    stack = err.stack;
    errorSources = [{ path: "", message: "Invalid JSON" }];
  } else if (err instanceof Error && err.message?.startsWith("CORS policy:")) {
    statusCode = status.FORBIDDEN;
    message = "CORS policy: Origin not allowed";
    stack = err.stack;
    errorSources = [{ path: "", message }];
  } else if (err instanceof Error && err.message?.includes("File type not allowed")) {
    statusCode = status.UNSUPPORTED_MEDIA_TYPE;
    message = err.message;
    stack = err.stack;
    errorSources = [{ path: "", message: err.message }];
  } else if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    stack = err.stack;
    errorSources = [{ path: "", message: err.message }];
  } else if (err instanceof Error) {
    statusCode = status.INTERNAL_SERVER_ERROR;
    message =
      env.NODE_ENV === "development" ? err.message : "Internal Server Error";
    stack = err.stack;
    errorSources =
      env.NODE_ENV === "development"
        ? [{ path: "", message: err.message }]
        : [];
  }

  const errorResponse: TErrorResponse = {
    success: false,
    message,
    errorSources,
    error: env.NODE_ENV === "development" ? err : undefined,
    stack: env.NODE_ENV === "development" ? stack : undefined,
  };

  res.status(statusCode).json(errorResponse);
};
