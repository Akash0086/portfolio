import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: 400,
    },
    techStack: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 12,
        message: "A project can have at most 12 tech-stack tags.",
      },
    },
    githubUrl: {
      type: String,
      trim: true,
      default: "",
    },
    liveUrl: {
      type: String,
      trim: true,
      default: "",
    },
    featured: {
      type: Boolean,
      default: false,
    },
    // Display order: HIGHER numbers are shown FIRST. Projects without a
    // priority (older documents) come after all projects that have one.
    priority: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// getProjects sorts by priority (high first), then newest first; index that sort.
projectSchema.index({ priority: -1, createdAt: -1 });

export default mongoose.model("Project", projectSchema);
