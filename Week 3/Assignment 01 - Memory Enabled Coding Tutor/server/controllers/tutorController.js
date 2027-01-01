import {
    SystemMessage,
    HumanMessage,
    AIMessage
} from "@langchain/core/messages";

import model from "../config/model.js";
import { TUTOR_SYSTEM_PROMPT } from "../prompts/tutorPrompt.js";

import {
    getHistory,
    addTurn
} from "../services/conversationMemory.js";

export const chatWithTutor = async (req, res) => {
    try {
        const { conversationId, prompt } = req.body;

        // Validate conversation ID.
        if (
            typeof conversationId !== "string" ||
            !/^[a-zA-Z0-9_-]{1,100}$/.test(conversationId)
        ) {
            return res.status(400).json({
                error: "A valid conversationId is required."
            });
        }

        // Validate user prompt.
        if (typeof prompt !== "string" || !prompt.trim()) {
            return res.status(400).json({
                error: "A non-empty prompt is required."
            });
        }

        // Get history belonging only to this conversation.
        const history = getHistory(conversationId);

        // Convert stored messages into LangChain messages.
        const previousMessages = history.map(message => {
            if (message.role === "user") {
                return new HumanMessage(message.content);
            }

            return new AIMessage(message.content);
        });

        // Prepare the complete model input.
        const messages = [
            new SystemMessage(TUTOR_SYSTEM_PROMPT),
            ...previousMessages,
            new HumanMessage(prompt.trim())
        ];

        console.log("\n--- MAP MEMORY MODEL INPUT ---");
        console.log("Conversation ID:", conversationId);
        console.log("Previous messages:", previousMessages.length);
        console.log("Current user prompt:", prompt.trim());
        console.log("Total messages sent:", messages.length);

        // Get the AI response.
        const result = await model.invoke(messages);

        const response = typeof result.content === "string"
            ? result.content
            : JSON.stringify(result.content);

        // Do not store empty responses.
        if (!response || !response.trim()) {
            return res.status(502).json({
                error: "The AI provider returned an empty response."
            });
        }

        // Store messages only after a successful AI response.
        addTurn(conversationId, prompt.trim(), response);

        console.log("Messages stored for this conversation:",
            getHistory(conversationId).length
        );

        return res.status(200).json({
            conversationId,
            response
        });

    } catch (error) {
        console.error("Tutor error:", error.message);

        return res.status(502).json({
            error: "Unable to get a response from the AI provider."
        });
    }
};
