import { Check, CheckCheck, Trash2 } from 'lucide-react';
import { formatMessageTime } from '../utils/formatters';

export default function MessageBubble({ message, isOwn, onDelete }) {
  return (
    <div className={`pp-msg-row ${isOwn ? 'outgoing' : 'incoming'}`}>
      <div className="pp-msg-bubble">
        <div className="pp-msg-content">{message.content}</div>
        <div className="pp-msg-meta">
          <span>{formatMessageTime(message.timestamp)}</span>
          {isOwn && (
            <span
              className={`pp-msg-ticks ${message.is_read ? 'read' : ''}`}
              title={message.is_read ? 'Read' : 'Sent'}
            >
              {message.is_read ? (
                <CheckCheck size={14} />
              ) : (
                <Check size={14} />
              )}
            </span>
          )}
          {isOwn && onDelete && (
            <button
              type="button"
              className="pp-msg-delete-btn"
              onClick={() => onDelete(message.id)}
              title="Delete message (requires backend endpoint)"
              aria-label="Delete message"
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
