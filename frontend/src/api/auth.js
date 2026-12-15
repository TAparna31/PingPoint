import apiClient, { AUTH_TOKEN_KEY, AUTH_USER_KEY } from './axios';

/**
 * Register a new PingPoint user.
 * Backend endpoint: POST /api/users/register/
 * Request: { username, email, password }
 * Response: { message, token, user: { id, username, email } }
 */
export async function registerUser({ username, email, password }) {
  const response = await apiClient.post('/users/register/', {
    username,
    email,
    password,
  });
  return response.data;
}

/**
 * Authenticate an existing PingPoint user.
 * Backend endpoint: POST /api/users/login/
 * Request: { username, password }
 * Response: { message, token, username }
 */
export async function loginUser({ username, password }) {
  const response = await apiClient.post('/users/login/', {
    username,
    password,
  });
  return response.data;
}

/**
 * Clear local authentication credentials.
 * Note: Backend token revocation (e.g. POST /api/users/logout/) is not yet implemented.
 */
export function clearStoredAuth() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
}

/**
 * [PREPARED - NOT YET IMPLEMENTED IN BACKEND]
 * Fetch the authenticated user's profile details (including id, bio, profile_picture).
 * Expected endpoint: GET /api/users/me/
 */
export async function getCurrentUserProfile() {
  try {
    const response = await apiClient.get('/users/me/');
    return { implemented: true, data: response.data };
  } catch (error) {
    if (error.response?.status === 404) {
      return {
        implemented: false,
        data: null,
        message: 'GET /api/users/me/ is not implemented on the backend yet.',
      };
    }
    throw error;
  }
}

/**
 * [PREPARED - NOT YET IMPLEMENTED IN BACKEND]
 * Update the authenticated user's profile (bio, profile_picture, etc.).
 * Expected endpoint: PATCH /api/users/me/
 */
export async function updateCurrentUserProfile(payload) {
  try {
    const response = await apiClient.patch('/users/me/', payload);
    return { implemented: true, data: response.data };
  } catch (error) {
    if (error.response?.status === 404) {
      return {
        implemented: false,
        data: null,
        message: 'PATCH /api/users/me/ is not implemented on the backend yet.',
      };
    }
    throw error;
  }
}
