import request from "supertest";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app";

const jwtSecret = process.env.JWT_SECRET as string;

function sign(role: "admin" | "normal" | "limited"): string {
  return jwt.sign({ username: role, role }, jwtSecret, { expiresIn: "1h" });
}

describe("Locus permissions", () => {
  it("requires authentication", async () => {
    const app = createApp({
      locusService: {
        getLocus: async () => [],
      } as never,
    });

    const response = await request(app).get("/locus");
    expect(response.status).toBe(401);
  });

  it("blocks normal role from sideloading", async () => {
    const app = createApp({
      locusService: {
        getLocus: async () => [],
      } as never,
    });

    const response = await request(app)
      .get("/locus?sideload=locusMembers")
      .set("Authorization", `Bearer ${sign("normal")}`);

    expect(response.status).toBe(403);
  });

  it("blocks normal role from member filters", async () => {
    const app = createApp({
      locusService: {
        getLocus: async () => [],
      } as never,
    });

    const response = await request(app)
      .get("/locus?regionId=86118093")
      .set("Authorization", `Bearer ${sign("normal")}`);

    expect(response.status).toBe(403);
  });

  it("blocks limited role from disallowed regionId values", async () => {
    const app = createApp({
      locusService: {
        getLocus: async () => [],
      } as never,
    });

    const response = await request(app)
      .get("/locus?regionId=99999999")
      .set("Authorization", `Bearer ${sign("limited")}`);

    expect(response.status).toBe(403);
  });

  it("allows admin to sideload members", async () => {
    const mock = {
      getLocus: jest.fn(async () => []),
    } as never;

    const app = createApp({ locusService: mock });

    const response = await request(app)
      .get("/locus?sideload=locusMembers")
      .set("Authorization", `Bearer ${sign("admin")}`);

    expect(response.status).toBe(200);
    expect(mock.getLocus).toHaveBeenCalledWith(
      expect.objectContaining({ includeMembers: true }),
      "admin",
    );
  });
});
