import { validationResult } from "express-validator";

/**
 * Runs after an express-validator chain. If any validation rule failed,
 * respond with 422 and the list of errors. Otherwise continue.
 */
export function validate(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  return res.status(422).json({
    message: "Validation failed",
    errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
  });
}
