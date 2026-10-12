import Message from "../models/Message.js";

// POST /api/contact — public, rate-limited at the route layer.
export async function submitContact(req, res, next) {
  try {
    const { name, email, message } = req.body;
    const saved = await Message.create({ name, email, message });
    return res.status(201).json({
      message: "Message received. Thanks for reaching out!",
      id: saved._id,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/contact?page=1&limit=20 — admin only, newest first.
export async function listMessages(req, res, next) {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

    const [items, total] = await Promise.all([
      Message.find()
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Message.countDocuments(),
    ]);

    return res.status(200).json({
      items,
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
}