import { Send, Sparkles } from "lucide-react";
import MessageBubble from "./MessageBubble";

function ChatWindow({
    chat,
    prompt,
    setPrompt,
    onSend,
    pending,
    error
}) {
    const handleSubmit = (event) => {
        event.preventDefault();
        onSend();
    };

    return (
        <main className="chat-window">
            <header className="chat-header">
                <div>
                    <h2>{chat.title}</h2>
                    <p>Private conversation workspace</p>
                </div>

                <div className="header-status">
                    <span className="status-dot"></span>
                    Ready
                </div>
            </header>

            <section className="messages-area">
                {chat.messages.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">
                            <Sparkles size={30} />
                        </div>

                        <h1>What would you like to learn today?</h1>
                        <p>
                            Start a conversation. Your chats stay separate
                            from one another.
                        </p>
                    </div>
                ) : (
                    <div className="messages-list">
                        {chat.messages.map((message, index) => (
                            <MessageBubble
                                key={message.id || index}
                                message={message}
                            />
                        ))}

                        {pending && (
                            <div className="loading-message">
                                Assistant is thinking...
                            </div>
                        )}
                    </div>
                )}
            </section>

            <div className="composer-area">
                {error && (
                    <p className="error-message">{error}</p>
                )}

                <form className="message-form" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        value={prompt}
                        onChange={(event) => setPrompt(event.target.value)}
                        placeholder="Type your message here..."
                        disabled={pending}
                    />

                    <button
                        type="submit"
                        disabled={pending || !prompt.trim()}
                        aria-label="Send message"
                    >
                        <Send size={19} />
                    </button>
                </form>

                <p className="composer-note">
                    Each conversation has its own independent history.
                </p>
            </div>
        </main>
    );
}

export default ChatWindow;
