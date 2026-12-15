import {
  Info,
  LogOut,
  MessageSquarePlus,
  MessageSquareText,
  Moon,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import Avatar from './Avatar';
import ChatList from './ChatList';

export default function Sidebar({
  user,
  conversations,
  activeUserId,
  searchQuery,
  onSearchChange,
  onSelectConversation,
  onOpenNewChat,
  onOpenProfile,
  onLogout,
  isDark,
  onToggleTheme,
  conversationsImplemented,
  isLoadingConversations,
}) {
  return (
    <aside className="pp-sidebar" aria-label="Conversations sidebar">
      <header className="pp-sidebar-header">
        <div className="pp-brand-pill">
          <div className="pp-brand-logo" aria-hidden="true">
            <MessageSquareText size={19} />
          </div>
          <div className="pp-brand-text">
            <span className="pp-brand-title">PingPoint</span>
            <span className="pp-brand-user">@{user?.username || 'user'}</span>
          </div>
        </div>

        <div className="pp-sidebar-actions">
          <button
            type="button"
            className="pp-icon-btn"
            onClick={onOpenNewChat}
            title="Start new chat"
            aria-label="Start new chat"
          >
            <MessageSquarePlus size={19} />
          </button>

          <button
            type="button"
            className="pp-icon-btn"
            onClick={onToggleTheme}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle color theme"
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          <button
            type="button"
            className="pp-icon-btn"
            onClick={onOpenProfile}
            title="Profile & Settings"
            aria-label="Profile and Settings"
          >
            <Avatar name={user?.username} src={user?.profile_picture} size={28} />
          </button>

          <button
            type="button"
            className="pp-icon-btn"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <div className="pp-search-bar">
        <div className="pp-search-input-wrap">
          <Search size={16} className="pp-search-icon" />
          <input
            type="text"
            className="pp-search-input"
            placeholder="Search conversations or users..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search conversations"
          />
          {searchQuery && (
            <button
              type="button"
              className="pp-search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <button
          type="button"
          className="pp-new-chat-btn"
          onClick={onOpenNewChat}
        >
          <MessageSquarePlus size={15} />
          New
        </button>
      </div>

      {conversationsImplemented === false && (
        <div className="pp-status-strip">
          <Info size={15} />
          <span>
            Backend conversation list endpoint is not implemented yet. Use{' '}
            <strong>New</strong> to chat by User ID.
          </span>
        </div>
      )}

      <ChatList
        conversations={conversations}
        activeUserId={activeUserId}
        onSelectConversation={onSelectConversation}
        onOpenNewChat={onOpenNewChat}
        isLoading={isLoadingConversations}
        searchQuery={searchQuery}
      />
    </aside>
  );
}
