import { llm } from "./llm.service.js";
import { buildReviewPrompt } from "../prompts/ReviewPrompt.js";

export async function generateDraftReview(rubric, submission) {
  const prompt = buildReviewPrompt(rubric, submission);

  const response = await llm.invoke(prompt);

  let feedback = response.content;

  if (Array.isArray(feedback)) {
    feedback = feedback
      .map((item) =>
        typeof item === "string" ? item : item.text || ""
      )
      .join("\n");
  }

  if (typeof feedback !== "string" || !feedback.trim()) {
    throw new Error("The AI model returned an empty review.");
  }

  return feedback.trim();
}
