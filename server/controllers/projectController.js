import Project from "../models/Project.js";

// GET /api/projects  — public. Higher priority first, then newest first.
export async function getProjects(_req, res, next) {
  try {
    const projects = await Project.find().sort({ priority: -1, createdAt: -1 });
    return res.status(200).json(projects);
  } catch (err) {
    next(err);
  }
}

// GET /api/projects/:id — public.
export async function getProject(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    return res.status(200).json(project);
  } catch (err) {
    next(err);
  }
}

// POST /api/projects — admin only.
export async function createProject(req, res, next) {
  try {
    const project = await Project.create(req.body);
    return res.status(201).json(project);
  } catch (err) {
    next(err);
  }
}

// PUT /api/projects/:id — admin only.
// FIX #3: pass { new: true, runValidators: true } so the updated doc is returned
// and schema validators (required / maxlength / etc.) run on update, not just on create.
export async function updateProject(req, res, next) {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!project) return res.status(404).json({ message: "Project not found" });
    return res.status(200).json(project);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/projects/:id — admin only.
export async function deleteProject(req, res, next) {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    return res.status(200).json({ message: "Project deleted", id: req.params.id });
  } catch (err) {
    next(err);
  }
}
