import { Request, Response } from "express";
import status from "http-status";
import { MediaResourceType } from "../../../generated/prisma/index.js";
import { catchAsync } from "../../shared/catchAsync.js";
import { sendResponse } from "../../shared/sendResponse.js";
import { uploadService } from "./upload.service.js";

const uploadFile = catchAsync(async (req: Request, res: Response) => {
  const folder =
    typeof req.body?.folder === "string" ? req.body.folder : undefined;
  const result = await uploadService.uploadFile(req.file, folder);

  sendResponse(res, {
    httpStatusCode: status.CREATED,
    success: true,
    message: "File uploaded to Cloudinary successfully",
    data: result,
  });
});

const getAssets = catchAsync(async (req: Request, res: Response) => {
  const resourceType = req.query.resourceType as MediaResourceType | undefined;
  const result = await uploadService.getAssets({
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    resourceType,
  });

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Media assets fetched successfully",
    data: result.data,
    meta: result.meta,
  });
});

const deleteAsset = catchAsync(async (req: Request, res: Response) => {
  await uploadService.deleteAsset(req.params.id as string);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Media asset deleted successfully",
  });
});

export const uploadController = {
  uploadFile,
  getAssets,
  deleteAsset,
};
