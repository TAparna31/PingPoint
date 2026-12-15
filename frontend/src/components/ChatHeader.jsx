import { ArrowLeft, RefreshCw, Search, Wifi, WifiOff } from 'lucide-react';
import Avatar from './Avatar';

const REALTIME_LABELS = {
  connected: 'Realtime Live',
  connecting: 'Connecting...',
  error: 'Realtime Error',
  disconnected: 'Disconnected',
  unconfigured: 'REST Mode',
  idle: 'Idle',
};

export default function ChatHeader({
  peer,
  onBack,
  onRefresh,
  isRefreshing,
  showSearch,
  onToggleSearch,
  realtimeStatus,
  realtimeError,
}) {
  const statusLabel = peer?.isOnline
    ? 'Online'
    : peer?.typing
      ? 'Typing...'
      : `User ID #${peer?.userId}`;

  return (
    <header className="pp-chat-header">
      <div className="pp-chat-header-left">
        <button
          type="button"
          className="pp-icon-btn pp-back-btn"
          onClick={onBack}
          aria-label="Back to conversations"
        >
          <ArrowLeft size={20} />
        </button>

        <Avatar
          name={peer?.username}
          src={peer?.profilePicture}
          size={40}
          isOnline={Boolean(peer?.isOnline)}
          showPresence
        />

        <div className="pp-chat-peer-info">
          <span className="pp-chat-peer-name">
            {peer?.username || `User #${peer?.userId}`}
          </span>
          <span className="pp-chat-peer-status">{statusLabel}</span>
        </div>
      </div>

      <div className="pp-chat-header-right">
        <div
          className="pp-realtime-pill"
          title={
            realtimeError ||
            (realtimeStatus === 'unconfigured'
              ? 'Supabase Realtime is not configured. Using Django REST API.'
              : `Supabase Realtime status: ${realtimeStatus}`)
          }
        >
          <span className={`pp-realtime-dot ${realtimeStatus}`} />
          {realtimeStatus === 'connected' ? (
            <Wifi size={13} />
          ) : (
            <WifiOff size={13} />
          )}
          <span className="label">
            {REALTIME_LABELS[realtimeStatus] || 'REST Mode'}
          </span>
        </div>

        <button
          type="button"
          className="pp-icon-btn"
          onClick={onToggleSearch}
          title="Search messages"
          aria-label="Search messages"
          style={
            showSearch
              ? { backgroundColor: 'var(--pp-accent-soft)', color: 'var(--pp-accent)' }
              : undefined
          }
        >
          <Search size={18} />
        </button>

        <button
          type="button"
          className="pp-icon-btn"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh chat history"
          aria-label="Refresh chat history"
        >
          <RefreshCw
            size={18}
            style={
              isRefreshing
                ? { animation: 'pp-spin 0.8s linear infinite' }
                : undefined
            }
          />
        </button>
      </div>
    </header>
  );
}
