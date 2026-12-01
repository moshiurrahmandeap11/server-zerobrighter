import z from "zod";
import { ContactStatus } from "../../../generated/prisma/index.js";

const createContactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().max(40).optional(),
  company: z.string().trim().max(120).optional(),
  serviceInterest: z.string().trim().max(150).optional(),
  subject: z.string().trim().min(2, "Subject is required").max(200),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
});

const updateContactStatusSchema = z.object({
  status: z.nativeEnum(ContactStatus),
  adminNotes: z.string().trim().max(2000).optional(),
});

export const contactValidation = {
  createContactSchema,
  updateContactStatusSchema,
};
