import request from "supertest";
import jwt from "jsonwebtoken";
import { describe, it, expect, vi, beforeEach } from "vitest";

// Replace the real Admin model with a fake one, so no database is needed.
vi.mock("../models/Admin.js", () => ({
  default: { findOne: vi.fn(), findById: vi.fn() },
}));

import Admin from "../models/Admin.js";
import app from "../app.js";

// The login route allows only 5 requests per 15 minutes per IP, and every
// request counts, even invalid ones. This file sends exactly 5.
// (The "too many attempts" case is tested in auth.ratelimit.test.js.)

// Admin.findOne(...).select("+password") is how the controller loads the admin.
function mockFindOneReturning(admin) {
  Admin.findOne.mockReturnValue({ select: vi.fn().mockResolvedValue(admin) });
}

describe("POST /api/auth/login", () => {
  beforeEach(() => {
    Admin.findOne.mockReset();
  });

  it("rejects an invalid email with 422", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "not-an-email", password: "x" });
    expect(res.status).toBe(422);
    expect(res.body.errors[0].field).toBe("email");
    expect(Admin.findOne).not.toHaveBeenCalled();
  });

  it("rejects a missing password with 422", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "admin@test.com" });
    expect(res.status).toBe(422);
    expect(res.body.errors.some((e) => e.field === "password")).toBe(true);
  });

  it("returns 401 'Invalid credentials' for an unknown user", async () => {
    mockFindOneReturning(null);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@test.com", password: "whatever" });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Invalid credentials");
  });

  it("returns the same 401 message for a wrong password", async () => {
    mockFindOneReturning({
      _id: "abc123",
      email: "admin@test.com",
      matchPassword: vi.fn().mockResolvedValue(false),
    });
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@test.com", password: "wrong" });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Invalid credentials");
  });

  it("returns a valid JWT on success and does not rewrite a dotted Gmail address", async () => {
    mockFindOneReturning({
      _id: "abc123",
      email: "john.doe@gmail.com",
      matchPassword: vi.fn().mockResolvedValue(true),
    });
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "john.doe@gmail.com", password: "correct" });

    expect(res.status).toBe(200);
    expect(res.body.admin.email).toBe("john.doe@gmail.com");
    expect(res.body.password).toBeUndefined();

    // The token must be signed with our secret and carry the admin id.
    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(decoded.id).toBe("abc123");

    // The email looked up in the database kept its dots.
    expect(Admin.findOne).toHaveBeenCalledWith({ email: "john.doe@gmail.com" });
  });
});