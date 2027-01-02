import { useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import { sendMessage } from "./services/api.js";
import "./App.css";

// Create a conversation with a unique ID.
function createChat() {
    return {
        id: crypto.randomUUID(),
        title: "New Chat",
        messages: []
    };
}

function App() {
    const [chats, setChats] = useState(() => [createChat()]);
    const [activeChatId, setActiveChatId] = useState(null);
    const [prompt, setPrompt] = useState("");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");

    const activeChat =
        chats.find((item) => item.id === activeChatId) || chats[0];

    // Create a new conversation.
    const handleNewChat = () => {
        if (pending) return;

        const newChat = createChat();

        setChats((previousChats) => [
            ...previousChats,
            newChat
        ]);

        setActiveChatId(newChat.id);
        setPrompt("");
        setError("");
    };

    // Switch between conversations.
    const handleSelectChat = (id) => {
        if (pending) return;

        setActiveChatId(id);
        setPrompt("");
        setError("");
    };

    // Delete a conversation from the frontend.
    const handleDeleteChat = (id) => {
        if (pending) return;

        const remainingChats = chats.filter(
            (item) => item.id !== id
        );

        if (remainingChats.length === 0) {
            const newChat = createChat();

            setChats([newChat]);
            setActiveChatId(newChat.id);
        } else {
            setChats(remainingChats);

            if (activeChat.id === id) {
                setActiveChatId(remainingChats[0].id);
            }
        }

        setPrompt("");
        setError("");
    };

    // Send a message to the backend.
    const handleSend = async () => {
        const currentPrompt = prompt.trim();

        if (!currentPrompt || pending) return;

        // Capture the originating conversation ID before awaiting.
        const originatingChatId = activeChat.id;

        const userMessage = {
            id: crypto.randomUUID(),
            role: "user",
            content: currentPrompt
        };

        setPending(true);
        setError("");
        setPrompt("");

        // Show the user's message while the AI is responding.
        setChats((previousChats) =>
            previousChats.map((item) =>
                item.id === originatingChatId
                    ? {
                        ...item,
                        title:
                            item.messages.length === 0
                                ? currentPrompt.slice(0, 30) +
                                  (currentPrompt.length > 30 ? "..." : "")
                                : item.title,
                        messages: [...item.messages, userMessage]
                    }
                    : item
            )
        );

        try {
            // Send the captured ID, not a newly generated ID.
            const data = await sendMessage(
                originatingChatId,
                currentPrompt
            );

            if (
                data.conversationId !== originatingChatId ||
                typeof data.response !== "string" ||
                !data.response.trim()
            ) {
                throw new Error("The backend returned an invalid response.");
            }

            const assistantMessage = {
                id: crypto.randomUUID(),
                role: "assistant",
                content: data.response
            };

            // Add the response only to its originating conversation.
            setChats((previousChats) =>
                previousChats.map((item) =>
                    item.id === originatingChatId
                        ? {
                            ...item,
                            messages: [
                                ...item.messages,
                                assistantMessage
                            ]
                        }
                        : item
                )
            );
        } catch (err) {
            // Remove the optimistic user message if the request failed.
            setChats((previousChats) =>
                previousChats.map((item) =>
                    item.id === originatingChatId
                        ? {
                            ...item,
                            messages: item.messages.filter(
                                (message) => message.id !== userMessage.id
                            )
                        }
                        : item
                )
            );

            setPrompt(currentPrompt);
            setError(
                err.message || "Unable to contact the AI backend."
            );
        } finally {
            setPending(false);
        }
    };

    return (
        <div className="app-layout">
            <Sidebar
                chats={chats}
                activeChatId={activeChat.id}
                onNewChat={handleNewChat}
                onSelectChat={handleSelectChat}
                onDeleteChat={handleDeleteChat}
            />

            <ChatWindow
                chat={activeChat}
                prompt={prompt}
                setPrompt={setPrompt}
                onSend={handleSend}
                pending={pending}
                error={error}
            />
        </div>
    );
}

export default App;
