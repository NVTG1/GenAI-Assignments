import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
    {
        conversationId: {
            type: String,
            ref: "Conversation",
            required: true,
            index: true
        },

        role: {
            type: String,
            enum: ["user", "assistant"],
            required: true
        },

        content: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Efficient chronological retrieval.
// _id provides deterministic ordering when timestamps are equal.
messageSchema.index({
    conversationId: 1,
    createdAt: 1,
    _id: 1
});

const Message = mongoose.model(
    "Message",
    messageSchema
);

export default Message;
