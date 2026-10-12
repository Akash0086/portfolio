import { Router } from "express";
import rateLimit from "express-rate-limit";
import { body } from "express-validator";
import { login } from "../controllers/authController.js";
import { validate } from "../middleware/validate.js";

const router = Router();

// FIX #1: rate-limit admin login to 5 attempts / 15 min per IP (brute-force protection).
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts, please try again later." },
});

// Note: no normalizeEmail() on purpose. It rewrites addresses (for example it
// removes dots in Gmail), so a stored admin email could stop matching at login.
router.post(
  "/login",
  loginLimiter,
  [
    body("email").trim().isEmail().withMessage("A valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  login
);

export default router;