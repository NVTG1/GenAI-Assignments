import mongoose from "mongoose";

const criterionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  }
});

const rubricSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120
    },
    assignmentInstructions: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 10000
    },
    criteria: {
      type: [criterionSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: "At least one evaluation criterion is required."
      }
    }
  },
  { timestamps: true }
);

export default mongoose.model("Rubric", rubricSchema);
