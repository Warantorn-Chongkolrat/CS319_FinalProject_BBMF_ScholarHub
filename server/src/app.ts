import express, { type Express } from "express";
import cors from "cors";
import { env } from "./config/env";
import apiRoutes from "./routes";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware";

export function createApp(): Express {
  const app = express();

  app.use(cors({ origin: env.clientUrl })); // ให้ frontend (Vite port 5173) เรียก API ได้
  app.use(express.json()); // อ่าน body ที่เป็น JSON

  app.use("/api", apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
