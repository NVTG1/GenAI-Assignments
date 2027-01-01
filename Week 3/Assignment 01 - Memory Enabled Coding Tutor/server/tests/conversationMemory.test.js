import { test } from "node:test";
import assert from "node:assert/strict";

import {
    getHistory,
    addTurn,
    clearHistory
} from "../services/conversationMemory.js";

test("New conversation should have empty history", () => {
    clearHistory("test-new");
    assert.deepEqual(getHistory("test-new"), []);
});

test("Messages should be stored in correct order", () => {
    clearHistory("test-order");

    addTurn("test-order", "Explain JavaScript", "JavaScript is a programming language.");

    const history = getHistory("test-order");

    assert.equal(history.length, 2);
    assert.equal(history[0].role, "user");
    assert.equal(history[1].role, "assistant");
});

test("Different conversations should have separate histories", () => {
    clearHistory("test-A");
    clearHistory("test-B");

    addTurn("test-A", "I prefer Java", "Okay!");
    addTurn("test-B", "I prefer Python", "Got it!");

    assert.equal(getHistory("test-A")[0].content, "I prefer Java");
    assert.equal(getHistory("test-B")[0].content, "I prefer Python");
});

test("Deleting one conversation should not affect another", () => {
    clearHistory("test-delete-A");
    clearHistory("test-delete-B");

    addTurn("test-delete-A", "Java", "Okay!");
    addTurn("test-delete-B", "Python", "Okay!");

    clearHistory("test-delete-A");

    assert.deepEqual(getHistory("test-delete-A"), []);
    assert.equal(getHistory("test-delete-B").length, 2);
});

test("Deleting a non-existent conversation should return false", () => {
    assert.equal(clearHistory("does-not-exist-123"), false);
});
