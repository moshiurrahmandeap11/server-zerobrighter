import { ContactStatus } from "../../../generated/prisma/index.js";

export interface IContactCreate {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceInterest?: string;
  subject: string;
  message: string;
}

export interface IContactUpdateStatus {
  status: ContactStatus;
  adminNotes?: string;
}

export interface IContactQuery {
  page?: number;
  limit?: number;
  status?: ContactStatus;
}
