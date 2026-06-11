import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";

// End-to-end API tests against a real (test) database.
// Run `npx prisma migrate deploy` with a test DATABASE_URL before these.
const app = createApp();
const unique = `t${Date.now()}@test.dev`;
let token = "";

describe("auth + boards flow", () => {
  it("registers a new user and returns a token", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: unique, password: "password123", name: "Tester" });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    token = res.body.token;
  });

  it("rejects board access without a token", async () => {
    const res = await request(app).get("/api/boards");
    expect(res.status).toBe(401);
  });

  it("creates a board seeded with three columns", async () => {
    const create = await request(app)
      .post("/api/boards")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Test Board" });
    expect(create.status).toBe(201);

    const full = await request(app)
      .get(`/api/boards/${create.body.id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(full.body.columns).toHaveLength(3);
  });
});
