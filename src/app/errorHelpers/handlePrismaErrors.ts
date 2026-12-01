import status from "http-status";
import { Prisma } from "../../generated/prisma/client.js";
import { TErrorResponse, TErrorSources } from "../interfaces/error.interface.js";

export const handlePrismaClientKnownRequestError = (
  error: Prisma.PrismaClientKnownRequestError
): TErrorResponse => {
  let statusCode: number = status.BAD_REQUEST;
  let message = "Database request error";
  const errorSources: TErrorSources[] = [];

  if (error.code === "P2002") {
    statusCode = status.CONFLICT;
    message = "Duplicate value violates unique constraint";
    const target = Array.isArray(error.meta?.target)
      ? (error.meta.target as string[]).join(", ")
      : String(error.meta?.target || "");
    errorSources.push({ path: target, message });
  } else if (error.code === "P2025") {
    statusCode = status.NOT_FOUND;
    message = "Requested record was not found";
    errorSources.push({ path: "", message });
  } else if (error.code === "P2003") {
    statusCode = status.BAD_REQUEST;
    message = "Invalid reference (foreign key constraint failed)";
    errorSources.push({ path: "", message });
  } else {
    errorSources.push({ path: error.code, message: error.message });
  }

  return {
    success: false,
    statusCode,
    message,
    errorSources,
  };
};

export const handlePrismaClientValidationError = (
  error: Prisma.PrismaClientValidationError
): TErrorResponse => {
  return {
    success: false,
    statusCode: status.BAD_REQUEST,
    message: "Prisma validation error",
    errorSources: [{ path: "", message: error.message }],
  };
};

export const handlePrismaClientUnknownError = (
  error: Prisma.PrismaClientUnknownRequestError
): TErrorResponse => {
  return {
    success: false,
    statusCode: status.INTERNAL_SERVER_ERROR,
    message: "Unknown database error",
    errorSources: [{ path: "", message: error.message }],
  };
};

export const handlerPrismaClientInitializationError = (
  error: Prisma.PrismaClientInitializationError
): TErrorResponse => {
  return {
    success: false,
    statusCode: status.INTERNAL_SERVER_ERROR,
    message: "Database initialization failed",
    errorSources: [{ path: "", message: error.message }],
  };
};

export const handlerPrismaClientRustPanicError = (): TErrorResponse => {
  return {
    success: false,
    statusCode: status.INTERNAL_SERVER_ERROR,
    message: "Database engine panic error",
    errorSources: [{ path: "", message: "Unexpected Prisma engine panic" }],
  };
};
