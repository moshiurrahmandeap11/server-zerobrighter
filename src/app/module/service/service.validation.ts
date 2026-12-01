import z from "zod";

const galleryItemSchema = z.object({
  url: z.string().url(),
  publicId: z.string().optional(),
  type: z.string().optional(),
});

const createServiceSchema = z.object({
  title: z.string().trim().min(2).max(150),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(150)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens")
    .optional(),
  shortDescription: z.string().trim().max(400).optional(),
  description: z.string().trim().min(10),
  iconUrl: z.string().url().optional(),
  coverImageUrl: z.string().url().optional(),
  coverPublicId: z.string().optional(),
  gallery: z.array(galleryItemSchema).optional(),
  features: z.array(z.string().trim().min(1)).optional(),
  priceLabel: z.string().trim().max(100).optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

const updateServiceSchema = createServiceSchema.partial();

export const serviceValidation = {
  createServiceSchema,
  updateServiceSchema,
};
