import mongoose from "mongoose";
import AnswerReview from "../models/AnswerReview.js";

import {
  evaluateInterviewAnswer
} from "../services/evaluator.service.js";
import InterviewProfile from "../models/InterviewProfile.js";
import PracticeSet from "../models/PracticeSet.js";

import {
  generateInterviewQuestions
} from "../services/interviewer.service.js";


export async function generatePractice(req, res) {

  const { profileId, questionCount } = req.body;

  // 1. Validate profile ID
  if (
    typeof profileId !== "string" ||
    !/^[0-9a-fA-F]{24}$/.test(profileId)
  ) {
    return res.status(400).json({
      message: "A valid profileId is required"
    });
  }

  // 2. Validate question count
  if (
    !Number.isInteger(questionCount) ||
    questionCount < 1 ||
    questionCount > 10
  ) {
    return res.status(400).json({
      message: "questionCount must be an integer between 1 and 10"
    });
  }

  // 3. Find the saved profile
  let profile;

  try {
    profile = await InterviewProfile.findById(profileId);
  } catch (error) {
    console.error("Profile lookup error:", error);

    return res.status(500).json({
      message: "Database error while finding profile"
    });
  }

  if (!profile) {
    return res.status(404).json({
      message: "Interview profile not found"
    });
  }

  // 4. Generate questions using Gemini
  let questionsText;

  try {
    questionsText = await generateInterviewQuestions(
      profile,
      questionCount
    );

    if (
      typeof questionsText !== "string" ||
      !questionsText.trim()
    ) {
      throw new Error("AI returned empty questions");
    }

  } catch (error) {
    console.error("Question generation error:", error);

    return res.status(502).json({
      message: "Failed to generate interview questions"
    });
  }

  // 5. Save generated questions in MongoDB
  try {
    const practiceSet = await PracticeSet.create({
      profileId: profile._id,
      questionsText: questionsText.trim()
    });

    return res.status(201).json({
      message: "Practice questions generated successfully",
      practiceSet
    });

  } catch (error) {
    console.error("Practice set database error:", error);

    return res.status(500).json({
      message: "Failed to save practice questions"
    });
  }
}

export async function reviewAnswer(req, res) {

  const { profileId, question, answer } = req.body;

  // 1. Validate profile ID
  if (
    typeof profileId !== "string" ||
    !/^[0-9a-fA-F]{24}$/.test(profileId)
  ) {
    return res.status(400).json({
      message: "A valid profileId is required"
    });
  }

  // 2. Validate question
  if (
    typeof question !== "string" ||
    !question.trim()
  ) {
    return res.status(400).json({
      message: "A valid question is required"
    });
  }

  // 3. Validate candidate answer
  if (
    typeof answer !== "string" ||
    !answer.trim()
  ) {
    return res.status(400).json({
      message: "A valid answer is required"
    });
  }

  // 4. Find candidate profile
  let profile;

  try {
    profile = await InterviewProfile.findById(profileId);

  } catch (error) {
    console.error("Profile lookup error:", error);

    return res.status(500).json({
      message: "Database error while finding profile"
    });
  }

  if (!profile) {
    return res.status(404).json({
      message: "Interview profile not found"
    });
  }

  // 5. Evaluate answer using Gemini
  let feedback;

  try {
    feedback = await evaluateInterviewAnswer(
      profile,
      question.trim(),
      answer.trim()
    );

    if (
      typeof feedback !== "string" ||
      !feedback.trim()
    ) {
      throw new Error("AI returned empty feedback");
    }

  } catch (error) {
    console.error("Answer evaluation error:", error);

    return res.status(502).json({
      message: "Failed to evaluate candidate answer"
    });
  }

  // 6. Save successful evaluation
  try {
    const review = await AnswerReview.create({
      profileId: profile._id,
      question: question.trim(),
      answer: answer.trim(),
      feedback: feedback.trim()
    });

    return res.status(201).json({
      message: "Answer evaluated successfully",
      review
    });

  } catch (error) {
    console.error("Answer review database error:", error);

    return res.status(500).json({
      message: "Failed to save answer review"
    });
  }
}
