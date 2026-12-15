import { useState } from 'react';
import { Search, UserPlus, X } from 'lucide-react';
import { searchUsers } from '../api/chat';
import { extractApiError } from '../api/axios';

export default function NewChatModal({ isOpen, onClose, onStartChat }) {
  const [userIdInput, setUserIdInput] = useState('');
  const [labelInput, setLabelInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchStatus, setSearchStatus] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleStartById = (e) => {
    e.preventDefault();
    const numericId = Number(userIdInput.trim());
    if (!Number.isInteger(numericId) || numericId <= 0) {
      setError('Please enter a valid positive numeric User ID.');
      return;
    }

    onStartChat({
      userId: numericId,
      username: labelInput.trim() || `User #${numericId}`,
    });
    setUserIdInput('');
    setLabelInput('');
    setError('');
    onClose();
  };

  const handleSearchUsers = async () => {
    const q = searchTerm.trim();
    if (!q) return;
    setIsSearching(true);
    setSearchStatus('');
    try {
      const res = await searchUsers(q);
      if (!res.implemented) {
        setSearchResults([]);
        setSearchStatus(
          'Backend endpoint GET /api/users/search/ is not implemented yet. Use User ID below to start a chat.'
        );
      } else {
        setSearchResults(res.data || []);
        if (!res.data?.length) {
          setSearchStatus('No users found.');
        }
      }
    } catch (err) {
      setSearchStatus(extractApiError(err, 'Failed to search users.'));
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="pp-modal-backdrop" role="dialog" aria-modal="true">
      <div className="pp-modal">
        <div className="pp-modal-header">
          <h3>Start a New Chat</h3>
          <button
            type="button"
            className="pp-icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>

        <div className="pp-modal-body">
          <div className="pp-modal-field">
            <label htmlFor="user-search-input">Search Users (Backend Prepared)</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                id="user-search-input"
                type="text"
                placeholder="Search by username..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="pp-secondary-btn"
                onClick={handleSearchUsers}
                disabled={isSearching || !searchTerm.trim()}
              >
                <Search size={15} />
                {isSearching ? 'Searching...' : 'Search'}
              </button>
            </div>
            {searchStatus && (
              <p className="pp-modal-note" style={{ marginTop: 6 }}>
                {searchStatus}
              </p>
            )}
            {searchResults.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                {searchResults.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    className="pp-secondary-btn"
                    style={{ justifyContent: 'space-between' }}
                    onClick={() => {
                      onStartChat({ userId: u.id, username: u.username });
                      onClose();
                    }}
                  >
                    <span>@{u.username}</span>
                    <span>ID #{u.id}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--pp-border)' }} />

          <form onSubmit={handleStartById} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="pp-modal-field">
              <label htmlFor="target-user-id">Recipient User ID</label>
              <input
                id="target-user-id"
                type="number"
                min="1"
                placeholder="e.g. 2"
                value={userIdInput}
                onChange={(e) => {
                  setUserIdInput(e.target.value);
                  setError('');
                }}
              />
            </div>

            <div className="pp-modal-field">
              <label htmlFor="target-user-label">Display Name (optional)</label>
              <input
                id="target-user-label"
                type="text"
                placeholder="e.g. aparna"
                value={labelInput}
                onChange={(e) => setLabelInput(e.target.value)}
              />
            </div>

            {error && <span className="auth-field-error">{error}</span>}

            <div className="pp-modal-actions">
              <button type="button" className="pp-secondary-btn" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="pp-primary-btn">
                <UserPlus size={16} />
                Open Chat
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
