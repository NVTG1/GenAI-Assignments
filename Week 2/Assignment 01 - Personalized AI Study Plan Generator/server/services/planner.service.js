import { llm } from "./llm.service.js";
import {
  STUDY_PLANNER_SYSTEM_PROMPT,
  buildStudyPlannerPrompt,
} from "../prompts/GoalPrompt.js";

export async function generateStudyPlan(goal, days) {
  const prompt = buildStudyPlannerPrompt(goal, days);

  const result = await llm.invoke([
    {
      role: "system",
      content: STUDY_PLANNER_SYSTEM_PROMPT,
    },
    {
      role: "user",
      content: prompt,
    },
  ]);

  let generatedPlan = "";

  if (typeof result.text === "string") {
    generatedPlan = result.text.trim();
  } else if (Array.isArray(result.content)) {
    generatedPlan = result.content
      .map((part) =>
        typeof part === "string" ? part : part.text || ""
      )
      .join("\n")
      .trim();
  }

  if (!generatedPlan) {
    throw new Error("AI returned an empty study plan");
  }

  if (generatedPlan.length > 50000) {
    throw new Error("AI study plan exceeded the 50000 character limit");
  }

  return generatedPlan;
}
