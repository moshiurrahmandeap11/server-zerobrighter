import { IRequestAdmin } from "./requestAdmin.interface";

declare global {
  namespace Express {
    interface Request {
      admin?: IRequestAdmin;
    }
  }
}
