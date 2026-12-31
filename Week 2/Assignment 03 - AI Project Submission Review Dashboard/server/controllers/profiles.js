
import mongoose from "mongoose";
import InterviewProfile from "../models/InterviewProfile.js";

// Create a new interview profile
export async function createProfile(req, res) {
  try {
    const { role, experienceLevel, topics } = req.body;

    // Validate role
    if (
      typeof role !== "string" ||
      role.trim().length < 2
    ) {
      return res.status(400).json({
        error: "A valid role is required"
      });
    }

    // Validate experience level
    const allowedLevels = [
      "Beginner",
      "Intermediate",
      "Advanced"
    ];

    if (!allowedLevels.includes(experienceLevel)) {
      return res.status(400).json({
        error: "Experience level must be Beginner, Intermediate or Advanced"
      });
    }

    // Validate topics
    if (
      !Array.isArray(topics) ||
      topics.length === 0 ||
      !topics.every(
        topic =>
          typeof topic === "string" &&
          topic.trim().length > 0
      )
    ) {
      return res.status(400).json({
        error: "At least one nonempty topic is required"
      });
    }

    const profile = await InterviewProfile.create({
      role: role.trim(),
      experienceLevel,
      topics: topics.map(topic => topic.trim())
    });

    return res.status(201).json(profile);

  } catch (error) {
    console.error("Create profile error:", error.name);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        error: error.message
      });
    }

    return res.status(500).json({
      error: "Failed to create interview profile"
    });
  }
}

// Get all interview profiles
export async function getProfiles(req, res) {
  try {
    const profiles = await InterviewProfile.find()
      .sort({ createdAt: -1 });

    return res.status(200).json(profiles);

  } catch (error) {
    console.error("Get profiles error:", error.name);

    return res.status(500).json({
      error: "Failed to fetch interview profiles"
    });
  }
}
