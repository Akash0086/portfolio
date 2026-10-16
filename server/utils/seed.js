/**
 * Seed script.
 *   node utils/seed.js
 *
 * - Inserts sample projects (placeholder data — replace with your own).
 * - Creates the admin account from ADMIN_EMAIL / ADMIN_PASSWORD env vars.
 *   Uses Admin.create() so the bcrypt pre-save hashing hook actually runs.
 *   NEVER logs the password.
 *
 * Idempotent-ish: re-running will skip docs that already exist by title/email.
 */
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Project from "../models/Project.js";
import Admin from "../models/Admin.js";

const Projects = [
  {
    title: "Todo Management App",
    description:
      "Built a full-stack task management app where users create, update, delete, and organize tasks. Developed the REST APIs with Node.js and Express.js and stored tasks in MongoDB, with a React frontend.",
    techStack: ["Node.js", "Express.js", "MongoDB", "React", "JavaScript"],
    githubUrl: "https://github.com/Akash0086/ToDo-App",
    liveUrl: "",
    featured: false,
  },
  {
    title: "E-commerce Web Application",
    description:
      "Built a full-stack e-commerce application with React, Node.js, and Express.js: user authentication, product management, shopping cart, checkout, and order management. Uses MongoDB and MySQL for data storage and Stripe for payment processing.",
    techStack: [
      "Node.js",
      "Express.js",
      "React",
      "MongoDB",
      "MySQL",
      "JWT",
      "Stripe",
    ],
    githubUrl: "https://github.com/Akash0086/E_Commerce",
    liveUrl: "",
    featured: true,
  },
  {
    title: "Microservices with NATS",
    description:
      "Built a Node.js and Express.js microservices backend in which services communicate through NATS. Practiced splitting responsibilities into independent services, event-based messaging with JetStream, and running the services with Docker.",
    techStack: ["Node.js", "Express.js", "NATS", "JetStream", "Docker"],
    githubUrl:
      "https://github.com/Akash0086/microservices-user-notification-system",
    liveUrl: "",
    featured: false,
  },
  {
    title: "AI-Powered Stock Market Analysis Platform",
    description:
      "Built the backend for a stock analysis platform: Node.js and Express.js APIs that serve LSTM price predictions and SHAP explanations to the frontend, with MySQL and MongoDB storing structured data, predictions, and explanations. The model was developed separately.",
    techStack: ["Node.js", "Express.js", "FastAPI", "MySQL", "MongoDB"],
    githubUrl: "https://github.com/Akash0086/stock-analysis-project",
    liveUrl: "",
    featured: true,
  },
];

async function seed() {
  // Fail fast on missing env (the same check the app does).
  if (!process.env.MONGO_URI) {
    console.error("FATAL: MONGO_URI not set. Cannot seed.");
    process.exit(1);
  }

  await connectDB();

  // ---- Projects ----
  let inserted = 0;
  for (const p of Projects) {
    const exists = await Project.findOne({ title: p.title });
    if (exists) {
      console.log(`Project "${p.title}" already exists — skipping.`);
      continue;
    }
    await Project.create(p);
    inserted += 1;
    console.log(`Inserted project "${p.title}"`);
  }
  console.log(`Projects done. Inserted ${inserted} new project(s).`);

  // ---- Admin ----
  const email = (process.env.ADMIN_EMAIL || "").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn(
      "ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping admin creation. Set them in .env and re-run if you need admin login.",
    );
  } else {
    const exists = await Admin.findOne({ email });
    if (exists) {
      console.log(`Admin "${email}" already exists — skipping.`);
    } else {
      // FIX #4: Admin.create() triggers the pre("save") hook that hashes the password.
      // We deliberately do NOT log the password anywhere.
      await Admin.create({ email, password });
      console.log(`Admin "${email}" created.`);
    }
  }

  await mongoose.connection.close();
  console.log("Seed complete. Connection closed.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
