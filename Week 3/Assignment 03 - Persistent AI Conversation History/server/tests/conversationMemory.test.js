import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import "dotenv/config";

import {
    getHistory,
    addTurn,
    getConversations,
    getConversationMessages
} from "../services/conversationMemory.js";

import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

const testPrefix = `test-${Date.now()}`;
const conversationA = `${testPrefix}-A`;
const conversationB = `${testPrefix}-B`;

before(async () => {
    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI is missing from the environment.");
    }

    // Use a separate database so real application data is untouched.
    const testDatabaseUrl = new URL(process.env.MONGODB_URI);
    testDatabaseUrl.pathname = "/assignment03_conversation_history_test";

    await mongoose.connect(testDatabaseUrl.toString(), {
        serverSelectionTimeoutMS: 5000
    });
});

after(async () => {
    // Clean up only the records created by this test run.
    await Message.deleteMany({
        conversationId: { $in: [conversationA, conversationB] }
    });

    await Conversation.deleteMany({
        _id: { $in: [conversationA, conversationB] }
    });

    await mongoose.disconnect();
});

test("New conversation should have empty history", async () => {
    const history = await getHistory(conversationA);

    assert.deepEqual(history, []);
});

test("Messages should be stored and retrieved in correct order", async () => {
    await addTurn(
        conversationA,
        "Explain JavaScript",
        "JavaScript is a programming language."
    );

    const history = await getHistory(conversationA);

    assert.equal(history.length, 2);
    assert.equal(history[0].role, "user");
    assert.equal(history[0].content, "Explain JavaScript");
    assert.equal(history[1].role, "assistant");
    assert.equal(
        history[1].content,
        "JavaScript is a programming language."
    );
});

test("Different conversations should have separate histories", async () => {
    await addTurn(conversationB, "I prefer Python", "Got it!");

    const historyA = await getHistory(conversationA);
    const historyB = await getHistory(conversationB);

    assert.equal(historyA.length, 2);
    assert.equal(historyB.length, 2);
    assert.equal(historyA[0].content, "Explain JavaScript");
    assert.equal(historyB[0].content, "I prefer Python");
});

test("Conversation messages should be retrieved correctly", async () => {
    const messages = await getConversationMessages(conversationB);

    assert.equal(messages.length, 2);
    assert.equal(messages[0].role, "user");
    assert.equal(messages[1].role, "assistant");
});

test("Conversation list should be ordered by latest activity", async () => {
    await Conversation.updateOne(
        { _id: conversationA },
        { $set: { updatedAt: new Date("2025-01-01T00:00:00Z") } }
    );

    await Conversation.updateOne(
        { _id: conversationB },
        { $set: { updatedAt: new Date("2026-01-01T00:00:00Z") } }
    );

    const conversations = await getConversations();

    const indexA = conversations.findIndex(
        (conversation) => conversation.id === conversationA
    );

    const indexB = conversations.findIndex(
        (conversation) => conversation.id === conversationB
    );

    assert.notEqual(indexA, -1);
    assert.notEqual(indexB, -1);
    assert.ok(indexB < indexA);
});

test("Non-existent conversation should return null", async () => {
    const result = await getConversationMessages(
        `${testPrefix}-missing`
    );

    assert.equal(result, null);
});
