import z from "zod";
import { MediaResourceType } from "../../../generated/prisma/index.js";

const uploadBodySchema = z.object({
  folder: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-zA-Z0-9/_-]+$/, "Folder contains invalid characters")
    .refine((val) => !val.includes(".."), "Invalid folder path")
    .transform((val) => val.replace(/^\/+|\/+$/g, ""))
    .refine((val) => val.length > 0, "Folder cannot be empty")
    .optional(),
});

const getAssetsQuerySchema = z.object({
  page: z.coerce
    .number()
    .finite()
    .transform((n) => Math.trunc(n))
    .pipe(z.number().int().min(1))
    .optional(),
  limit: z.coerce
    .number()
    .finite()
    .transform((n) => Math.trunc(n))
    .pipe(z.number().int().min(1).max(100))
    .optional(),
  resourceType: z.nativeEnum(MediaResourceType).optional(),
});

export const uploadValidation = {
  uploadBodySchema,
  getAssetsQuerySchema,
};
