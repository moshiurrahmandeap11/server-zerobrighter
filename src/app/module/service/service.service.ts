import status from "http-status";
import { Prisma } from "../../../generated/prisma/index.js";
import AppError from "../../errorHelpers/AppError.js";
import { deleteFromCloudinary } from "../../lib/cloudinary.js";
import { prisma } from "../../lib/prisma.js";
import { IServiceCreate, IServiceUpdate } from "./service.interface.js";

const slugify = (value: string) => {
  const base = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `service-${Date.now()}`;
};

const getActiveServices = async (featured?: boolean) => {
  return prisma.service.findMany({
    where: {
      isActive: true,
      ...(featured !== undefined ? { isFeatured: featured } : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
};

const getBySlugOrId = async (slugOrId: string) => {
  const service = await prisma.service.findFirst({
    where: {
      isActive: true,
      OR: [{ slug: slugOrId }, { id: slugOrId }],
    },
  });

  if (!service) {
    throw new AppError(status.NOT_FOUND, "Service not found");
  }

  return service;
};

const getAllAdminServices = async () => {
  return prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
};

const createService = async (payload: IServiceCreate) => {
  const slug = payload.slug || slugify(payload.title);

  return prisma.service.create({
    data: {
      title: payload.title,
      slug,
      shortDescription: payload.shortDescription,
      description: payload.description,
      iconUrl: payload.iconUrl,
      coverImageUrl: payload.coverImageUrl,
      coverPublicId: payload.coverPublicId,
      gallery: payload.gallery
        ? (payload.gallery as Prisma.InputJsonValue)
        : undefined,
      features: payload.features ?? [],
      priceLabel: payload.priceLabel,
      isFeatured: payload.isFeatured ?? false,
      isActive: payload.isActive ?? true,
      sortOrder: payload.sortOrder ?? 0,
    },
  });
};

const updateService = async (id: string, payload: IServiceUpdate) => {
  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(status.NOT_FOUND, "Service not found");
  }

  return prisma.service.update({
    where: { id },
    data: {
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.slug !== undefined ? { slug: payload.slug } : {}),
      ...(payload.shortDescription !== undefined
        ? { shortDescription: payload.shortDescription }
        : {}),
      ...(payload.description !== undefined
        ? { description: payload.description }
        : {}),
      ...(payload.iconUrl !== undefined ? { iconUrl: payload.iconUrl } : {}),
      ...(payload.coverImageUrl !== undefined
        ? { coverImageUrl: payload.coverImageUrl }
        : {}),
      ...(payload.coverPublicId !== undefined
        ? { coverPublicId: payload.coverPublicId }
        : {}),
      ...(payload.gallery !== undefined
        ? {
            gallery:
              payload.gallery === null
                ? Prisma.JsonNull
                : (payload.gallery as Prisma.InputJsonValue),
          }
        : {}),
      ...(payload.features !== undefined ? { features: payload.features } : {}),
      ...(payload.priceLabel !== undefined
        ? { priceLabel: payload.priceLabel }
        : {}),
      ...(payload.isFeatured !== undefined
        ? { isFeatured: payload.isFeatured }
        : {}),
      ...(payload.isActive !== undefined ? { isActive: payload.isActive } : {}),
      ...(payload.sortOrder !== undefined
        ? { sortOrder: payload.sortOrder }
        : {}),
    },
  });
};

const deleteService = async (id: string) => {
  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(status.NOT_FOUND, "Service not found");
  }
  if (existing.coverPublicId) {
    try {
      await deleteFromCloudinary(existing.coverPublicId, "image");
    } catch {
      // Best-effort cleanup
    }
  }
  await prisma.service.delete({ where: { id } });
};

export const serviceService = {
  getActiveServices,
  getBySlugOrId,
  getAllAdminServices,
  createService,
  updateService,
  deleteService,
};
