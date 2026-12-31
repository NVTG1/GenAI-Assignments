
import mongoose from "mongoose";

const answerReviewSchema = new mongoose.Schema(
  {
    profileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InterviewProfile",
      required: true
    },

    question: {
      type: String,
      required: true,
      trim: true,
      minlength: 1
    },

    answer: {
      type: String,
      required: true,
      trim: true,
      minlength: 1
    },

    feedback: {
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

const AnswerReview = mongoose.model(
  "AnswerReview",
  answerReviewSchema
);

export default AnswerReview;
