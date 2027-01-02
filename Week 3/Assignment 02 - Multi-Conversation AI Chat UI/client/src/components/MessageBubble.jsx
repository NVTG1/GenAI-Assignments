function MessageBubble({ message }) {
    const isUser = message.role === "user";

    return (
        <div className={`message-row ${isUser ? "user-row" : "assistant-row"}`}>
            {!isUser && (
                <div className="assistant-avatar">AI</div>
            )}

            <div className="message-content">
                <p className="message-sender">
                    {isUser ? "You" : "Assistant"}
                </p>

                <div className={`message-bubble ${isUser ? "user-bubble" : "assistant-bubble"}`}>
                    {message.content}
                </div>
            </div>
        </div>
    );
}

export default MessageBubble;
