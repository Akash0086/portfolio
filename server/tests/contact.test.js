import request from "supertest";
import jwt from "jsonwebtoken";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../models/Message.js", () => ({
  default: { create: vi.fn(), find: vi.fn(), countDocuments: vi.fn() },
}));
vi.mock("../models/Admin.js", () => ({
  default: { findById: vi.fn() },
}));
vi.mock("../utils/notify.js", () => ({
  sendContactNotification: vi.fn().mockResolvedValue({ sent: true }),
}));

import { sendContactNotification } from "../utils/notify.js";
import Message from "../models/Message.js";
import Admin from "../models/Admin.js";
import app from "../app.js";

const validToken = () => jwt.sign({ id: "abc123" }, process.env.JWT_SECRET, { expiresIn: "1h" });

// The contact form allows 5 posts per 15 minutes per IP. This file sends 3.
describe("POST /api/contact (public)", () => {
  beforeEach(() => {
    Message.create.mockReset();
    sendContactNotification.mockClear();
  });

  it("rejects an empty or invalid body with 422 and field errors", async () => {
    const res = await request(app).post("/api/contact").send({ name: "", email: "nope", message: "" });
    expect(res.status).toBe(422);
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(["name", "email", "message"]));
    expect(Message.create).not.toHaveBeenCalled();
    expect(sendContactNotification).not.toHaveBeenCalled();
  });

  it("saves a valid message and keeps the email exactly as typed", async () => {
    Message.create.mockResolvedValue({ _id: "m1" });
    const res = await request(app)
      .post("/api/contact")
      .send({ name: "Jane", email: "jane.recruiter@gmail.com", message: "Hello" });

    expect(res.status).toBe(201);
    expect(Message.create).toHaveBeenCalledWith({
      name: "Jane",
      email: "jane.recruiter@gmail.com", // dots are not removed
      message: "Hello",
    });
    expect(sendContactNotification).toHaveBeenCalledWith({
      name: "Jane",
      email: "jane.recruiter@gmail.com",
      message: "Hello",
    });
  });

  it("still saves and answers 201 even if sending the email fails", async () => {
    Message.create.mockResolvedValue({ _id: "m2" });
    sendContactNotification.mockRejectedValueOnce(new Error("email service down"));

    const res = await request(app)
      .post("/api/contact")
      .send({ name: "Sam", email: "sam@test.com", message: "Hi" });

    expect(res.status).toBe(201);
    expect(Message.create).toHaveBeenCalledTimes(1);
  });

  it("rejects a message longer than 2000 characters", async () => {
    const res = await request(app)
      .post("/api/contact")
      .send({ name: "Jane", email: "jane@test.com", message: "x".repeat(2001) });
    expect(res.status).toBe(422);
  });
});

describe("GET /api/contact (admin only)", () => {
  beforeEach(() => {
    Message.find.mockReset();
    Message.countDocuments.mockReset();
    Admin.findById.mockReset();
  });

  it("returns 401 without a token", async () => {
    const res = await request(app).get("/api/contact");
    expect(res.status).toBe(401);
  });

  it("returns 401 for a garbage token", async () => {
    const res = await request(app).get("/api/contact").set("Authorization", "Bearer abc");
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/invalid token/i);
  });

  it("returns 401 for an expired token", async () => {
    const expired = jwt.sign({ id: "abc123" }, process.env.JWT_SECRET, { expiresIn: -10 });
    const res = await request(app).get("/api/contact").set("Authorization", `Bearer ${expired}`);
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/expired/i);
  });

  it("returns 401 if the admin no longer exists", async () => {
    Admin.findById.mockResolvedValue(null);
    const res = await request(app).get("/api/contact").set("Authorization", `Bearer ${validToken()}`);
    expect(res.status).toBe(401);
  });

  it("returns paginated messages for a valid admin token", async () => {
    Admin.findById.mockResolvedValue({ _id: "abc123", email: "admin@test.com" });
    const items = [{ name: "Jane", email: "jane@test.com", message: "Hi" }];
    const chain = {
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue(items),
    };
    Message.find.mockReturnValue(chain);
    Message.countDocuments.mockResolvedValue(1);

    const res = await request(app).get("/api/contact").set("Authorization", `Bearer ${validToken()}`);

    expect(res.status).toBe(200);
    expect(res.body.items).toEqual(items);
    expect(res.body.total).toBe(1);
    expect(res.body.page).toBe(1);
    expect(chain.sort).toHaveBeenCalledWith({ createdAt: -1 }); // newest first
  });

  it("caps the page size at 100", async () => {
    Admin.findById.mockResolvedValue({ _id: "abc123" });
    const chain = {
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([]),
    };
    Message.find.mockReturnValue(chain);
    Message.countDocuments.mockResolvedValue(0);

    const res = await request(app)
      .get("/api/contact?limit=100000")
      .set("Authorization", `Bearer ${validToken()}`);

    expect(res.status).toBe(200);
    expect(chain.limit).toHaveBeenCalledWith(100);
  });
});