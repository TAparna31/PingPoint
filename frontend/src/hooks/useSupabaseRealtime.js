import { useEffect, useRef, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../api/supabase';

/**
 * Subscribes to Supabase Realtime for instant message updates in the active conversation.
 *
 * Architecture Note:
 * The existing Django backend saves messages directly to PostgreSQL (`chat_message` table)
 * via DRF `POST /api/chat/send/` and does not currently emit Supabase Broadcast events.
 *
 * This hook prepares two compatible listeners:
 * 1. Postgres Changes (`INSERT` on `public.chat_message`) — works automatically once
 *    Supabase Replication is enabled for `chat_message` and appropriate RLS policies exist.
 * 2. Broadcast (`new_message` event on `pingpoint:chat:<pairKey>`) — works if the Django
 *    backend is updated to publish to Supabase Realtime REST/broadcast on message creation.
 *
 * Incoming events are filtered for the active conversation and deduplicated by message `id`
 * in the parent state handler.
 */
export function useSupabaseRealtime({
  activeUserId,
  currentUserId,
  onNewMessage,
}) {
  const [realtimeStatus, setRealtimeStatus] = useState(
    isSupabaseConfigured ? 'idle' : 'unconfigured'
  );
  const [realtimeError, setRealtimeError] = useState(null);
  const onNewMessageRef = useRef(onNewMessage);

  useEffect(() => {
    onNewMessageRef.current = onNewMessage;
  }, [onNewMessage]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setRealtimeStatus('unconfigured');
      setRealtimeError(null);
      return;
    }

    if (!activeUserId) {
      setRealtimeStatus('idle');
      setRealtimeError(null);
      return;
    }

    setRealtimeStatus('connecting');
    setRealtimeError(null);

    const targetId = Number(activeUserId);
    const channelName = currentUserId
      ? `pingpoint:chat:${[Number(currentUserId), targetId].sort((a, b) => a - b).join('-')}`
      : `pingpoint:chat:peer-${targetId}`;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_message',
        },
        (payload) => {
          const msg = payload?.new;
          if (!msg) return;

          const senderId = Number(msg.sender_id ?? msg.sender);
          const receiverId = Number(msg.receiver_id ?? msg.receiver);

          const isRelevant = currentUserId
            ? (senderId === Number(currentUserId) && receiverId === targetId) ||
              (senderId === targetId && receiverId === Number(currentUserId))
            : senderId === targetId || receiverId === targetId;

          if (isRelevant && onNewMessageRef.current) {
            onNewMessageRef.current({
              id: msg.id,
              sender: senderId,
              receiver: receiverId,
              content: msg.content,
              timestamp: msg.timestamp,
              is_read: Boolean(msg.is_read),
            });
          }
        }
      )
      .on('broadcast', { event: 'new_message' }, ({ payload }) => {
        if (!payload) return;
        const senderId = Number(payload.sender);
        const receiverId = Number(payload.receiver);
        if (senderId === targetId || receiverId === targetId) {
          onNewMessageRef.current?.(payload);
        }
      })
      .subscribe((status, err) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeStatus('connected');
          setRealtimeError(null);
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setRealtimeStatus('error');
          setRealtimeError(err?.message || 'Realtime connection interrupted.');
        } else if (status === 'CLOSED') {
          setRealtimeStatus('disconnected');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeUserId, currentUserId]);

  return {
    isSupabaseConfigured,
    realtimeStatus,
    realtimeError,
  };
}
