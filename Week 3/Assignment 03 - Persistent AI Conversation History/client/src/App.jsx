import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import {
    sendMessage,
    getConversations,
    getConversationMessages,
    deleteConversation
} from "./services/api.js";
import "./App.css";

// Create a new conversation with a unique ID.
function createChat() {
    return {
        id: crypto.randomUUID(),
        title: "New Chat",
        messages: [],
        updatedAt: new Date().toISOString()
    };
}

function App() {
    const [chats, setChats] = useState([]);
    const [activeChatId, setActiveChatId] = useState(null);
    const [prompt, setPrompt] = useState("");
    const [pending, setPending] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const activeChat =
        chats.find((item) => item.id === activeChatId) || null;

    // Load saved conversations when the application opens.
    useEffect(() => {
        const loadConversations = async () => {
            try {
                setLoading(true);

                const data = await getConversations();

                setChats(
                    data.map((conversation) => ({
                        ...conversation,
                        messages: []
                    }))
                );

                // Select the most recent saved conversation.
                if (data.length > 0) {
                    setActiveChatId(data[0].id);
                } else {
                    setActiveChatId(null);
                }
            } catch (err) {
                setError(
                    err.message || "Unable to load saved conversations."
                );
            } finally {
                setLoading(false);
            }
        };

        loadConversations();
    }, []);

    // Load messages whenever the selected conversation changes.
    useEffect(() => {
        if (!activeChatId) return;

        let cancelled = false;

        const loadMessages = async () => {
            try {
                setError("");

                const data = await getConversationMessages(activeChatId);

                if (cancelled) return;

                setChats((previousChats) =>
                    previousChats.map((chat) =>
                        chat.id === activeChatId
                            ? {
                                  ...chat,
                                  messages: data.messages.map(
                                      (message, index) => ({
                                          ...message,
                                          id: `${activeChatId}-${index}`
                                      })
                                  )
                              }
                            : chat
                    )
                );
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || "Unable to load conversation messages."
                    );
                }
            }
        };

        loadMessages();

        return () => {
            cancelled = true;
        };
    }, [activeChatId]);

    // Create a new local conversation.
    // It will be saved in MongoDB after its first successful message.
    const handleNewChat = () => {
        if (pending) return;

        const newChat = createChat();

        setChats((previousChats) => [
            newChat,
            ...previousChats
        ]);

        setActiveChatId(newChat.id);
        setPrompt("");
        setError("");
    };

    // Switch between conversations.
    const handleSelectChat = (id) => {
        if (pending || id === activeChatId) return;

        setActiveChatId(id);
        setPrompt("");
        setError("");
    };

    // Delete a conversation from MongoDB.
    const handleDeleteChat = async (id) => {
        if (pending) return;

        const chatToDelete = chats.find((chat) => chat.id === id);

        if (!chatToDelete) return;

        try {
            setError("");

            // Unsaved empty chats only exist in the frontend.
            if (chatToDelete.messages.length > 0) {
                await deleteConversation(id);
            }

            const remainingChats = chats.filter(
                (chat) => chat.id !== id
            );

            setChats(remainingChats);

            if (activeChatId === id) {
                setActiveChatId(
                    remainingChats.length > 0
                        ? remainingChats[0].id
                        : null
                );
            }
        } catch (err) {
            setError(
                err.message || "Unable to delete conversation."
            );
        }
    };

    // Send a message to the backend.
    const handleSend = async () => {
        const currentPrompt = prompt.trim();

        if (!currentPrompt || pending || !activeChat) return;

        const originatingChatId = activeChat.id;

        const userMessage = {
            id: crypto.randomUUID(),
            role: "user",
            content: currentPrompt
        };

        setPending(true);
        setError("");
        setPrompt("");

        // Display the user message immediately.
        setChats((previousChats) =>
            previousChats.map((chat) =>
                chat.id === originatingChatId
                    ? {
                          ...chat,
                          title:
                              chat.messages.length === 0
                                  ? currentPrompt.slice(0, 100)
                                  : chat.title,
                          messages: [
                              ...chat.messages,
                              userMessage
                          ]
                      }
                    : chat
            )
        );

        try {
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

            // Display the assistant response.
            setChats((previousChats) =>
                previousChats.map((chat) =>
                    chat.id === originatingChatId
                        ? {
                              ...chat,
                              messages: [
                                  ...chat.messages,
                                  assistantMessage
                              ],
                              updatedAt: new Date().toISOString()
                          }
                        : chat
                )
            );

            // Refresh the saved conversation list from MongoDB.
            const updatedConversations = await getConversations();

            setChats((previousChats) => {
                const messagesById = new Map(
                    previousChats.map((chat) => [
                        chat.id,
                        chat.messages
                    ])
                );

                return updatedConversations.map((conversation) => {

                    return {
                        ...conversation,
                        messages:
                            messagesById.get(conversation.id) || [],
                    };
                });
            });
        } catch (err) {
            // Remove the optimistic user message if sending failed.
            setChats((previousChats) =>
                previousChats.map((chat) =>
                    chat.id === originatingChatId
                        ? {
                              ...chat,
                              messages: chat.messages.filter(
                                  (message) => message.id !== userMessage.id
                              )
                          }
                        : chat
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

    // Show loading while the saved conversations are retrieved.
    if (loading) {
        return (
            <div className="app-layout">
                <main className="chat-window">
                    <div className="empty-state">
                        <h1>Loading your conversations...</h1>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="app-layout">
            <Sidebar
                chats={chats}
                activeChatId={activeChatId}
                onNewChat={handleNewChat}
                onSelectChat={handleSelectChat}
                onDeleteChat={handleDeleteChat}
            />

            {activeChat ? (
                <ChatWindow
                    chat={activeChat}
                    prompt={prompt}
                    setPrompt={setPrompt}
                    onSend={handleSend}
                    pending={pending}
                    error={error}
                />
            ) : (
                <main className="chat-window">
                    <div className="empty-state">
                        <h1>Start a new conversation</h1>
                        <p>
                            Your saved conversations will appear in the sidebar.
                        </p>
                    </div>
                </main>
            )}
        </div>
    );
}

export default App;
