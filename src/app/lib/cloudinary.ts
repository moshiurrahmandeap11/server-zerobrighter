import { v2 as cloudinary, UploadApiResponse } from "cloudinary";
import { env } from "../config/env.js";
import AppError from "../errorHelpers/AppError.js";
import status from "http-status";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

export const uploadBufferToCloudinary = (
  buffer: Buffer,
  options: {
    folder?: string;
    resource_type?: "image" | "video" | "raw" | "auto";
    public_id?: string;
  } = {}
): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || "zero-brighter",
        resource_type: options.resource_type || "auto",
        ...(options.public_id ? { public_id: options.public_id } : {}),
      },
      (error, result) => {
        if (error || !result) {
          return reject(
            new AppError(
              status.BAD_GATEWAY,
              error?.message || "Failed to upload asset to Cloudinary"
            )
          );
        }
        resolve(result);
      }
    );

    stream.end(buffer);
  });
};

export const deleteFromCloudinary = async (
  publicId: string,
  resourceType: "image" | "video" | "raw" = "image"
) => {
  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};

export { cloudinary };
