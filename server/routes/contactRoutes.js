import { Router } from "express";
import rateLimit from "express-rate-limit";
import { body } from "express-validator";
import { submitContact, listMessages } from "../controllers/contactController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

// Limit contact-form submissions to 5 per 15 min per IP to prevent spam/abuse.
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many messages from this IP, please try again later." },
});

// Public: submit a message.
// Note: no normalizeEmail() on purpose — it rewrites addresses (e.g. removes
// dots in Gmail), which can break replying to the sender.
router.post(
  "/",
  contactLimiter,
  [
    body("name").trim().notEmpty().withMessage("Name is required").isLength({ max: 80 }),
    body("email")
      .trim()
      .isEmail()
      .withMessage("A valid email is required")
      .isLength({ max: 254 }),
    body("message").trim().notEmpty().withMessage("Message is required").isLength({ max: 2000 }),
  ],
  validate,
  submitContact
);

// Admin only: read received messages (JWT required).
router.get("/", protect, listMessages);

export default router;