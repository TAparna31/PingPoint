import { useRef, useState } from 'react';
import { Paperclip, Send, Smile } from 'lucide-react';

const QUICK_EMOJIS = [
  '😀', '😂', '😍', '🥳', '😎', '🙏', '👍', '❤️',
  '🔥', '🎉', '✨', '💯', '🤔', '😅', '😢', '👋',
];

export default function MessageInput({
  onSend,
  onAttachmentClick,
  isSending,
  disabled,
}) {
  const [text, setText] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const submitMessage = async () => {
    const trimmed = text.trim();
    if (!trimmed || isSending || disabled) return;

    setText('');
    setShowEmojis(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    const ok = await onSend(trimmed);
    if (!ok) {
      setText(trimmed);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  };

  const handleInput = (e) => {
    setText(e.target.value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
    }
  };

  const handleEmojiPick = (emoji) => {
    setText((prev) => prev + emoji);
    textareaRef.current?.focus();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file && onAttachmentClick) {
      onAttachmentClick(file);
    }
  };

  return (
    <div className="pp-composer">
      {showEmojis && (
        <div className="pp-emoji-popover" role="dialog" aria-label="Emoji picker">
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="pp-emoji-btn"
              onClick={() => handleEmojiPick(emoji)}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        className="pp-icon-btn"
        onClick={() => setShowEmojis((prev) => !prev)}
        title="Insert emoji"
        aria-label="Insert emoji"
        disabled={disabled}
      >
        <Smile size={21} />
      </button>

      <input
        ref={fileInputRef}
        type="file"
        hidden
        accept="image/*,.pdf,.doc,.docx,.txt"
        onChange={handleFileChange}
      />

      <button
        type="button"
        className="pp-icon-btn"
        onClick={() => fileInputRef.current?.click()}
        title="Attach image or document (prepared for Supabase Storage)"
        aria-label="Attach file"
        disabled={disabled}
      >
        <Paperclip size={20} />
      </button>

      <div className="pp-composer-input-wrap">
        <textarea
          ref={textareaRef}
          rows={1}
          className="pp-composer-textarea"
          placeholder="Type a message... (Enter to send, Shift+Enter for new line)"
          value={text}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
      </div>

      <button
        type="button"
        className="pp-send-btn"
        onClick={submitMessage}
        disabled={!text.trim() || isSending || disabled}
        aria-label="Send message"
      >
        {isSending ? (
          <span
            className="pp-spinner"
            style={{ width: 17, height: 17, borderTopColor: '#ffffff' }}
          />
        ) : (
          <Send size={18} />
        )}
      </button>
    </div>
  );
}
