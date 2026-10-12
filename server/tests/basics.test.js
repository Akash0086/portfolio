import request from "supertest";
import { describe, it, expect } from "vitest";
import app from "../app.js";

describe("basic routes", () => {
  it("GET /api/health returns status ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("returns 404 for an unknown route", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Route not found");
  });
});

describe("CORS", () => {
  it("allows the configured client origin", async () => {
    const res = await request(app).get("/api/health").set("Origin", "http://localhost:5173");
    expect(res.status).toBe(200);
  });

  it("blocks any other origin with 403 and does not echo it back", async () => {
    const res = await request(app).get("/api/health").set("Origin", "http://evil.example");
    expect(res.status).toBe(403);
    expect(res.body.message).toBe("Origin not allowed by CORS");
    expect(JSON.stringify(res.body)).not.toContain("evil.example");
  });
});