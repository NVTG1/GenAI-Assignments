import InterviewProfile from "../models/InterviewProfile.js";
import AnswerReview from "../models/AnswerReview.js";

export async function getProfileReviews(req, res) {
  const { id } = req.params;

  // Validate profile ID
  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    return res.status(400).json({
      message: "Invalid profile ID"
    });
  }

  try {
    // Find the interview profile
    const profile = await InterviewProfile.findById(id);

    if (!profile) {
      return res.status(404).json({
        message: "Interview profile not found"
      });
    }

    // Get all reviews for this profile
    const reviews = await AnswerReview.find({
      profileId: id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Review history retrieved successfully",
      count: reviews.length,
      reviews
    });

  } catch (error) {
    console.error("Review history error:", error);

    return res.status(500).json({
      message: "Failed to retrieve review history"
    });
  }
}
