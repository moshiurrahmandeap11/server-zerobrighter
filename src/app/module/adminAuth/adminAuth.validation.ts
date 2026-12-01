import z from "zod";

const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(6, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters"),
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().optional(),
});

export const adminAuthValidation = {
  loginSchema,
  changePasswordSchema,
  refreshTokenSchema,
};
