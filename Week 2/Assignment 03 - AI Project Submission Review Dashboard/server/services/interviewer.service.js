
import { llm } from "./llm.service.js";

import {
  INTERVIEWER_SYSTEM_PROMPT,
  buildInterviewerPrompt
} from "../prompts/InterviewerPrompt.js";

export async function generateInterviewQuestions(
  profile,
  questionCount
) {
  const prompt = buildInterviewerPrompt(
    profile,
    questionCount
  );

  const messages = [
    {
      role: "system",
      content: INTERVIEWER_SYSTEM_PROMPT
    },
    {
      role: "user",
      content: prompt
    }
  ];

  const result = await llm.invoke(messages);

  const questionsText = result.text?.trim();

  if (!questionsText) {
    throw new Error("AI returned empty interview questions");
  }

  return questionsText;
}
