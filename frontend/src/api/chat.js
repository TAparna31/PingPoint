import apiClient from './axios';

/**
 * Send a text message to a receiver user ID.
 * Backend endpoint: POST /api/chat/send/
 * Request: { receiver: number, content: string }
 * Response: { id, sender, sender_username, receiver, receiver_username, content, timestamp, is_read }
 */
export async function sendMessage({ receiver, content }) {
  const response = await apiClient.post('/chat/send/', {
    receiver: Number(receiver),
    content,
  });
  return response.data;
}

/**
 * Fetch message history between the authenticated user and target user_id.
 * Backend endpoint: GET /api/chat/history/{user_id}/
 * Response: Array of Message objects ordered by timestamp ascending.
 */
export async function getChatHistory(userId) {
  const response = await apiClient.get(`/chat/history/${Number(userId)}/`);
  return response.data;
}

/**
 * [PREPARED - NOT YET IMPLEMENTED IN BACKEND]
 * Fetch the authenticated user's conversation list with last message & unread count.
 * Expected endpoint: GET /api/chat/conversations/
 */
export async function getConversations() {
  try {
    const response = await apiClient.get('/chat/conversations/');
    return { implemented: true, data: response.data };
  } catch (error) {
    if (error.response?.status === 404) {
      return {
        implemented: false,
        data: [],
        message: 'GET /api/chat/conversations/ is not implemented on the backend yet.',
      };
    }
    throw error;
  }
}

/**
 * [PREPARED - NOT YET IMPLEMENTED IN BACKEND]
 * Search registered users by username or email.
 * Expected endpoint: GET /api/users/search/?q=<query>
 */
export async function searchUsers(query) {
  try {
    const response = await apiClient.get('/users/search/', {
      params: { q: query },
    });
    return { implemented: true, data: response.data };
  } catch (error) {
    if (error.response?.status === 404) {
      return {
        implemented: false,
        data: [],
        message: 'GET /api/users/search/ is not implemented on the backend yet.',
      };
    }
    throw error;
  }
}

/**
 * [PREPARED - NOT YET IMPLEMENTED IN BACKEND]
 * Mark all incoming messages from a user as read.
 * Expected endpoint: POST /api/chat/read/{user_id}/
 */
export async function markConversationAsRead(userId) {
  try {
    const response = await apiClient.post(`/chat/read/${Number(userId)}/`);
    return { implemented: true, data: response.data };
  } catch (error) {
    if (error.response?.status === 404) {
      return {
        implemented: false,
        data: null,
        message: 'POST /api/chat/read/{user_id}/ is not implemented on the backend yet.',
      };
    }
    throw error;
  }
}

/**
 * [PREPARED - NOT YET IMPLEMENTED IN BACKEND]
 * Delete a specific message by ID.
 * Expected endpoint: DELETE /api/chat/messages/{message_id}/
 */
export async function deleteMessage(messageId) {
  try {
    await apiClient.delete(`/chat/messages/${Number(messageId)}/`);
    return { implemented: true };
  } catch (error) {
    if (error.response?.status === 404) {
      return {
        implemented: false,
        message: 'DELETE /api/chat/messages/{id}/ is not implemented on the backend yet.',
      };
    }
    throw error;
  }
}
