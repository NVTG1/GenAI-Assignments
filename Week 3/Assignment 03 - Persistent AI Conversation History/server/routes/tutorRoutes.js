import express from "express";

import {
    chatWithTutor,
    listConversations,
    getMessages
} from "../controllers/tutorController.js";

import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

const router = express.Router();

// Send a message to the coding tutor.
router.post("/chat", chatWithTutor);

// Get all saved conversations.
router.get("/conversations", listConversations);

// Get messages from one conversation.
router.get("/conversations/:id/messages", getMessages);

// Delete one conversation and its messages.
router.delete("/conversations/:id", async (req, res) => {
    const conversationId = req.params.id;

    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(conversationId)) {
        return res.status(400).json({
            error: "A valid conversationId is required."
        });
    }

    try {
        const conversation = await Conversation.findByIdAndDelete(
            conversationId
        );

        if (!conversation) {
            return res.status(404).json({
                error: "Conversation not found."
            });
        }

        await Message.deleteMany({ conversationId });

        return res.status(204).send();
    } catch (error) {
        console.error("Conversation deletion error:", error.message);

        return res.status(500).json({
            error: "Unable to delete conversation."
        });
    }
});

export default router;
