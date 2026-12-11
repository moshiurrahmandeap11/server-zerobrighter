import status from "http-status";
import { MediaResourceType } from "../../../generated/prisma/index.js";
import AppError from "../../errorHelpers/AppError.js";
import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
} from "../../lib/cloudinary.js";
import { prisma } from "../../lib/prisma.js";
import { IUploadQuery } from "./upload.interface.js";

const mapResourceType = (type?: string): MediaResourceType => {
  if (type === "video") return MediaResourceType.VIDEO;
  if (type === "raw") return MediaResourceType.RAW;
  return MediaResourceType.IMAGE;
};

const uploadFile = async (
  file: Express.Multer.File | undefined,
  folder?: string
) => {
  if (!file) {
    throw new AppError(status.BAD_REQUEST, "No file provided for upload");
  }

  const uploaded = await uploadBufferToCloudinary(file.buffer, {
    folder: folder || "zero-brighter",
    resource_type: "auto",
  });

  try {
    const asset = await prisma.mediaAsset.create({
      data: {
        publicId: uploaded.public_id,
        url: uploaded.url,
        secureUrl: uploaded.secure_url,
        resourceType: mapResourceType(uploaded.resource_type),
        format: uploaded.format || null,
        bytes: uploaded.bytes || null,
        width: uploaded.width || null,
        height: uploaded.height || null,
        folder: folder || "zero-brighter",
        originalName: file.originalname,
      },
    });

    return asset;
  } catch (error) {
    const cloudinaryType = mapResourceType(
      uploaded.resource_type
    ).toLowerCase() as "image" | "video" | "raw";
    await deleteFromCloudinary(uploaded.public_id, cloudinaryType).catch(
      () => {}
    );
    throw error;
  }
};

const getAssets = async (query: IUploadQuery) => {
  const page = Number(query.page) > 0 ? Number(query.page) : 1;
  const limit = Number(query.limit) > 0 ? Math.min(Number(query.limit), 100) : 20;
  const skip = (page - 1) * limit;

  const where = query.resourceType ? { resourceType: query.resourceType } : {};

  const [data, total] = await Promise.all([
    prisma.mediaAsset.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.mediaAsset.count({ where }),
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

const deleteAsset = async (id: string) => {
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) {
    throw new AppError(status.NOT_FOUND, "Media asset not found");
  }

  const cloudinaryType = asset.resourceType.toLowerCase() as
    | "image"
    | "video"
    | "raw";

  await deleteFromCloudinary(asset.publicId, cloudinaryType);
  await prisma.mediaAsset.delete({ where: { id } });
};

export const uploadService = {
  uploadFile,
  getAssets,
  deleteAsset,
};
