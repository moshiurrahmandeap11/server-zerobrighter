import z from "zod";

const uploadBodySchema = z.object({
  folder: z.string().trim().min(1).max(100).optional(),
});

export const uploadValidation = {
  uploadBodySchema,
};
