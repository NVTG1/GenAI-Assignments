const API_URL = "http://localhost:8005/api/tutor";

// Common function to handle API requests.
const request = async (url, options = {}) => {
    const response = await fetch(url, options);

    // DELETE may return an empty 204 response.
    if (response.status === 204) {
        return null;
    }

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || data.error || `Request failed (${response.status})`
        );
    }

    return data;
};

// Send a message to an existing conversation.
export const sendMessage = async (conversationId, prompt) => {
    return request(`${API_URL}/chat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            conversationId,
            prompt
        })
    });
};

// Retrieve all saved conversations.
export const getConversations = async () => {
    return request(`${API_URL}/conversations`);
};

// Retrieve messages belonging to one conversation.
export const getConversationMessages = async (conversationId) => {
    return request(
        `${API_URL}/conversations/${encodeURIComponent(conversationId)}/messages`
    );
};

// Delete a conversation from the database.
export const deleteConversation = async (conversationId) => {
    return request(
        `${API_URL}/conversations/${encodeURIComponent(conversationId)}`,
        { method: "DELETE" }
    );
};
