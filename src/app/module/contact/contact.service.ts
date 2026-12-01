import ejs from "ejs";
import status from "http-status";
import path from "path";
import AppError from "../../errorHelpers/AppError.js";
import { prisma } from "../../lib/prisma.js";
import {
  IContactCreate,
  IContactQuery,
  IContactUpdateStatus,
} from "./contact.interface.js";

const submitContact = async (payload: IContactCreate) => {
  const submission = await prisma.contactSubmission.create({
    data: {
      name: payload.name,
      email: payload.email.toLowerCase(),
      phone: payload.phone,
      company: payload.company,
      serviceInterest: payload.serviceInterest,
      subject: payload.subject,
      message: payload.message,
    },
  });

  const templatePath = path.join(
    process.cwd(),
    "src/app/templates/contact-confirmation.ejs"
  );

  const confirmationHtml = await ejs.renderFile(templatePath, {
    name: submission.name,
    subject: submission.subject,
    serviceInterest: submission.serviceInterest,
    submissionId: submission.id,
    submittedAt: submission.createdAt.toISOString(),
  });

  return {
    submission,
    confirmationHtml,
  };
};

const getSubmissions = async (query: IContactQuery) => {
  const page = Number(query.page) > 0 ? Number(query.page) : 1;
  const limit = Number(query.limit) > 0 ? Math.min(Number(query.limit), 100) : 20;
  const skip = (page - 1) * limit;

  const where = query.status ? { status: query.status } : {};

  const [data, total] = await Promise.all([
    prisma.contactSubmission.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.contactSubmission.count({ where }),
  ]);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getSubmissionById = async (id: string) => {
  const submission = await prisma.contactSubmission.findUnique({
    where: { id },
  });

  if (!submission) {
    throw new AppError(status.NOT_FOUND, "Contact submission not found");
  }

  return submission;
};

const updateSubmissionStatus = async (
  id: string,
  payload: IContactUpdateStatus
) => {
  const existing = await prisma.contactSubmission.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(status.NOT_FOUND, "Contact submission not found");
  }

  return prisma.contactSubmission.update({
    where: { id },
    data: {
      status: payload.status,
      ...(payload.adminNotes !== undefined
        ? { adminNotes: payload.adminNotes }
        : {}),
    },
  });
};

const deleteSubmission = async (id: string) => {
  const existing = await prisma.contactSubmission.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(status.NOT_FOUND, "Contact submission not found");
  }
  await prisma.contactSubmission.delete({ where: { id } });
};

export const contactService = {
  submitContact,
  getSubmissions,
  getSubmissionById,
  updateSubmissionStatus,
  deleteSubmission,
};
