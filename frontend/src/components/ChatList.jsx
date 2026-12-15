import { MessageSquarePlus, MessagesSquare } from 'lucide-react';
import Avatar from './Avatar';
import { formatConversationTime } from '../utils/formatters';

export default function ChatList({
  conversations,
  activeUserId,
  onSelectConversation,
  onOpenNewChat,
  isLoading,
  searchQuery,
}) {
  if (isLoading) {
    return (
      <div className="pp-empty-sidebar">
        <span className="pp-spinner" />
        <p>Loading conversations...</p>
      </div>
    );
  }

  if (!conversations.length) {
    return (
      <div className="pp-empty-sidebar">
        <div className="pp-empty-icon">
          <MessagesSquare size={26} />
        </div>
        <h3>
          {searchQuery ? 'No matching chats' : 'No conversations yet'}
        </h3>
        <p>
          {searchQuery
            ? `No conversations matched "${searchQuery}".`
            : 'Start a conversation by entering a recipient User ID.'}
        </p>
        {!searchQuery && (
          <button
            type="button"
            className="pp-primary-btn"
            onClick={onOpenNewChat}
          >
            <MessageSquarePlus size={16} />
            Start New Chat
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="pp-chat-list" role="list">
      {conversations.map((conv) => {
        const isActive = Number(conv.userId) === Number(activeUserId);
        const unreadCount = conv.unreadCount || 0;

        return (
          <button
            key={conv.userId}
            type="button"
            role="listitem"
            className={`pp-chat-item ${isActive ? 'active' : ''}`}
            onClick={() => onSelectConversation(conv)}
          >
            <Avatar
              name={conv.username}
              src={conv.profilePicture}
              size={46}
              isOnline={Boolean(conv.isOnline)}
              showPresence
            />

            <div className="pp-chat-item-body">
              <div className="pp-chat-item-top">
                <span className="pp-chat-item-name">
                  {conv.username || `User #${conv.userId}`}
                </span>
                <span
                  className={`pp-chat-item-time ${
                    unreadCount > 0 ? 'unread' : ''
                  }`}
                >
                  {formatConversationTime(conv.lastMessageTime)}
                </span>
              </div>

              <div className="pp-chat-item-bottom">
                <span className="pp-chat-item-preview">
                  {conv.lastMessage || `User ID #${conv.userId} · Tap to open chat`}
                </span>
                {unreadCount > 0 && (
                  <span className="pp-unread-badge">{unreadCount}</span>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
