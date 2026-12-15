import mongoose from "mongoose";
import StudyPlan from "../models/StudyPlan.js";
import StudyGoal from "../models/StudyGoal.js";
import { generateStudyPlan } from "../services/planner.service.js";

const DAY_MS = 24 * 60 * 60 * 1000;

function isValidId(id) {
  return typeof id === "string" && mongoose.isValidObjectId(id);
}

function getAvailableDays(deadlineValue) {
  const deadline = new Date(deadlineValue);

  if (Number.isNaN(deadline.getTime())) {
    return { error: "The study goal has an invalid deadline" };
  }

  const today = new Date();
  const todayUTC = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate()
  );

  const deadlineUTC = Date.UTC(
    deadline.getUTCFullYear(),
    deadline.getUTCMonth(),
    deadline.getUTCDate()
  );

  const days = Math.floor((deadlineUTC - todayUTC) / DAY_MS) + 1;

  if (days < 1) {
    return { error: "Study goal deadline has already passed" };
  }

  if (days > 30) {
    return { error: "Study plans support a maximum of 30 inclusive days" };
  }

  return { days };
}

function getGoalVersion(goal) {
  return goal.updatedAt.toISOString();
}

export async function previewPlan(req, res) {
  const { goalId } = req.body ?? {};

  if (!isValidId(goalId)) {
    return res.status(400).json({
      error: "A valid goalId is required",
    });
  }

  let goal;

  try {
    goal = await StudyGoal.findById(goalId);
  } catch (error) {
    console.error("Preview goal lookup failed:", error.message);
    return res.status(500).json({ error: "Database error" });
  }

  if (!goal) {
    return res.status(404).json({ error: "Study goal not found" });
  }

  const dateResult = getAvailableDays(goal.deadline);

  if (dateResult.error) {
    return res.status(400).json({ error: dateResult.error });
  }

  const days = dateResult.days;

  let generatedPlan;

  try {
    generatedPlan = await generateStudyPlan(goal, days);
  } catch (error) {
    console.error("Study plan generation failed:", error.message);
    return res.status(502).json({
      error: "AI service failed to generate a valid study plan",
    });
  }

  return res.status(200).json({
    goalId: goal._id.toString(),
    days,
    availableHours: days * goal.hoursPerDay,
    goalVersion: getGoalVersion(goal),
    generatedPlan,
  });
}

export async function confirmPlan(req, res) {
  const { goalId, goalVersion, generatedPlan } = req.body ?? {};

  if (!isValidId(goalId)) {
    return res.status(400).json({
      error: "A valid goalId is required",
    });
  }

  if (typeof goalVersion !== "string" || !goalVersion.trim()) {
    return res.status(400).json({
      error: "A valid goalVersion is required",
    });
  }

  if (
    typeof generatedPlan !== "string" ||
    !generatedPlan.trim() ||
    generatedPlan.length > 50000
  ) {
    return res.status(400).json({
      error: "generatedPlan must contain between 1 and 50000 characters",
    });
  }

  let goal;

  try {
    goal = await StudyGoal.findById(goalId);
  } catch (error) {
    console.error("Confirmation goal lookup failed:", error.message);
    return res.status(500).json({ error: "Database error" });
  }

  if (!goal) {
    return res.status(404).json({ error: "Study goal not found" });
  }

  if (goalVersion !== getGoalVersion(goal)) {
    return res.status(409).json({
      error: "This preview is outdated. Generate a new preview before confirming.",
    });
  }

  const dateResult = getAvailableDays(goal.deadline);

  if (dateResult.error) {
    return res.status(409).json({
      error: "The goal deadline is no longer valid. Generate a new preview.",
    });
  }

  try {
    const studyPlan = await StudyPlan.create({
      goalId: goal._id,
      title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
      generatedPlan: generatedPlan.trim(),
      source: "ai",
      tasks: [],
    });

    return res.status(201).json(studyPlan);
  } catch (error) {
    console.error("Saving confirmed plan failed:", error.message);
    return res.status(500).json({ error: "Failed to save study plan" });
  }
}

export async function listPlans(req, res) {
  res.json(
    await StudyPlan.find()
      .populate("goalId", "subject")
      .sort({ createdAt: -1 })
  );
}

export async function getPlan(req, res) {
  const plan = await StudyPlan.findById(req.params.id).populate("goalId", "subject");

  if (!plan) {
    return res.status(404).json({ error: "Plan not found" });
  }

  res.json(plan);
}

export async function createPlan(req, res) {
  const { goalId, title, generatedPlan, tasks = [] } = req.body;

  if (!await StudyGoal.exists({ _id: goalId })) {
    return res.status(404).json({ error: "Goal not found" });
  }

  res.status(201).json(
    await StudyPlan.create({
      goalId,
      title,
      generatedPlan,
      tasks,
      source: "manual",
    })
  );
}

export async function updatePlan(req, res) {
  const { title, generatedPlan, tasks } = req.body;

  const updates = Object.fromEntries(
    Object.entries({ title, generatedPlan, tasks })
      .filter(([, value]) => value !== undefined)
  );

  const plan = await StudyPlan.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true, runValidators: true }
  );

  if (!plan) {
    return res.status(404).json({ error: "Plan not found" });
  }

  res.json(plan);
}

export async function deletePlan(req, res) {
  if (!await StudyPlan.findByIdAndDelete(req.params.id)) {
    return res.status(404).json({ error: "Plan not found" });
  }

  res.status(204).end();
}
