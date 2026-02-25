import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.string().optional().default("3000"),
  DB_HOST: z.string(),
  DB_PORT: z.string().optional().default("5432"),
  DB_NAME: z.string(),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  JWT_SECRET: z.string(),
  JWT_EXPIRES_IN: z.string().optional().default("1h"),
});

const parsed = envSchema.parse(process.env);

export const env = {
  port: Number(parsed.PORT),
  dbHost: parsed.DB_HOST,
  dbPort: Number(parsed.DB_PORT),
  dbName: parsed.DB_NAME,
  dbUser: parsed.DB_USER,
  dbPassword: parsed.DB_PASSWORD,
  jwtSecret: parsed.JWT_SECRET,
  jwtExpiresIn: parsed.JWT_EXPIRES_IN,
};
