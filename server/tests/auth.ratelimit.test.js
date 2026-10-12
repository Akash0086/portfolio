import request from "supertest";
import { describe, it, expect, vi } from "vitest";

vi.mock("../models/Admin.js", () => ({
  default: { findOne: vi.fn(), findById: vi.fn() },
}));

import app from "../app.js";

// Own file on purpose: each test file gets a fresh app, so the rate-limit
// counter starts at zero here.
describe("login rate limiting", () => {
  it("blocks the 6th attempt within the window with 429", async () => {
    // 5 invalid requests are allowed (they fail validation with 422)...
    for (let i = 0; i < 5; i++) {
      const res = await request(app).post("/api/auth/login").send({ email: "bad", password: "" });
      expect(res.status).toBe(422);
    }

    // ...the 6th is stopped by the limiter before it reaches validation.
    const blocked = await request(app).post("/api/auth/login").send({ email: "bad", password: "" });
    expect(blocked.status).toBe(429);
    expect(blocked.body.message).toMatch(/too many login attempts/i);
  });
});