const API_URL = "http://localhost:8004/api/tutor";

// Send a message to the backend.
export const sendMessage = async (conversationId, prompt) => {
    const response = await fetch(`${API_URL}/chat`, {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            conversationId,
            prompt
        })
    });

    // Read the response returned by Express.
    const data = await response.json();

    // Handle backend errors.
    if (!response.ok) {
        throw new Error(
            data.message || data.error || `Request failed (${response.status})`
        );
    }

    return data;
};
