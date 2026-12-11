import z from "zod";

const createCmsSchema = z.object({
  key: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-_]+$/, "Key must be lowercase alphanumeric with - or _"),
  page: z.string().trim().min(1).max(60).optional(),
  title: z.string().trim().max(255).optional(),
  subtitle: z.string().trim().max(500).optional(),
  content: z.record(z.string(), z.unknown()).optional(),
  mediaUrl: z.string().url().optional(),
  mediaPublicId: z.string().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

const upsertCmsSchema = z.object({
  page: z.string().trim().min(1).max(60).optional(),
  title: z.string().trim().max(255).nullable().optional(),
  subtitle: z.string().trim().max(500).nullable().optional(),
  content: z.record(z.string(), z.unknown()).optional(),
  mediaUrl: z.string().url().nullable().optional(),
  mediaPublicId: z.string().nullable().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

const cmsKeyParamSchema = z.object({
  key: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-_]+$/, "Key must be lowercase alphanumeric with - or _"),
});

export const cmsValidation = {
  createCmsSchema,
  upsertCmsSchema,
  cmsKeyParamSchema,
};
