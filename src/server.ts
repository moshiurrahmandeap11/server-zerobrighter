import { Server } from "http";
import app from "./app.js";
import { env } from "./app/config/env.js";
import { prisma } from "./app/lib/prisma.js";

const PORT = env.PORT || 7060;
let server: Server;

const bootstrap = async () => {
  try {
    server = app.listen(PORT, () => {
      console.log(`Zero Brighter server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

const handleExit = async () => {
  if (server) {
    server.close(async () => {
      await prisma.$disconnect();
      console.log("Server closed gracefully.");
      process.exit(0);
    });
  } else {
    await prisma.$disconnect();
    process.exit(0);
  }
};

process.on("SIGTERM", handleExit);
process.on("SIGINT", handleExit);
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
  handleExit();
});
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});

bootstrap();
