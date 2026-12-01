import { Request, Response } from "express";
import status from "http-status";
import { ContactStatus } from "../../../generated/prisma/index.js";
import { catchAsync } from "../../shared/catchAsync.js";
import { sendResponse } from "../../shared/sendResponse.js";
import { contactService } from "./contact.service.js";

const submitContact = catchAsync(async (req: Request, res: Response) => {
  const result = await contactService.submitContact(req.body);

  sendResponse(res, {
    httpStatusCode: status.CREATED,
    success: true,
    message: "Contact message submitted successfully",
    data: result.submission,
  });
});

const getSubmissions = catchAsync(async (req: Request, res: Response) => {
  const contactStatus = req.query.status as ContactStatus | undefined;
  const result = await contactService.getSubmissions({
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    status: contactStatus,
  });

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Contact submissions fetched successfully",
    data: result.data,
    meta: result.meta,
  });
});

const getSubmissionById = catchAsync(async (req: Request, res: Response) => {
  const result = await contactService.getSubmissionById(
    req.params.id as string
  );

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Contact submission fetched successfully",
    data: result,
  });
});

const updateSubmissionStatus = catchAsync(
  async (req: Request, res: Response) => {
    const result = await contactService.updateSubmissionStatus(
      req.params.id as string,
      req.body
    );

    sendResponse(res, {
      httpStatusCode: status.OK,
      success: true,
      message: "Contact submission updated successfully",
      data: result,
    });
  }
);

const deleteSubmission = catchAsync(async (req: Request, res: Response) => {
  await contactService.deleteSubmission(req.params.id as string);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Contact submission deleted successfully",
  });
});

export const contactController = {
  submitContact,
  getSubmissions,
  getSubmissionById,
  updateSubmissionStatus,
  deleteSubmission,
};
