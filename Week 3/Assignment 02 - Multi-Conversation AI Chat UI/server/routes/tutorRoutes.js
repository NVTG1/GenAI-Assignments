import express from "express";

import {
    chatWithTutor
} from "../controllers/tutorController.js";

import {
    clearHistory
} from "../services/conversationMemory.js";

const router = express.Router();

// Send a message to the coding tutor.
router.post("/chat", chatWithTutor);

// Clear the history of one conversation.
router.delete("/conversations/:id", (req, res) => {
    const conversationId = req.params.id;

    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(conversationId)) {
        return res.status(400).json({
            error: "A valid conversationId is required."
        });
    }

    clearHistory(conversationId);

    return res.status(204).send();
});

export default router;
