import mongoose from "mongoose";
import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";

export async function createSubmission(req, res) {
  try {
    const { rubricId, projectName, summary, codeExcerpt = "" } = req.body;

    if (
      !rubricId ||
      !mongoose.isValidObjectId(rubricId) ||
      typeof projectName !== "string" ||
      typeof summary !== "string" ||
      typeof codeExcerpt !== "string" ||
      !projectName.trim() ||
      !summary.trim()
    ) {
      return res.status(400).json({
        message: "A valid rubricId, projectName and summary are required. codeExcerpt must be text."
      });
    }

    const rubric = await Rubric.findById(rubricId);

    if (!rubric) {
      return res.status(404).json({ message: "Rubric not found." });
    }

    const submission = await Submission.create({
      rubricId,
      projectName: projectName.trim(),
      summary: summary.trim(),
      codeExcerpt: codeExcerpt.trim()
    });

    return res.status(201).json({
      message: "Submission created successfully.",
      submission
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    console.error("Create submission error:", error);
    return res.status(500).json({ message: "Could not create submission." });
  }
}

export async function getSubmissions(req, res) {
  try {
    const submissions = await Submission.find()
      .populate("rubricId", "title")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: submissions.length,
      submissions
    });
  } catch (error) {
    console.error("Get submissions error:", error);
    return res.status(500).json({ message: "Could not load submissions." });
  }
}
