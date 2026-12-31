
import { llm } from "./llm.service.js";

import {
  EVALUATOR_SYSTEM_PROMPT,
  buildEvaluatorPrompt
} from "../prompts/EvaluatorPrompt.js";

export async function evaluateInterviewAnswer(
  profile,
  question,
  answer
) {
  const prompt = buildEvaluatorPrompt(
    profile,
    question,
    answer
  );

  const messages = [
    {
      role: "system",
      content: EVALUATOR_SYSTEM_PROMPT
    },
    {
      role: "user",
      content: prompt
    }
  ];

  const result = await llm.invoke(messages);

  const feedback = result.text?.trim();

  if (!feedback) {
    throw new Error("AI returned empty evaluation feedback");
  }

  return feedback;
}
