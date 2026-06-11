import express from "express";
import cors from "cors";
import { authRouter } from "./auth/auth.routes.js";
import { boardsRouter } from "./boards/boards.routes.js";

// Builds the Express app. Exported separately from the server bootstrap so tests
// can import it without opening a port.
export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/auth", authRouter);
  app.use("/api/boards", boardsRouter);

  return app;
}
