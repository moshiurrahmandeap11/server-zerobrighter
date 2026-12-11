import status from "http-status";
import { Prisma } from "../../../generated/prisma/index.js";
import AppError from "../../errorHelpers/AppError.js";
import { deleteFromCloudinary } from "../../lib/cloudinary.js";
import { prisma } from "../../lib/prisma.js";
import { ICmsSectionCreate, ICmsSectionUpdate } from "./cms.interface.js";

const getPublishedSections = async (page?: string) => {
  return prisma.cmsSection.findMany({
    where: {
      isPublished: true,
      ...(page ? { page } : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
};

const getPublishedByKey = async (key: string) => {
  const section = await prisma.cmsSection.findFirst({
    where: { key, isPublished: true },
  });

  if (!section) {
    throw new AppError(status.NOT_FOUND, `CMS section '${key}' not found`);
  }

  return section;
};

const getAllAdminSections = async (page?: string) => {
  return prisma.cmsSection.findMany({
    where: page ? { page } : undefined,
    orderBy: [{ page: "asc" }, { sortOrder: "asc" }],
  });
};

const createSection = async (payload: ICmsSectionCreate) => {
  return prisma.cmsSection.create({
    data: {
      key: payload.key,
      page: payload.page ?? "home",
      title: payload.title,
      subtitle: payload.subtitle,
      content: (payload.content ?? {}) as Prisma.InputJsonValue,
      mediaUrl: payload.mediaUrl,
      mediaPublicId: payload.mediaPublicId,
      isPublished: payload.isPublished ?? true,
      sortOrder: payload.sortOrder ?? 0,
    },
  });
};

const upsertByKey = async (key: string, payload: ICmsSectionUpdate) => {
  return prisma.cmsSection.upsert({
    where: { key },
    update: {
      ...(payload.page !== undefined ? { page: payload.page } : {}),
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.subtitle !== undefined ? { subtitle: payload.subtitle } : {}),
      ...(payload.content !== undefined
        ? { content: payload.content as Prisma.InputJsonValue }
        : {}),
      ...(payload.mediaUrl !== undefined ? { mediaUrl: payload.mediaUrl } : {}),
      ...(payload.mediaPublicId !== undefined
        ? { mediaPublicId: payload.mediaPublicId }
        : {}),
      ...(payload.isPublished !== undefined
        ? { isPublished: payload.isPublished }
        : {}),
      ...(payload.sortOrder !== undefined
        ? { sortOrder: payload.sortOrder }
        : {}),
    },
    create: {
      key,
      page: payload.page ?? "home",
      title: payload.title ?? null,
      subtitle: payload.subtitle ?? null,
      content: (payload.content ?? {}) as Prisma.InputJsonValue,
      mediaUrl: payload.mediaUrl ?? null,
      mediaPublicId: payload.mediaPublicId ?? null,
      isPublished: payload.isPublished ?? true,
      sortOrder: payload.sortOrder ?? 0,
    },
  });
};

const deleteSection = async (id: string) => {
  const existing = await prisma.cmsSection.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(status.NOT_FOUND, "CMS section not found");
  }
  if (existing.mediaPublicId) {
    try {
      await deleteFromCloudinary(existing.mediaPublicId, "image");
    } catch {
      // Best-effort cleanup
    }
  }
  await prisma.cmsSection.delete({ where: { id } });
};

export const cmsService = {
  getPublishedSections,
  getPublishedByKey,
  getAllAdminSections,
  createSection,
  upsertByKey,
  deleteSection,
};
