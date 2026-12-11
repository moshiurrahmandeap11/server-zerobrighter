import cookieParser from "cookie-parser";
import cors from "cors";
import express, { Application, Request, Response } from "express";
import path from "path";
import { env } from "./app/config/env.js";
import { globalErrorHandler } from "./app/middleware/globalErrorHandler.js";
import { notFound } from "./app/middleware/notFound.js";
import { IndexRoutes } from "./app/routes/index.js";

const app: Application = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.set("view engine", "ejs");
app.set("views", path.join(process.cwd(), "src/app/templates"));

const envAllowedOrigins = env.ALLOWED_ORIGINS
  ? env.ALLOWED_ORIGINS.split(",")
      .map((o) => o.trim())
      .filter(Boolean)
  : [];

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  env.FRONTEND_URL,
  ...envAllowedOrigins,
].filter(Boolean);

const corsOptions = {
  origin: (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void
  ) => {
    if (!origin) {
      return callback(null, true);
    }

    const isCustomDomain =
      env.NODE_ENV === "production"
        ? /^https:\/\/(?:[a-zA-Z0-9-]+\.)*moshiur\.pro(?::\d+)?$/.test(origin)
        : /^https?:\/\/(?:[a-zA-Z0-9-]+\.)*moshiur\.pro(?::\d+)?$/.test(origin);

    if (allowedOrigins.includes(origin) || isCustomDomain) {
      return callback(null, true);
    }

    callback(new Error(`CORS policy: Origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
    "Origin",
  ],
  exposedHeaders: ["Set-Cookie"],
  maxAge: 86400,
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1", IndexRoutes);

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Zero Brighter server is running!",
  });
});

app.use(notFound);
app.use(globalErrorHandler);

export default app;
