import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    rubricId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rubric",
      required: true
    },
    projectName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 12000
    },
    codeExcerpt: {
      type: String,
      trim: true,
      default: "",
      maxlength: 20000
    },
    status: {
      type: String,
      enum: ["pending", "reviewed"],
      default: "pending"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Submission", submissionSchema);
