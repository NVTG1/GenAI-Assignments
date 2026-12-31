
import mongoose from "mongoose";

const practiceSetSchema = new mongoose.Schema(
  {
    profileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InterviewProfile",
      required: true
    },

    questionsText: {
      type: String,
      required: true,
      trim: true,
      minlength: 1
    }
  },
  {
    timestamps: true
  }
);

const PracticeSet = mongoose.model(
  "PracticeSet",
  practiceSetSchema
);

export default PracticeSet;
