import { Plus, MessageSquare, Trash2, Sparkles } from "lucide-react";

function Sidebar({ chats, activeChatId, onNewChat, onSelectChat, onDeleteChat }) {
    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div className="brand-icon">
                    <Sparkles size={22} />
                </div>
                <div>
                    <h2>StudySpace</h2>
                    <p>AI Chat Workspace</p>
                </div>
            </div>

            <button className="new-chat-button" onClick={onNewChat}>
                <Plus size={19} />
                <span>New Chat</span>
            </button>

            <div className="sidebar-section">
                <p className="section-heading">YOUR CONVERSATIONS</p>

                <div className="chat-list">
                    {chats.map((chat) => (
                        <div
                            key={chat.id}
                            className={`chat-list-item ${
                                activeChatId === chat.id ? "active" : ""
                            }`}
                        >
                            <button
                                className="chat-select-button"
                                onClick={() => onSelectChat(chat.id)}
                            >
                                <MessageSquare size={17} />
                                <span>{chat.title}</span>
                            </button>

                            <button
                                className="delete-chat-button"
                                onClick={() => onDeleteChat(chat.id)}
                                title="Delete conversation"
                                aria-label={`Delete ${chat.title}`}
                            >
                                <Trash2 size={15} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="sidebar-footer">
                <div className="status-dot"></div>
                <span>Local conversation workspace</span>
            </div>
        </aside>
    );
}

export default Sidebar;
