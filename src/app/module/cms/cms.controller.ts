import { Request, Response } from "express";
import status from "http-status";
import { catchAsync } from "../../shared/catchAsync.js";
import { sendResponse } from "../../shared/sendResponse.js";
import { cmsService } from "./cms.service.js";

const getPublishedSections = catchAsync(async (req: Request, res: Response) => {
  const page = typeof req.query.page === "string" ? req.query.page : undefined;
  const result = await cmsService.getPublishedSections(page);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "CMS sections fetched successfully",
    data: result,
  });
});

const getPublishedByKey = catchAsync(async (req: Request, res: Response) => {
  const result = await cmsService.getPublishedByKey(req.params.key as string);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "CMS section fetched successfully",
    data: result,
  });
});

const getAllAdminSections = catchAsync(async (req: Request, res: Response) => {
  const page = typeof req.query.page === "string" ? req.query.page : undefined;
  const result = await cmsService.getAllAdminSections(page);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "All CMS sections fetched successfully",
    data: result,
  });
});

const createSection = catchAsync(async (req: Request, res: Response) => {
  const result = await cmsService.createSection(req.body);

  sendResponse(res, {
    httpStatusCode: status.CREATED,
    success: true,
    message: "CMS section created successfully",
    data: result,
  });
});

const upsertByKey = catchAsync(async (req: Request, res: Response) => {
  const result = await cmsService.upsertByKey(
    req.params.key as string,
    req.body
  );

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "CMS section saved successfully",
    data: result,
  });
});

const deleteSection = catchAsync(async (req: Request, res: Response) => {
  await cmsService.deleteSection(req.params.id as string);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "CMS section deleted successfully",
  });
});

export const cmsController = {
  getPublishedSections,
  getPublishedByKey,
  getAllAdminSections,
  createSection,
  upsertByKey,
  deleteSection,
};
