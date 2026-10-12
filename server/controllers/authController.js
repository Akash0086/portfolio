import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

/**
 * POST /api/auth/login
 * Body: { email, password }
 * Returns: { token, admin: { id, email } }
 *
 * The login route itself is rate-limited (5 attempts / 15 min) at the route layer
 * to slow down brute-force attacks on the admin account.
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Need the password field for comparison — it's `select: false` by default.
    const admin = await Admin.findOne({ email: (email || "").toLowerCase() }).select("+password");
    if (!admin) {
      // Same message for "no user" and "wrong password" to avoid user enumeration.
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_EXPIRES_IN || "2h";

    const token = jwt.sign({ id: admin._id }, secret, { expiresIn });

    return res.status(200).json({
      token,
      admin: { id: admin._id, email: admin.email },
    });
  } catch (err) {
    next(err);
  }
}
