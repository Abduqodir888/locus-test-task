import "reflect-metadata";
import { createApp } from "./app";
import { env } from "./config/env";
import { dataSource } from "./db/data-source";

async function startServer(): Promise<void> {
  try {
    await dataSource.initialize();
    const app = createApp();
    app.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`Server listening on port ${env.port}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

void startServer();
