
import mongoose from "mongoose";

const interviewProfileSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: true,
      trim: true,
      minlength: 2
    },

    experienceLevel: {
      type: String,
      required: true,
      enum: ["Beginner", "Intermediate", "Advanced"]
    },

    topics: {
      type: [String],
      required: true,
      validate: {
        validator: function (topics) {
          return (
            Array.isArray(topics) &&
            topics.length > 0 &&
            topics.every(
              topic =>
                typeof topic === "string" &&
                topic.trim().length > 0
            )
          );
        },
        message: "At least one nonempty topic is required"
      }
    }
  },
  {
    timestamps: true
  }
);

const InterviewProfile = mongoose.model(
  "InterviewProfile",
  interviewProfileSchema
);

export default InterviewProfile;
