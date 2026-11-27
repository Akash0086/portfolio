import { Router } from "express";
import { body } from "express-validator";
import {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
} from "../controllers/projectController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

// All routes are /api/projects (mounted in app.js).

// Public: list & single.
router.get("/", getProjects);
router.get("/:id", getProject);

// Admin-only: create / update / delete.
// Note: optional({ values: "falsy" }) lets an empty string ("") through for the
// URL fields (e.g. a project with no live site yet). Plain .optional() only
// skips fields that are missing, so "" used to fail the isURL() check.
router.post(
  "/",
  protect,
  [
    body("title").trim().notEmpty().withMessage("Title is required").isLength({ max: 120 }),
    body("description").trim().notEmpty().withMessage("Description is required").isLength({ max: 400 }),
    body("techStack").optional().isArray().withMessage("techStack must be an array of strings"),
    body("githubUrl")
      .optional({ values: "falsy" })
      .trim()
      .isURL()
      .withMessage("githubUrl must be a valid URL"),
    body("liveUrl")
      .optional({ values: "falsy" })
      .trim()
      .isURL()
      .withMessage("liveUrl must be a valid URL"),
    body("featured").optional().isBoolean(),
    body("priority").optional().isInt().withMessage("priority must be a whole number"),
  ],
  validate,
  createProject
);

router.put(
  "/:id",
  protect,
  [
    body("title").optional().trim().notEmpty().isLength({ max: 120 }),
    body("description").optional().trim().notEmpty().isLength({ max: 400 }),
    body("techStack").optional().isArray(),
    body("githubUrl").optional({ values: "falsy" }).trim().isURL(),
    body("liveUrl").optional({ values: "falsy" }).trim().isURL(),
    body("featured").optional().isBoolean(),
    body("priority").optional().isInt().withMessage("priority must be a whole number"),
  ],
  validate,
  updateProject
);

router.delete("/:id", protect, deleteProject);

export default router;
