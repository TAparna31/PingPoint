import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  MessageSquarePlus,
  MessageSquareText,
  MessagesSquare,
  X,
} from 'lucide-react';
import ChatHeader from './ChatHeader';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import { formatDateSeparator } from '../utils/formatters';

export default function ChatWindow({
  currentUser,
  peer,
  messages,
  isLoading,
  isRefreshing,
  isSending,
  error,
  notice,
  onClearNotice,
  onRetry,
  onSendMessage,
  onDeleteMessage,
  onAttachmentClick,
  onBack,
  onOpenNewChat,
  realtimeStatus,
  realtimeError,
}) {
  const [showSearch, setShowSearch] = useState(false);
  const [msgSearch, setMsgSearch] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    setShowSearch(false);
    setMsgSearch('');
  }, [peer?.userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, peer?.userId]);

  const filteredMessages = useMemo(() => {
    const q = msgSearch.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter((m) =>
      String(m.content || '').toLowerCase().includes(q)
    );
  }, [messages, msgSearch]);

  if (!peer) {
    return (
      <section className="pp-chat-main" aria-label="Chat workspace">
        <div className="pp-chat-welcome">
          <div className="pp-welcome-badge">
            <MessageSquareText size={40} />
          </div>
          <h2>PingPoint Web</h2>
          <p>
            Send and receive messages seamlessly with your Django REST backend
            and prepared Supabase Realtime integration. Select a conversation or
            start a new chat by User ID.
          </p>
          <button
            type="button"
            className="pp-primary-btn"
            onClick={onOpenNewChat}
          >
            <MessageSquarePlus size={17} />
            Start New Chat
          </button>
        </div>
      </section>
    );
  }

  let lastDateLabel = '';

  return (
    <section className="pp-chat-main" aria-label="Active conversation">
      <ChatHeader
        peer={peer}
        onBack={onBack}
        onRefresh={onRetry}
        isRefreshing={isRefreshing}
        showSearch={showSearch}
        onToggleSearch={() => setShowSearch((prev) => !prev)}
        realtimeStatus={realtimeStatus}
        realtimeError={realtimeError}
      />

      {showSearch && (
        <div className="pp-msg-search-bar">
          <input
            type="text"
            placeholder="Search in this conversation..."
            value={msgSearch}
            onChange={(e) => setMsgSearch(e.target.value)}
            autoFocus
          />
          <button
            type="button"
            className="pp-icon-btn"
            onClick={() => {
              setMsgSearch('');
              setShowSearch(false);
            }}
            aria-label="Close message search"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="pp-messages-error" role="alert">
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={16} />
            {error}
          </span>
          <button
            type="button"
            className="pp-secondary-btn"
            style={{ padding: '4px 10px', fontSize: '0.78rem' }}
            onClick={onRetry}
          >
            Retry
          </button>
        </div>
      )}

      {notice && (
        <div className="pp-status-strip" style={{ justifyContent: 'space-between' }}>
          <span>{notice}</span>
          <button
            type="button"
            onClick={onClearNotice}
            aria-label="Dismiss notice"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="pp-messages-area">
        {isLoading ? (
          <div className="pp-messages-state">
            <span className="pp-spinner" />
            <p>Loading message history...</p>
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="pp-messages-state">
            <div className="pp-empty-icon">
              <MessagesSquare size={26} />
            </div>
            <h3>
              {msgSearch ? 'No matching messages' : 'No messages yet'}
            </h3>
            <p>
              {msgSearch
                ? `No messages matched "${msgSearch}".`
                : `Say hello to ${peer.username || `User #${peer.userId}`} to start the conversation!`}
            </p>
          </div>
        ) : (
          filteredMessages.map((msg) => {
            const dateLabel = formatDateSeparator(msg.timestamp);
            const showDate = dateLabel && dateLabel !== lastDateLabel;
            if (showDate) {
              lastDateLabel = dateLabel;
            }

            // Compare by username when available (login endpoint returns username without id)
            const isOwn =
              (currentUser?.id != null &&
                Number(msg.sender) === Number(currentUser.id)) ||
              (currentUser?.username &&
                msg.sender_username === currentUser.username);

            return (
              <div key={msg.id} style={{ display: 'flex', flexDirection: 'column' }}>
                {showDate && (
                  <div className="pp-date-separator">{dateLabel}</div>
                )}
                <MessageBubble
                  message={msg}
                  isOwn={Boolean(isOwn)}
                  onDelete={onDeleteMessage}
                />
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <MessageInput
        onSend={onSendMessage}
        onAttachmentClick={onAttachmentClick}
        isSending={isSending}
        disabled={isLoading}
      />
    </section>
  );
}
