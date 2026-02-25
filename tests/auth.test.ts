import request from "supertest";
import { createApp } from "../src/app";

describe("Auth", () => {
  it("returns a token for valid credentials", async () => {
    const app = createApp({
      locusService: {
        getLocus: async () => [],
      } as never,
    });

    const response = await request(app).post("/auth/login").send({
      username: "admin",
      password: "admin123",
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.role).toBe("admin");
  });
});
