import { MediaResourceType } from "../../../generated/prisma/index.js";

export interface IUploadQuery {
  page?: number;
  limit?: number;
  resourceType?: MediaResourceType;
}
