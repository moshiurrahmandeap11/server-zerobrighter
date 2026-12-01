import { Request, Response } from "express";
import status from "http-status";
import { catchAsync } from "../../shared/catchAsync.js";
import { sendResponse } from "../../shared/sendResponse.js";
import { serviceService } from "./service.service.js";

const getActiveServices = catchAsync(async (req: Request, res: Response) => {
  const featured =
    req.query.featured === "true"
      ? true
      : req.query.featured === "false"
        ? false
        : undefined;

  const result = await serviceService.getActiveServices(featured);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Services fetched successfully",
    data: result,
  });
});

const getBySlugOrId = catchAsync(async (req: Request, res: Response) => {
  const result = await serviceService.getBySlugOrId(
    req.params.slugOrId as string
  );

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Service fetched successfully",
    data: result,
  });
});

const getAllAdminServices = catchAsync(async (_req: Request, res: Response) => {
  const result = await serviceService.getAllAdminServices();

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "All services fetched successfully",
    data: result,
  });
});

const createService = catchAsync(async (req: Request, res: Response) => {
  const result = await serviceService.createService(req.body);

  sendResponse(res, {
    httpStatusCode: status.CREATED,
    success: true,
    message: "Service created successfully",
    data: result,
  });
});

const updateService = catchAsync(async (req: Request, res: Response) => {
  const result = await serviceService.updateService(
    req.params.id as string,
    req.body
  );

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Service updated successfully",
    data: result,
  });
});

const deleteService = catchAsync(async (req: Request, res: Response) => {
  await serviceService.deleteService(req.params.id as string);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Service deleted successfully",
  });
});

export const serviceController = {
  getActiveServices,
  getBySlugOrId,
  getAllAdminServices,
  createService,
  updateService,
  deleteService,
};
