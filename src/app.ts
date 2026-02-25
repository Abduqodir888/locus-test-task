import "reflect-metadata";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { createAuthRouter } from "./auth/auth.router";
import { authMiddleware } from "./auth/auth.middleware";
import { dataSource } from "./db/data-source";
import { createLocusRouter } from "./locus/locus.router";
import { LocusService } from "./locus/locus.service";
import { swaggerSpec } from "./swagger";

export type AppOptions = {
  locusService?: LocusService;
};

export function createApp(options: AppOptions = {}): express.Express {
  const app = express();
  const locusService = options.locusService ?? new LocusService(dataSource);

  app.use(express.json({ limit: "1mb" }));
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use(createAuthRouter());
  app.use(authMiddleware, createLocusRouter(locusService));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  return app;
}
