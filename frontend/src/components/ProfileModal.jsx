import { useState } from 'react';
import { Moon, Sun, Upload, X } from 'lucide-react';
import Avatar from './Avatar';
import { isSupabaseConfigured, uploadProfilePicture } from '../api/supabase';
import { updateCurrentUserProfile } from '../api/auth';
import { extractApiError } from '../api/axios';

export default function ProfileModal({
  isOpen,
  onClose,
  user,
  isDark,
  onToggleTheme,
  realtimeStatus,
}) {
  const [bio, setBio] = useState(user?.bio || '');
  const [statusMessage, setStatusMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!isSupabaseConfigured) {
      setStatusMessage(
        'Supabase Storage is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env.'
      );
      return;
    }

    setIsSaving(true);
    setStatusMessage('');
    try {
      const publicUrl = await uploadProfilePicture(file, user?.username || 'user');
      const res = await updateCurrentUserProfile({ profile_picture: publicUrl });
      if (!res.implemented) {
        setStatusMessage(
          `Uploaded to Supabase Storage (${publicUrl}), but PATCH /api/users/me/ is not implemented on the backend yet.`
        );
      } else {
        setStatusMessage('Profile picture updated!');
      }
    } catch (err) {
      setStatusMessage(extractApiError(err, 'Failed to upload avatar.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage('');
    try {
      const res = await updateCurrentUserProfile({ bio });
      if (!res.implemented) {
        setStatusMessage(
          'Edit Profile UI is ready, but PATCH /api/users/me/ is not implemented on the backend yet.'
        );
      } else {
        setStatusMessage('Profile updated successfully.');
      }
    } catch (err) {
      setStatusMessage(extractApiError(err, 'Could not update profile.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="pp-modal-backdrop" role="dialog" aria-modal="true">
      <div className="pp-modal">
        <div className="pp-modal-header">
          <h3>Profile &amp; Settings</h3>
          <button
            type="button"
            className="pp-icon-btn"
            onClick={onClose}
            aria-label="Close profile modal"
          >
            <X size={19} />
          </button>
        </div>

        <div className="pp-modal-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Avatar
              name={user?.username}
              src={user?.profile_picture}
              size={58}
              isOnline
              showPresence
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                @{user?.username}
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--pp-text-secondary)' }}>
                {user?.email || 'Email not provided by login endpoint'}
              </div>
              {user?.id && (
                <div style={{ fontSize: '0.78rem', color: 'var(--pp-text-muted)' }}>
                  User ID: #{user.id}
                </div>
              )}
            </div>

            <label className="pp-secondary-btn" style={{ cursor: 'pointer' }}>
              <Upload size={15} />
              Avatar
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleAvatarUpload}
                disabled={isSaving}
              />
            </label>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              borderRadius: 10,
              backgroundColor: 'var(--pp-bg-panel)',
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Appearance</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--pp-text-muted)' }}>
                {isDark ? 'Dark mode active' : 'Light mode active'}
              </div>
            </div>
            <button
              type="button"
              className="pp-secondary-btn"
              onClick={onToggleTheme}
            >
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
              {isDark ? 'Light' : 'Dark'}
            </button>
          </div>

          <div className="pp-modal-note">
            <strong>Supabase Realtime:</strong>{' '}
            {isSupabaseConfigured
              ? `Configured (status: ${realtimeStatus}). Note: Django must broadcast or Postgres Replication must be enabled for instant delivery.`
              : 'Not configured in frontend/.env. Using Django REST polling/refresh.'}
          </div>

          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="pp-modal-field">
              <label htmlFor="profile-bio">Bio (Prepared for backend PATCH /users/me/)</label>
              <textarea
                id="profile-bio"
                rows={2}
                placeholder="Write a short status or bio..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            {statusMessage && <div className="pp-modal-note">{statusMessage}</div>}

            <div className="pp-modal-actions">
              <button type="button" className="pp-secondary-btn" onClick={onClose}>
                Close
              </button>
              <button type="submit" className="pp-primary-btn" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
