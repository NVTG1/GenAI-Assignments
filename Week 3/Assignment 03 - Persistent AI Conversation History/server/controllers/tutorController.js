import {
    SystemMessage,
    HumanMessage,
    AIMessage
} from "@langchain/core/messages";

import model from "../config/model.js";
import { TUTOR_SYSTEM_PROMPT } from "../prompts/tutorPrompt.js";

import {
    getHistory,
    addTurn,
    getConversations,
    getConversationMessages
} from "../services/conversationMemory.js";

// Send a message to the AI coding tutor.
export const chatWithTutor = async (req, res) => {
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

    const cleanPrompt = prompt.trim();

    // Step 1: Retrieve conversation history from MongoDB.
    let history;

    try {
        history = await getHistory(conversationId);
    } catch (error) {
        console.error("Database history error:", error.message);

        return res.status(500).json({
            error: "Unable to retrieve conversation history."
        });
    }

    // Convert stored messages into LangChain messages.
    const previousMessages = history.map((message) => {
        if (message.role === "user") {
            return new HumanMessage(message.content);
        }

        return new AIMessage(message.content);
    });

    // Prepare complete model input.
    const messages = [
        new SystemMessage(TUTOR_SYSTEM_PROMPT),
        ...previousMessages,
        new HumanMessage(cleanPrompt)
    ];

    console.log("\n--- MONGODB MEMORY MODEL INPUT ---");
    console.log("Conversation ID:", conversationId);
    console.log("Previous messages:", previousMessages.length);
    console.log("Current user prompt:", cleanPrompt);
    console.log("Total messages sent:", messages.length);

    // Step 2: Get the AI response.
    let response;

    try {
        const result = await model.invoke(messages);

        response = typeof result.content === "string"
            ? result.content
            : JSON.stringify(result.content);

        if (!response || !response.trim()) {
            return res.status(502).json({
                error: "The AI provider returned an empty response."
            });
        }
    } catch (error) {
        console.error("AI provider error:", error.message);

        return res.status(502).json({
            error: "Unable to get a response from the AI provider."
        });
    }

    // Step 3: Save the successful user/assistant pair.
    try {
        await addTurn(conversationId, cleanPrompt, response);

        console.log("Conversation successfully saved to MongoDB.");
    } catch (error) {
        console.error("Database save error:", error.message);

        return res.status(500).json({
            error: "The AI responded, but the conversation could not be saved."
        });
    }

    return res.status(200).json({
        conversationId,
        response
    });
};

// Get all saved conversations.
export const listConversations = async (req, res) => {
    try {
        const conversations = await getConversations();

        return res.status(200).json(conversations);
    } catch (error) {
        console.error("Conversation list error:", error.message);

        return res.status(500).json({
            error: "Unable to retrieve conversations."
        });
    }
};

// Get messages belonging to one conversation.
export const getMessages = async (req, res) => {
    const conversationId = req.params.id;

    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(conversationId)) {
        return res.status(400).json({
            error: "A valid conversationId is required."
        });
    }

    try {
        const messages = await getConversationMessages(conversationId);

        if (messages === null) {
            return res.status(404).json({
                error: "Conversation not found."
            });
        }

        return res.status(200).json({
            conversationId,
            messages
        });
    } catch (error) {
        console.error("Conversation messages error:", error.message);

        return res.status(500).json({
            error: "Unable to retrieve conversation messages."
        });
    }
};
