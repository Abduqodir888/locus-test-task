import { DataSource } from "typeorm";
import { env } from "../config/env";
import { RncLocus } from "../entities/rnc-locus.entity";
import { RncLocusMember } from "../entities/rnc-locus-member.entity";

export const dataSource = new DataSource({
  type: "postgres",
  host: env.dbHost,
  port: env.dbPort,
  username: env.dbUser,
  password: env.dbPassword,
  database: env.dbName,
  entities: [RncLocus, RncLocusMember],
  synchronize: false,
  logging: false,
});
