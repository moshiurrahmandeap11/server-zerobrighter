import { Server } from "http";
import app from "./app";
import { env } from "./app/config/env";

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

const handleExit = () => {
  if (server) {
    server.close(() => {
      console.log("Server closed gracefully.");
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on("SIGTERM", handleExit);
process.on("SIGINT", handleExit);

bootstrap();
