import mongoose from "mongoose";

import Submission from "../models/Submission.js";
import Rubric from "../models/Rubric.js";
import Review from "../models/Review.js";

import { generateDraftReview } from "../services/reviewer.service.js";

export async function createReview(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid submission ID."
      });
    }

    const submission = await Submission.findById(id);

    if (!submission) {
      return res.status(404).json({
        message: "Submission not found."
      });
    }

    const rubric = await Rubric.findById(submission.rubricId);

    if (!rubric) {
      return res.status(404).json({
        message: "Rubric associated with this submission was not found."
      });
    }

    let draftFeedback;

    try {
      draftFeedback = await generateDraftReview(rubric, submission);
    } catch (error) {
      console.error("AI review generation failed:", error);

      return res.status(502).json({
        message: "AI review generation failed. No review was saved."
      });
    }

    const review = await Review.create({
      submissionId: submission._id,
      draftFeedback,
      status: "draft"
    });

    return res.status(201).json({
      message: "Draft review generated successfully.",
      review
    });
  } catch (error) {
    console.error("Create review error:", error);

    return res.status(500).json({
      message: "Could not create review."
    });
  }
}

export async function getSubmissionReviews(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid submission ID."
      });
    }

    const submission = await Submission.findById(id);

    if (!submission) {
      return res.status(404).json({
        message: "Submission not found."
      });
    }

    const reviews = await Review.find({ submissionId: id })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: reviews.length,
      reviews
    });
  } catch (error) {
    console.error("Get reviews error:", error);

    return res.status(500).json({
      message: "Could not load reviews."
    });
  }
}

export async function approveReview(req, res) {
  try {
    const { id } = req.params;
    const { finalFeedback } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid review ID."
      });
    }

    if (
      typeof finalFeedback !== "string" ||
      !finalFeedback.trim()
    ) {
      return res.status(400).json({
        message: "Final feedback is required."
      });
    }

    if (finalFeedback.trim().length > 30000) {
      return res.status(400).json({
        message: "Final feedback cannot exceed 30000 characters."
      });
    }

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        message: "Review not found."
      });
    }

    if (review.status === "approved") {
      return res.status(409).json({
        message: "This review has already been approved."
      });
    }

    review.finalFeedback = finalFeedback.trim();
    review.status = "approved";

    await review.save();

    await Submission.findByIdAndUpdate(
      review.submissionId,
      { status: "reviewed" }
    );

    return res.status(200).json({
      message: "Review approved successfully.",
      review
    });
  } catch (error) {
    console.error("Approve review error:", error);

    return res.status(500).json({
      message: "Could not approve review."
    });
  }
}
