import "dotenv/config";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

console.log("ACTUAL GEMINI MODEL:", modelName);

const model = new ChatGoogleGenerativeAI({
    model: modelName,
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.3
});

export default model;