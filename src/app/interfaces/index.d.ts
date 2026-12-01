import { IRequestAdmin } from "./requestAdmin.interface.js";

declare global {
  namespace Express {
    interface Request {
      admin?: IRequestAdmin;
    }
  }
}
