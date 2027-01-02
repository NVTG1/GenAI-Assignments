// Each conversation ID has its own message history.
const conversations = new Map();

// Get the history for one conversation.
export const getHistory = (conversationId) => {
    return conversations.get(conversationId) || [];
};

// Store a successful user message and AI response.
export const addTurn = (conversationId, userPrompt, assistantResponse) => {
    // Create a new history if this conversation doesn't exist.
    if (!conversations.has(conversationId)) {
        conversations.set(conversationId, []);
    }

    const history = conversations.get(conversationId);

    history.push(
        { role: "user", content: userPrompt },
        { role: "assistant", content: assistantResponse }
    );
};

// Clear only the requested conversation.
export const clearHistory = (conversationId) => {
    return conversations.delete(conversationId);
};
