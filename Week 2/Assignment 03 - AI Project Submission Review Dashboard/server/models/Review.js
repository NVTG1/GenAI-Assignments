import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Submission",
      required: true
    },
    draftFeedback: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 30000
    },
    finalFeedback: {
      type: String,
      trim: true,
      default: "",
      maxlength: 30000
    },
    status: {
      type: String,
      enum: ["draft", "approved"],
      default: "draft"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Review", reviewSchema);
