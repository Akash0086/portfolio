import request from "supertest";
import jwt from "jsonwebtoken";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../models/Project.js", () => ({
  default: { find: vi.fn(), findById: vi.fn(), create: vi.fn(), findByIdAndDelete: vi.fn() },
}));
vi.mock("../models/Admin.js", () => ({
  default: { findById: vi.fn() },
}));

import Project from "../models/Project.js";
import Admin from "../models/Admin.js";
import app from "../app.js";

const token = () => jwt.sign({ id: "abc123" }, process.env.JWT_SECRET, { expiresIn: "1h" });
const auth = () => ({ Authorization: `Bearer ${token()}` });

const validProject = {
  title: "Test Project",
  description: "A short description.",
  techStack: ["Node.js", "Express.js"],
  githubUrl: "https://github.com/example/test-project",
  liveUrl: "",
  featured: false,
};

beforeEach(() => {
  Project.find.mockReset();
  Project.findById.mockReset();
  Project.create.mockReset();
  Project.findByIdAndDelete.mockReset();
  Admin.findById.mockReset();
  Admin.findById.mockResolvedValue({ _id: "abc123" }); // a valid admin exists
});

describe("GET /api/projects (public)", () => {
  it("returns the project list without needing a token", async () => {
    const list = [{ title: "A" }, { title: "B" }];
    const sort = vi.fn().mockResolvedValue(list);
    Project.find.mockReturnValue({ sort });

    const res = await request(app).get("/api/projects");
    expect(res.status).toBe(200);
    expect(res.body).toEqual(list);
    // Higher priority first, then newest first.
    expect(sort).toHaveBeenCalledWith({ priority: -1, createdAt: -1 });
  });

  it("returns 404 when the project id does not exist", async () => {
    Project.findById.mockResolvedValue(null);
    const res = await request(app).get("/api/projects/64b64b64b64b64b64b64b64b");
    expect(res.status).toBe(404);
  });

  it("returns 400 for a malformed id (database CastError)", async () => {
    Project.findById.mockRejectedValue(
      Object.assign(new Error("Cast failed"), { name: "CastError", path: "_id" })
    );
    const res = await request(app).get("/api/projects/123");
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Invalid _id");
  });
});

describe("protected project routes", () => {
  it("POST without a token returns 401 and never touches the database", async () => {
    const res = await request(app).post("/api/projects").send(validProject);
    expect(res.status).toBe(401);
    expect(Project.create).not.toHaveBeenCalled();
  });

  it("DELETE without a token returns 401", async () => {
    const res = await request(app).delete("/api/projects/64b64b64b64b64b64b64b64b");
    expect(res.status).toBe(401);
    expect(Project.findByIdAndDelete).not.toHaveBeenCalled();
  });

  it("POST with a token but no title returns 422", async () => {
    const res = await request(app)
      .post("/api/projects")
      .set(auth())
      .send({ description: "No title here" });
    expect(res.status).toBe(422);
    expect(res.body.errors.some((e) => e.field === "title")).toBe(true);
    expect(Project.create).not.toHaveBeenCalled();
  });

  it("POST with an invalid githubUrl returns 422", async () => {
    const res = await request(app)
      .post("/api/projects")
      .set(auth())
      .send({ ...validProject, githubUrl: "not a url" });
    expect(res.status).toBe(422);
    expect(res.body.errors.some((e) => e.field === "githubUrl")).toBe(true);
  });

  it("POST with a non-numeric priority returns 422", async () => {
    const res = await request(app)
      .post("/api/projects")
      .set(auth())
      .send({ ...validProject, priority: "high" });
    expect(res.status).toBe(422);
    expect(res.body.errors.some((e) => e.field === "priority")).toBe(true);
  });

  it("POST accepts a numeric priority", async () => {
    Project.create.mockResolvedValue({ _id: "p2", ...validProject, priority: 100 });
    const res = await request(app)
      .post("/api/projects")
      .set(auth())
      .send({ ...validProject, priority: 100 });
    expect(res.status).toBe(201);
  });

  it("POST with a description over 400 characters returns 422", async () => {
    const res = await request(app)
      .post("/api/projects")
      .set(auth())
      .send({ ...validProject, description: "x".repeat(401) });
    expect(res.status).toBe(422);
  });

  it("POST with a token and a valid body creates the project (201)", async () => {
    Project.create.mockResolvedValue({ _id: "p1", ...validProject });
    const res = await request(app).post("/api/projects").set(auth()).send(validProject);
    expect(res.status).toBe(201);
    expect(Project.create).toHaveBeenCalledTimes(1);
  });

  it("DELETE with a token removes the project", async () => {
    Project.findByIdAndDelete.mockResolvedValue({ _id: "p1" });
    const res = await request(app).delete("/api/projects/64b64b64b64b64b64b64b64b").set(auth());
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Project deleted");
  });
});
