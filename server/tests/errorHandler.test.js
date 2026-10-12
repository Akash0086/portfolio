import { describe, it, expect, vi, afterEach } from "vitest";
import { errorHandler } from "../middleware/errorHandler.js";

// Run the handler with a fake response and return what it would have sent.
function run(err) {
  const res = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  errorHandler(err, {}, res, () => {});
  return res;
}

describe("errorHandler", () => {
  const originalEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
    vi.restoreAllMocks();
  });

  it("hides internal 500 details in production", () => {
    vi.spyOn(console, "error").mockImplementation(() => {}); // keep test output clean
    process.env.NODE_ENV = "production";
    const res = run(new Error("connect ECONNREFUSED 10.0.0.5:27017"));
    expect(res.statusCode).toBe(500);
    expect(res.body.message).toBe("Internal server error");
  });

  it("shows the real 500 message outside production (easier debugging)", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    process.env.NODE_ENV = "development";
    const res = run(new Error("something broke"));
    expect(res.statusCode).toBe(500);
    expect(res.body.message).toBe("something broke");
  });

  it("keeps intentional 4xx messages in production", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    process.env.NODE_ENV = "production";
    const res = run(Object.assign(new Error("Origin not allowed by CORS"), { status: 403 }));
    expect(res.statusCode).toBe(403);
    expect(res.body.message).toBe("Origin not allowed by CORS");
  });

  it("maps a duplicate-key error to 409", () => {
    const res = run(Object.assign(new Error("dup"), { code: 11000, keyValue: { email: "a@b.com" } }));
    expect(res.statusCode).toBe(409);
  });

  it("maps a Mongoose validation error to 422 with field details", () => {
    const err = Object.assign(new Error("invalid"), {
      name: "ValidationError",
      errors: { title: { path: "title", message: "Title is required" } },
    });
    const res = run(err);
    expect(res.statusCode).toBe(422);
    expect(res.body.errors).toEqual([{ field: "title", message: "Title is required" }]);
  });
});