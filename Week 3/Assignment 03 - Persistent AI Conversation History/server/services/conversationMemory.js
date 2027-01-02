import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

const ensureDatabaseConnected = () => {
    if (mongoose.connection.readyState !== 1) {
        throw new Error("MongoDB is not connected.");
    }
};

// Retrieve conversation history in chronological order.
export const getHistory = async (conversationId) => {
    ensureDatabaseConnected();
    const messages = await Message.find({ conversationId })
        .sort({ createdAt: 1, _id: 1 })
        .lean();

    return messages.map((message) => ({
        role: message.role,
        content: message.content
    }));
};

// Save conversation metadata and the successful user/assistant pair.
export const addTurn = async (
    conversationId,
    userPrompt,
    assistantResponse
) => {
    ensureDatabaseConnected();
    await Conversation.findOneAndUpdate(
        { _id: conversationId },
        {
            $setOnInsert: {
                title: userPrompt.slice(0, 100)
            },
            $set: {
                updatedAt: new Date()
            }
        },
        {
            upsert: true,
            new: true,
            setDefaultsOnInsert: true
        }
    );

    await Message.insertMany([
        {
            conversationId,
            role: "user",
            content: userPrompt
        },
        {
            conversationId,
            role: "assistant",
            content: assistantResponse
        }
    ]);
};

// Retrieve all conversations, newest activity first.
export const getConversations = async () => {
    ensureDatabaseConnected();
    const conversations = await Conversation.find()
        .sort({ updatedAt: -1 })
        .select("_id title updatedAt")
        .lean();

    return conversations.map((conversation) => ({
        id: conversation._id,
        title: conversation.title,
        updatedAt: conversation.updatedAt
    }));
};

// Retrieve messages for one existing conversation.
export const getConversationMessages = async (conversationId) => {
    ensureDatabaseConnected();

    const conversation = await Conversation.findById(conversationId)
        .select("_id")
        .lean();

    if (!conversation) {
        return null;
    }

    const messages = await Message.find({ conversationId })
        .sort({ createdAt: 1, _id: 1 })
        .select("role content")
        .lean();

    return messages.map((message) => ({
        role: message.role,
        content: message.content
    }));
};
