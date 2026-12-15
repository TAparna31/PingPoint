import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../hooks/useTheme';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';
import {
  deleteMessage,
  getChatHistory,
  getConversations,
  markConversationAsRead,
  sendMessage,
} from '../api/chat';
import { isSupabaseConfigured, uploadChatMedia } from '../api/supabase';
import { extractApiError } from '../api/axios';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import NewChatModal from '../components/NewChatModal';
import ProfileModal from '../components/ProfileModal';

function getRecentPeersKey(username) {
  return `pingpoint_recent_peers_${username || 'default'}`;
}

function readLocalPeers(username) {
  try {
    const raw = localStorage.getItem(getRecentPeersKey(username));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalPeers(username, peers) {
  try {
    localStorage.setItem(getRecentPeersKey(username), JSON.stringify(peers));
  } catch {
    // Ignore storage quota errors
  }
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [conversations, setConversations] = useState([]);
  const [conversationsImplemented, setConversationsImplemented] = useState(null);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);

  const [activePeer, setActivePeer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isRefreshingMessages, setIsRefreshingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState('');
  const [chatNotice, setChatNotice] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Load conversations on mount (falls back to locally opened User ID chats if backend endpoint is not yet implemented)
  useEffect(() => {
    let cancelled = false;

    async function loadConversations() {
      setIsLoadingConversations(true);
      try {
        const res = await getConversations();
        if (cancelled) return;

        setConversationsImplemented(res.implemented);
        if (res.implemented) {
          setConversations(res.data || []);
        } else {
          setConversations(readLocalPeers(user?.username));
        }
      } catch {
        if (!cancelled) {
          setConversationsImplemented(false);
          setConversations(readLocalPeers(user?.username));
        }
      } finally {
        if (!cancelled) {
          setIsLoadingConversations(false);
        }
      }
    }

    loadConversations();
    return () => {
      cancelled = true;
    };
  }, [user?.username]);

  const upsertConversation = useCallback(
    (peerInfo) => {
      setConversations((prev) => {
        const idx = prev.findIndex(
          (c) => Number(c.userId) === Number(peerInfo.userId)
        );
        let next;
        if (idx >= 0) {
          next = [...prev];
          next[idx] = { ...next[idx], ...peerInfo };
        } else {
          next = [peerInfo, ...prev];
        }
        if (conversationsImplemented === false) {
          writeLocalPeers(user?.username, next);
        }
        return next;
      });
    },
    [conversationsImplemented, user?.username]
  );

  const fetchHistory = useCallback(
    async (peer, { silent = false } = {}) => {
      if (!peer?.userId) return;

      if (silent) {
        setIsRefreshingMessages(true);
      } else {
        setIsLoadingMessages(true);
      }
      setChatError('');

      try {
        const data = await getChatHistory(peer.userId);
        const list = Array.isArray(data) ? data : [];
        setMessages(list);

        if (list.length > 0) {
          const last = list[list.length - 1];
          const resolvedName =
            Number(last.sender) === Number(peer.userId)
              ? last.sender_username
              : last.receiver_username;

          if (resolvedName) {
            setActivePeer((prev) =>
              prev && Number(prev.userId) === Number(peer.userId)
                ? { ...prev, username: resolvedName }
                : prev
            );
          }

          upsertConversation({
            userId: Number(peer.userId),
            username: resolvedName || peer.username,
            lastMessage: last.content,
            lastMessageTime: last.timestamp,
            unreadCount: 0,
          });
        }

        // Prepared read-receipt call (silently ignored if backend returns 404)
        markConversationAsRead(peer.userId).catch(() => {});
      } catch (err) {
        setChatError(
          extractApiError(err, 'Unable to load chat history. Please try again.')
        );
      } finally {
        setIsLoadingMessages(false);
        setIsRefreshingMessages(false);
      }
    },
    [upsertConversation]
  );

  const handleSelectConversation = useCallback(
    (peer) => {
      setActivePeer(peer);
      setChatNotice('');
      setChatError('');
      upsertConversation({ ...peer, unreadCount: 0 });
      fetchHistory(peer);
    },
    [fetchHistory, upsertConversation]
  );

  const handleIncomingRealtimeMessage = useCallback(
    (incoming) => {
      if (!incoming?.id) return;
      setMessages((prev) => {
        if (prev.some((m) => Number(m.id) === Number(incoming.id))) {
          return prev;
        }
        return [...prev, incoming];
      });

      if (activePeer) {
        upsertConversation({
          userId: Number(activePeer.userId),
          lastMessage: incoming.content,
          lastMessageTime: incoming.timestamp,
        });
      }
    },
    [activePeer, upsertConversation]
  );

  const { realtimeStatus, realtimeError } = useSupabaseRealtime({
    activeUserId: activePeer?.userId,
    currentUserId: user?.id,
    onNewMessage: handleIncomingRealtimeMessage,
  });

  const handleSendMessage = async (content) => {
    if (!activePeer?.userId) return false;
    setIsSending(true);
    setChatError('');

    try {
      const created = await sendMessage({
        receiver: activePeer.userId,
        content,
      });

      setMessages((prev) => {
        if (prev.some((m) => Number(m.id) === Number(created.id))) {
          return prev;
        }
        return [...prev, created];
      });

      const resolvedName = created.receiver_username || activePeer.username;
      setActivePeer((prev) =>
        prev ? { ...prev, username: resolvedName } : prev
      );

      upsertConversation({
        userId: Number(activePeer.userId),
        username: resolvedName,
        lastMessage: created.content,
        lastMessageTime: created.timestamp,
      });

      return true;
    } catch (err) {
      setChatError(
        extractApiError(err, 'Failed to send message. Please try again.')
      );
      return false;
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    try {
      const res = await deleteMessage(messageId);
      if (!res.implemented) {
        setChatNotice(
          'Delete message UI is ready, but DELETE /api/chat/messages/{id}/ is not implemented on the backend yet.'
        );
        return;
      }
      setMessages((prev) => prev.filter((m) => Number(m.id) !== Number(messageId)));
    } catch (err) {
      setChatError(extractApiError(err, 'Failed to delete message.'));
    }
  };

  const handleAttachmentClick = async (file) => {
    if (!isSupabaseConfigured) {
      setChatNotice(
        `Selected "${file.name}". Configure Supabase Storage in frontend/.env and add backend media message support to send attachments.`
      );
      return;
    }

    try {
      const pairKey = `peer-${activePeer?.userId || 'general'}`;
      const url = await uploadChatMedia(file, pairKey);
      setChatNotice(
        `Uploaded "${file.name}" to Supabase Storage (${url}). Backend attachment message support is still required to send media metadata.`
      );
    } catch (err) {
      setChatNotice(extractApiError(err, 'Attachment upload failed.'));
    }
  };

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        String(c.username || '').toLowerCase().includes(q) ||
        String(c.userId || '').includes(q) ||
        String(c.lastMessage || '').toLowerCase().includes(q)
    );
  }, [conversations, searchQuery]);

  const mobileViewClass = activePeer ? 'mobile-chat-view' : 'mobile-list-view';

  return (
    <div className="dashboard-shell">
      <div className={`dashboard-frame ${mobileViewClass}`}>
        <Sidebar
          user={user}
          conversations={filteredConversations}
          activeUserId={activePeer?.userId}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectConversation={handleSelectConversation}
          onOpenNewChat={() => setShowNewChatModal(true)}
          onOpenProfile={() => setShowProfileModal(true)}
          onLogout={logout}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          conversationsImplemented={conversationsImplemented}
          isLoadingConversations={isLoadingConversations}
        />

        <ChatWindow
          currentUser={user}
          peer={activePeer}
          messages={messages}
          isLoading={isLoadingMessages}
          isRefreshing={isRefreshingMessages}
          isSending={isSending}
          error={chatError}
          notice={chatNotice}
          onClearNotice={() => setChatNotice('')}
          onRetry={() => fetchHistory(activePeer, { silent: true })}
          onSendMessage={handleSendMessage}
          onDeleteMessage={handleDeleteMessage}
          onAttachmentClick={handleAttachmentClick}
          onBack={() => setActivePeer(null)}
          onOpenNewChat={() => setShowNewChatModal(true)}
          realtimeStatus={realtimeStatus}
          realtimeError={realtimeError}
        />
      </div>

      <NewChatModal
        isOpen={showNewChatModal}
        onClose={() => setShowNewChatModal(false)}
        onStartChat={(peer) => handleSelectConversation(peer)}
      />

      <ProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        user={user}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        realtimeStatus={realtimeStatus}
      />
    </div>
  );
}
