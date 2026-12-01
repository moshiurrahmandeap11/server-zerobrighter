import { MediaResourceType } from "../../../generated/prisma";

export interface IUploadQuery {
  page?: number;
  limit?: number;
  resourceType?: MediaResourceType;
}
